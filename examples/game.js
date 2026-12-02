// Coin Circuit · JavaScript
// SPEED와 POINTS를 바꾸고 실행해 보세요.
let SPEED = 180;
const POINTS = 10;
let sprite="";
let x=48, y=48, score=0, hp=3, coins=[];
let walls=[[160,80,32,160],[320,224,32,144],[448,64,32,128]];
function reset(){
 x=48;y=48;score=0;hp=3;
 coins=[[112,48],[256,96],[400,208],[528,320],[240,336]];
 return snapshot();
}
function snapshot(){return {v:1,type:"state",player:{x,y},score,hp,coins,walls,speed:SPEED,sprite};}
function step(dx,dy,dt){
 if(hp<=0 || coins.length===0)return snapshot();
 const n=Math.hypot(dx,dy)||1;
 const nx=Math.max(12,Math.min(564,x+dx/n*SPEED*dt));
 const ny=Math.max(12,Math.min(372,y+dy/n*SPEED*dt));
 if(walls.some(([a,b,w,h])=>nx+10>a&&nx-10<a+w&&ny+10>b&&ny-10<b+h)){
   hp--;x=48;y=48;
 }else{x=nx;y=ny;}
 coins=coins.filter(([a,b])=>{if(Math.hypot(x-a,y-b)<22){score+=POINTS;return false;}return true;});
 return snapshot();
}
function restore(s){sprite=s.sprite||"";x=s.player.x;y=s.player.y;score=s.score;hp=s.hp;SPEED=s.speed;coins=s.coins.map(a=>[...a]);walls=s.walls.map(a=>[...a]);return snapshot();}
