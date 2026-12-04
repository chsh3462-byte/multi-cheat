import type {Frame} from '../hooks/use-studio';
export function FrameView({frame,hitboxes,status}:{frame:Frame;hitboxes:boolean;status:string}){
  if(frame.html)return <iframe title="HTML/CSS 미리보기" sandbox={frame.interactive?'allow-scripts':''} referrerPolicy="no-referrer" srcDoc={frame.html} style={{position:'absolute',inset:0,width:'100%',height:'100%',background:'white',border:0}}/>;
  if(!frame.entities.length)return <pre className="runtime-preview" data-no-i18n>{frame.output||status}</pre>;
  return <svg className="runtime-scene" viewBox="0 0 320 180" aria-label="실행 장면">
    {frame.entities.map((e,i)=><g key={i}><title>{e.name||'entity '+(i+1)}</title><rect x={e.x} y={e.y} width={Math.max(0,e.w)} height={Math.max(0,e.h)} fill={e.color} rx="3"/>
    {hitboxes&&<rect x={e.x-1} y={e.y-1} width={Math.max(0,e.w)+2} height={Math.max(0,e.h)+2} fill="none" stroke="#ffb871" strokeDasharray="3 2"/>}</g>)}</svg>
}
