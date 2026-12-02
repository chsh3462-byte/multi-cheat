import type {GameState} from './protocol';
const images=new Map<string,HTMLImageElement>();
export function canvasToWorld(canvas:HTMLCanvasElement,x:number,y:number){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/576,r.height/384);return {x:(x-r.left-(r.width-576*scale)/2)/scale,y:(y-r.top-(r.height-384*scale)/2)/scale}}
export function renderScene(canvas:HTMLCanvasElement,state:GameState,time=0,assets:{name:string;url:string}[]=[],hitboxes=false){
 const c=canvas.getContext('2d');if(!c)return;
 const dpr=Math.min(window.devicePixelRatio||1,2),W=576,H=384;
 if(canvas.width!==W*dpr||canvas.height!==H*dpr){canvas.width=W*dpr;canvas.height=H*dpr}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);c.fillStyle='#101923';c.fillRect(0,0,W,H);
 c.strokeStyle='#23303e';c.lineWidth=.5;
 for(let x=0;x<=W;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
 for(let y=0;y<=H;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
 if(state.map){c.fillStyle='#283e52';state.map.tiles.forEach((row,y)=>row.forEach((v,x)=>{if(v)c.fillRect(x*state.map!.tileSize,y*state.map!.tileSize,state.map!.tileSize,state.map!.tileSize)}))}
 for(const e of state.entities||[]){c.fillStyle=e.color||'#a991de';if(e.kind==='circle'){c.beginPath();c.arc(e.x,e.y,Math.max(0,e.radius||8),0,Math.PI*2);c.fill()}else c.fillRect(e.x,e.y,e.width||16,e.height||16);if(hitboxes){c.strokeStyle='#ef7a89';c.strokeRect(e.x,e.y,e.width||16,e.height||16)}}
 for(const [x,y,w,h]of state.walls){c.fillStyle='#42566e';c.fillRect(x,y,w,h);c.strokeStyle='#6f849e';c.strokeRect(x+.5,y+.5,w-1,h-1)}
 for(const [x,y]of state.coins){c.fillStyle='#f6cc67';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();c.strokeStyle='#ffe9b0';c.stroke()}
 const {x,y}=state.player,asset=assets.find(a=>'assets/'+a.name===state.sprite);
 let image:HTMLImageElement|undefined;if(asset){image=images.get(asset.url);if(!image){image=new Image();image.src=asset.url;images.set(asset.url,image)}}
 if(image?.complete&&image.naturalWidth)c.drawImage(image,x-10,y-10,20,20);else{c.fillStyle=state.hp>0?'#69d4c5':'#ef7a89';c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();c.strokeStyle='#c2fff3';c.stroke()}
 if(hitboxes){c.save();c.setLineDash([3,3]);c.lineWidth=1;c.strokeStyle='#ef7a89';c.strokeRect(x-10,y-10,20,20);for(const w of state.walls)c.strokeRect(w[0],w[1],w[2],w[3]);c.strokeStyle='#f6cc67';for(const [a,b]of state.coins){c.beginPath();c.arc(a,b,22,0,Math.PI*2);c.stroke()}c.restore()}
 c.fillStyle='#9dafc4';c.font='11px monospace';c.fillText('WORLD 576 × 384',12,H-12);
 if(state.hp<=0||state.coins.length===0){c.fillStyle='#101923db';c.fillRect(0,0,W,H);c.textAlign='center';c.font='600 22px sans-serif';c.fillStyle='#dde9f4';c.fillText(state.hp<=0?'Game over':'All coins collected',W/2,H/2);c.font='13px sans-serif';c.fillText('Run to restart',W/2,H/2+26);c.textAlign='start'}
}
