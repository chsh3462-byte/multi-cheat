import {env} from 'cloudflare:workers';
import {parseState} from '../../../lib/protocol';
import {validateProject} from '../../../lib/project';
const reply=(x:unknown,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){
 const u=new URL(req.url),room=u.searchParams.get('room')||'',slot=u.searchParams.get('slot');
 if(!/^[a-f0-9]{24}$/.test(room))return reply({error:'방 코드 오류'},400);
 if(slot){if(!/^[1-3]$/.test(slot))return reply({error:'슬롯 오류'},400);const row=await env.DB!.prepare('SELECT payload,created FROM checkpoints WHERE id=?').bind(room+':'+slot).first<any>();return row?reply({payload:JSON.parse(row.payload),created:row.created}):reply({error:'빈 슬롯'},404)}
 return reply({slots:(await env.DB!.prepare('SELECT slot,created FROM checkpoints WHERE room=? ORDER BY slot').bind(room).all()).results});
}
export async function POST(req:Request){
 const text=await req.text();if(text.length>300000)return reply({error:'체크포인트 한도 초과'},413);
 try{const b=JSON.parse(text);if(!/^[a-f0-9]{24}$/.test(b.room)||![1,2,3].includes(b.slot))return reply({error:'슬롯 오류'},400);
 if(!await env.DB!.prepare('SELECT id FROM rooms WHERE id=? AND controller=? AND lease>=?').bind(b.room,b.client,Date.now()).first())return reply({error:'진행자 권한 필요'},403);
 const p=b.payload;parseState(p.state);if(!validateProject(p.project)||!['javascript','python','java'].every(l=>typeof p.files?.[l]==='string'&&p.files[l].length<=40000)||!['javascript','python','java'].includes(p.language))throw Error();
 const created=Date.now();await env.DB!.prepare('INSERT INTO checkpoints(id,room,slot,payload,created) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,created=excluded.created').bind(b.room+':'+b.slot,b.room,b.slot,JSON.stringify(p),created).run();return reply({ok:true,created});
 }catch{return reply({error:'체크포인트 데이터 오류'},400)}
}
