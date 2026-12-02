import {env} from 'cloudflare:workers';
const bucket=()=> (env as unknown as {BUCKET:R2Bucket}).BUCKET;
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const valid=(s:string)=>/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(s);
async function context(req:Request){
 const u=new URL(req.url),room=u.searchParams.get('room')||'';
 if(!/^[a-f0-9]{24}$/.test(room)||!await env.DB!.prepare('SELECT id FROM rooms WHERE id=?').bind(room).first())throw Error('방 없음');
 return {room,u};
}
export async function GET(req:Request){
 try{const {room,u}=await context(req),name=u.searchParams.get('name');
 if(name){if(!valid(name))return reply({error:'파일 이름 오류'},400);const o=await bucket().get(room+'/'+name);if(!o)return reply({error:'에셋 없음'},404);return new Response(o.body,{headers:{'Content-Type':o.httpMetadata?.contentType||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','Content-Security-Policy':"default-src 'none'"}})}
 const list=await bucket().list({prefix:room+'/',limit:100,include:['httpMetadata']} as any);
 return reply({assets:list.objects.map(o=>({name:o.key.slice(room.length+1),size:o.size,type:o.httpMetadata?.contentType||'',url:'./api/assets?room='+room+'&name='+encodeURIComponent(o.key.slice(room.length+1))+'&v='+o.etag}))});
 }catch{return reply({error:'방 또는 저장소를 사용할 수 없습니다.'},404)}
}
export async function POST(req:Request){
 try{const {room}=await context(req);if(Number(req.headers.get('content-length'))>2200000)return reply({error:'파일당 2MB 제한'},413);
 const form=await req.formData(),file=form.get('file'),client=form.get('client');
 const controller=await env.DB!.prepare('SELECT id FROM rooms WHERE id=? AND controller=? AND lease>=?').bind(room,client,Date.now()).first();
 if(!controller)return reply({error:'진행자만 에셋을 변경할 수 있습니다.'},403);
 if(!(file instanceof File)||!valid(file.name)||file.size>2000000||!file.size||!['image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/wav','audio/ogg'].includes(file.type))return reply({error:'영문 파일명, PNG/JPG/WebP/GIF/MP3/WAV/OGG, 2MB 이하만 허용합니다.'},400);
 const list=await bucket().list({prefix:room+'/',limit:101});if(list.objects.length>=100&&!list.objects.some(o=>o.key===room+'/'+file.name))return reply({error:'방당 100개 제한'},400);
 await bucket().put(room+'/'+file.name,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});
 return reply({ok:true,path:'assets/'+file.name});
 }catch{return reply({error:'업로드 실패'},400)}
}
export async function DELETE(req:Request){
 try{const {room,u}=await context(req),name=u.searchParams.get('name')||'',client=req.headers.get('X-Client');
 if(!valid(name))return reply({error:'파일 이름 오류'},400);
 if(!await env.DB!.prepare('SELECT id FROM rooms WHERE id=? AND controller=? AND lease>=?').bind(room,client,Date.now()).first())return reply({error:'진행자만 삭제할 수 있습니다.'},403);
 await bucket().delete(room+'/'+name);return reply({ok:true});
 }catch{return reply({error:'삭제 실패'},400)}
}