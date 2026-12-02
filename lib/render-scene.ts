import type {GameState} from './protocol';
type Point=[number,number];
const spriteImages=new Map<string,HTMLImageElement>();
const backgrounds=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>();
export function renderScene(canvas:HTMLCanvasElement,state:GameState,time=0,assets:{name:string;url:string}[]=[]){
 const context=canvas.getContext('2d');if(!context)return;const c:CanvasRenderingContext2D=context;
 const W=900,H=560,dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvas.width!==W*dpr||canvas.height!==H*dpr){canvas.width=W*dpr;canvas.height=H*dpr;backgrounds.delete(canvas)}
 c.setTransform(dpr,0,0,dpr,0,0);
 c.clearRect(0,0,W,H);
 const bg=c.createRadialGradient(470,290,40,450,280,560);bg.addColorStop(0,'#192733');bg.addColorStop(1,'#080e16');c.fillStyle=bg;c.fillRect(0,0,W,H);
 const project=(x:number,y:number,z=0):Point=>[360+(x-y)*.88,86+(x+y)*.43-z];
 function polygon(points:Point[],fill:string,stroke?:string){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
 function line(a:Point,b:Point,color:string,width=1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function box(x:number,y:number,w:number,h:number,z:number,top:string,left:string,right:string){
 const a=project(x,y,z),b=project(x+w,y,z),d=project(x,y+h,z),e=project(x+w,y+h,z);
 polygon([d,e,project(x+w,y+h),project(x,y+h)],left,'#101a24');
 polygon([b,e,project(x+w,y+h),project(x+w,y)],right,'#0b141e');
 polygon([a,b,e,d],top,'#526777');
 line(a,b,'#5c7081',1);line(a,d,'#425867',1);
 }
 const cached=backgrounds.get(canvas);
 if(cached)c.drawImage(cached,0,0,W,H);
 else {
 // Raised platform with individually shaded metal tiles.
 polygon([project(0,384),project(576,384),project(576,384,-22),project(0,384,-22)],'#15202a','#273846');
 polygon([project(576,0),project(576,384),project(576,384,-22),project(576,0,-22)],'#0c151e','#253545');
 for(let x=0;x<576;x+=32)for(let y=0;y<384;y+=32){
 const tone=(x/32*7+y/32*3)%5;
 const palette=['#25313f','#2a3745','#23303e','#2d3b49','#263440'];
 polygon([project(x,y),project(x+32,y),project(x+32,y+32),project(x,y+32)],palette[tone],'#111d29');
 line(project(x+2,y+2),project(x+30,y+2),'#46536266');
 if((x+y)%128===0){const p=project(x+16,y+16);c.fillStyle='#8b9aa039';c.fillRect(p[0],p[1],2,1)}
 }
 // Armored rear walls; panels and conduits follow the isometric camera.
 for(let x=0;x<576;x+=64){
 polygon([project(x,0),project(x+64,0),project(x+64,0,74),project(x,0,74)],'#243848','#10202f');
 polygon([project(x+6,0,12),project(x+58,0,12),project(x+58,0,63),project(x+6,0,63)],'#1b2b3a','#526577');
 line(project(x,0,69),project(x+64,0,69),'#617484');
 line(project(x,0,9),project(x+64,0,9),'#0a1724',4);
 }
 for(let y=0;y<384;y+=64){
 polygon([project(0,y),project(0,y+64),project(0,y+64,74),project(0,y,74)],'#1a2a37','#0a1724');
 polygon([project(0,y+6,14),project(0,y+58,14),project(0,y+58,62),project(0,y+6,62)],'#1b3040','#3b5365');
 line(project(0,y,69),project(0,y+64,69),'#526879');
 line(project(0,y,8),project(0,y+64,8),'#0a1724',4);
 }
 function lamp(x:number,y:number,color:string){
 const p=project(x,y,42);
 const glow=c.createRadialGradient(p[0],p[1],0,p[0],p[1],60);glow.addColorStop(0,color+'55');glow.addColorStop(1,color+'00');
 c.fillStyle=glow;c.fillRect(p[0]-60,p[1]-60,120,120);
 c.shadowColor=color;c.shadowBlur=16;c.fillStyle=color;c.fillRect(p[0]-2,p[1]-10,4,20);c.shadowBlur=0;
 c.fillStyle='#c7f7ff';c.fillRect(p[0]-1,p[1]-7,2,14);
 }
 lamp(0,64,'#50dbf2');lamp(0,256,'#50dbf2');lamp(192,0,'#50dbf2');lamp(512,0,'#f066a8');
 // Illuminated airlock at the far end.
 polygon([project(448,0,4),project(528,0,4),project(528,0,64),project(448,0,64)],'#152031','#597081');
 line(project(488,0,6),project(488,0,62),'#ef6ea1',2);
 c.shadowColor='#ee4b8c';c.shadowBlur=12;line(project(449,0,65),project(529,0,65),'#ee4b8c',3);c.shadowBlur=0;
 // Spawn pad.
 polygon([project(27,27),project(69,27),project(69,69),project(27,69)],'#1d494d','#4bafb7');
 line(project(29,30),project(66,30),'#73d9d5');
 const background=document.createElement('canvas');background.width=canvas.width;background.height=canvas.height;background.getContext('2d')!.drawImage(canvas,0,0);backgrounds.set(canvas,background);
 }
 const objects:{depth:number;draw:()=>void}[]=[];
 for(const [x,y,w,h] of state.walls)objects.push({depth:x+y+w+h,draw:()=>{
 box(x,y,w,h,27,'#415364','#263849','#1b2c3d');
 line(project(x+4,y+4,29),project(x+w-4,y+4,29),'#78a4b7',2);
 for(let b=y+16;b<y+h;b+=24)line(project(x+3,b,28),project(x+w-3,b,28),'#1e2d3b',3);
 const p=project(x+w/2,y+h/2,29);c.fillStyle='#6abbbd';c.fillRect(p[0]-2,p[1]-2,4,4);
 }});
 for(const [i,[x,y]] of state.coins.entries())objects.push({depth:x+y,draw:()=>{
 const pulse=Math.sin(time/500+i)*2,p=project(x,y,15+pulse),ground=project(x,y);
 c.fillStyle='#47e6ed15';c.beginPath();c.ellipse(ground[0],ground[1],17,7,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#68cbe577';c.beginPath();c.ellipse(ground[0],ground[1],11,5,0,0,Math.PI*2);c.stroke();
 c.shadowBlur=19;c.shadowColor='#74e8fa';
 polygon([[p[0],p[1]-12],[p[0]+7,p[1]],[p[0],p[1]+10],[p[0]-7,p[1]]],'#67d6ef','#c2f7ff');c.shadowBlur=0;
 polygon([[p[0],p[1]-12],[p[0],p[1]+10],[p[0]-7,p[1]]],'#377db5');
 }});
 objects.push({depth:state.player.x+state.player.y+13,draw:()=>{
 const p=project(state.player.x,state.player.y),[px,py]=p;
 c.fillStyle='#030b1899';c.beginPath();c.ellipse(px,py+2,17,8,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#63d7ff99';c.lineWidth=1.4;c.beginPath();c.ellipse(px,py+2,20,9,0,0,Math.PI*2);c.stroke();
 const asset=assets.find(a=>'assets/'+a.name===state.sprite);if(asset){let img=spriteImages.get(asset.url);if(!img){img=new Image();img.src=asset.url;spriteImages.set(asset.url,img)}if(img.complete&&img.naturalWidth){c.drawImage(img,px-24,py-48,48,48);return}}
 // Small armored explorer: boots, suit, shoulder plates and glass helmet.
 polygon([[px-9,py-11],[px-2,py-10],[px-3,py+1],[px-12,py+2]],'#6398b3','#132839');
 polygon([[px+2,py-10],[px+9,py-10],[px+12,py],[px+3,py+2]],'#477890','#122638');
 polygon([[px-9,py-29],[px+7,py-29],[px+11,py-14],[px+3,py-7],[px-9,py-12]],'#456781','#1a3049');
 polygon([[px-6,py-27],[px+5,py-27],[px+7,py-17],[px-3,py-14],[px-7,py-18]],'#a8d5df');
 c.fillStyle='#739bb2';c.beginPath();c.ellipse(px-10,py-25,5,7,-.3,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(px+10,py-24,5,7,.3,0,Math.PI*2);c.fill();
 const helmet=c.createLinearGradient(px-9,py-44,px+9,py-27);helmet.addColorStop(0,'#caedf1');helmet.addColorStop(.5,'#6a9caf');helmet.addColorStop(1,'#29465e');
 c.fillStyle=helmet;c.beginPath();c.ellipse(px,py-35,10,11,0,0,Math.PI*2);c.fill();c.strokeStyle='#15293b';c.stroke();
 c.fillStyle='#123751';c.beginPath();c.ellipse(px+2,py-35,7,5.5,-.2,0,Math.PI*2);c.fill();c.strokeStyle='#67d2e7';c.stroke();
 c.shadowColor='#65e5ff';c.shadowBlur=12;line([px-2,py-36],[px+7,py-37],'#a1f7ff',2);c.fillStyle='#9cf6ff';c.fillRect(px-2,py-23,4,3);c.shadowBlur=0;
 // Short weapon/tool with a cyan emitter.
 line([px+11,py-20],[px+22,py-15],'#172e46',6);line([px+12,py-22],[px+23,py-17],'#a7cfdf',3);
 c.shadowColor='#61e4ff';c.shadowBlur=16;c.fillStyle='#9df5ff';c.fillRect(px+22,py-19,3,4);c.shadowBlur=0;
 // Actual health, not a decorative opponent bar.
 c.fillStyle='#0c1724';c.fillRect(px-18,py-55,36,5);c.fillStyle='#73ddb4';c.fillRect(px-17,py-54,34*Math.min(1,Math.max(0,state.hp/3)),3);
 }});
 objects.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw());
 // Ambient particles and floor reflections.
 for(let i=0;i<20;i++){const x=(i*137+41)%576,y=(i*73+25)%384,p=project(x,y,5+Math.sin(time/1300+i)*4);c.fillStyle=i%3?'#73b6ca55':'#d777c477';c.fillRect(p[0],p[1],1.5,1.5)}
 const vignette=c.createRadialGradient(450,280,160,450,280,510);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#02081088');c.fillStyle=vignette;c.fillRect(0,0,W,H);
 if(state.hp<=0||state.coins.length===0){c.fillStyle='#07111ddd';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle=state.hp<=0?'#f59bac':'#8ce9e8';c.font='600 30px monospace';c.fillText(state.hp<=0?'MISSION FAILED':'SECTOR CLEARED',W/2,H/2-5);c.font='16px sans-serif';c.fillStyle='#9fb4c8';c.fillText('재시작으로 다시 플레이하세요',W/2,H/2+30)}
}
