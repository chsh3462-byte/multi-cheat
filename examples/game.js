// Coin Circuit · JavaScript
// SPEED와 POINTS를 바꾸고 실행해 보세요.
let SPEED = 180;
const POINTS = 10;
let rngState=0, pointer={down:false,x:0,y:0};
function setSeed(seed){rngState=seed>>>0}
function random(){rngState=(Math.imul(rngState,1664525)+1013904223)>>>0;return rngState/4294967296}
function onInput(event){pointer=event.mouse||{down:false}}
let sprite="";
let x=48, y=48, score=0, hp=3, coins=[];
let walls=[[160,80,32,160],[320,224,32,144],[448,64,32,128]];
function reset(){
 x=48;y=48;score=0;hp=3;
 coins=[[112,48],[256,96],[400,208],[528,320],[240,336]];
 if(rngState)coins=coins.map(([a,b])=>[a,b+Math.floor(random()*17)-8]);
 return snapshot();
}
function snapshot(){return {v:1,type:"state",player:{x,y},score,hp,coins,walls,speed:SPEED,sprite,rng:rngState};}
function step(dx,dy,dt){
 if(hp<=0 || coins.length===0)return snapshot();
 if(pointer.down&&!dx&&!dy&&Math.hypot(pointer.x-x,pointer.y-y)>8){dx=pointer.x-x;dy=pointer.y-y}
 const n=Math.hypot(dx,dy)||1;
 const nx=Math.max(12,Math.min(564,x+dx/n*SPEED*dt));
 const ny=Math.max(12,Math.min(372,y+dy/n*SPEED*dt));
 if(walls.some(([a,b,w,h])=>nx+10>a&&nx-10<a+w&&ny+10>b&&ny-10<b+h)){
   hp--;x=48;y=48;
 }else{x=nx;y=ny;}
 coins=coins.filter(([a,b])=>{if(Math.hypot(x-a,y-b)<22){score+=POINTS;return false;}return true;});
 return snapshot();
}
function restore(s){rngState=s.rng??0;sprite=s.sprite||"";x=s.player.x;y=s.player.y;score=s.score;hp=s.hp;SPEED=s.speed;coins=s.coins.map(a=>[...a]);walls=s.walls.map(a=>[...a]);return snapshot();}
