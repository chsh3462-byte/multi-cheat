import {env} from 'cloudflare:workers';
import {codePattern} from '../../../lib/room-document';

const types = new Set(['image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/wav','audio/ogg','audio/x-wav']);
async function space(request:Request) {
  const params=new URL(request.url).searchParams, room=params.get('room')??'';
  if(!codePattern.test(room)||!env.DB||!env.BUCKET)return null;
  const exists=await env.DB.prepare('SELECT id FROM rooms WHERE id=?').bind('collab-v1/'+room).first();
  return exists?{bucket:env.BUCKET,prefix:'studio/'+room+'/',params}:null;
}
export async function POST(request:Request) {
  const ctx=await space(request);
  if(!ctx)return new Response('방을 찾을 수 없습니다.',{status:404});
  const type=request.headers.get('content-type')??'';
  if(!types.has(type))return new Response('PNG, JPG, WebP, GIF, MP3, WAV, OGG를 지원합니다.',{status:415});
  if(Number(request.headers.get('content-length'))>2000000)return new Response('파일당 2 MB까지 지원합니다.',{status:413});
  const body=await request.arrayBuffer();
  if(!body.byteLength||body.byteLength>2000000)return new Response('파일당 2 MB까지 지원합니다.',{status:413});
  const id=crypto.randomUUID();
  await ctx.bucket.put(ctx.prefix+id,body,{httpMetadata:{contentType:type}});
  return Response.json({id});
}
export async function GET(request:Request) {
  const ctx=await space(request), id=ctx?.params.get('id')??'';
  if(!ctx||!/^[-0-9a-f]{36}$/.test(id))return new Response(null,{status:404});
  const obj=await ctx.bucket.get(ctx.prefix+id);
  if(!obj)return new Response(null,{status:404});
  return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType??'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'",'Cache-Control':'private, max-age=3600'}});
}
