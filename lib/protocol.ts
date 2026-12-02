export type Entity={id:string;kind:'rect'|'circle';x:number;y:number;width?:number;height?:number;radius?:number;hp?:number;color?:string};
export type GameState={v:1;type:'state';player:{x:number;y:number};score:number;hp:number;coins:number[][];walls:number[][];speed:number;sprite?:string;rng?:number;entities?:Entity[];map?:{tileSize:number;tiles:number[][]};events?:{type:string;entity?:string;value?:number}[]};
export function parseState(value:unknown):GameState{
const s=typeof value==='string'?JSON.parse(value):value;
if(!s||s.v!==1||s.type!=='state'||!s.player||![s.player.x,s.player.y,s.score,s.hp,s.speed].every(Number.isFinite)||!Array.isArray(s.coins)||!Array.isArray(s.walls)||s.coins.length>200||s.walls.length>200)throw Error('유효하지 않은 v1 game state');
for(const [list,n] of [[s.coins,2],[s.walls,4]] as const)for(const a of list)if(!Array.isArray(a)||a.length!==n||!a.every(Number.isFinite))throw Error('잘못된 좌표');
if(s.sprite!==undefined&&(typeof s.sprite!=='string'||(s.sprite!==''&&!/^assets\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(s.sprite))))throw Error('잘못된 에셋 경로');
if(s.rng!==undefined&&(!Number.isInteger(s.rng)||s.rng<0||s.rng>4294967295))throw Error('잘못된 RNG 상태');
if(s.entities!==undefined&&(!Array.isArray(s.entities)||s.entities.length>200||!s.entities.every((e:any)=>e&&typeof e.id==='string'&&e.id.length<=80&&['rect','circle'].includes(e.kind)&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&['width','height','radius','hp'].every(k=>e[k]===undefined||Number.isFinite(e[k]))&&(e.color===undefined||/^#[0-9a-f]{6}$/i.test(e.color)))))throw Error('잘못된 엔티티');
if(s.map!==undefined&&(!s.map||!Number.isFinite(s.map.tileSize)||s.map.tileSize<=0||s.map.tileSize>128||!Array.isArray(s.map.tiles)||s.map.tiles.length>64||!s.map.tiles.every((r:any)=>Array.isArray(r)&&r.length<=64&&r.every(Number.isFinite))))throw Error('잘못된 타일맵');
if(s.events!==undefined&&(!Array.isArray(s.events)||s.events.length>100||!s.events.every((e:any)=>e&&typeof e.type==='string'&&e.type.length<=80&&(e.entity===undefined||typeof e.entity==='string')&&(e.value===undefined||Number.isFinite(e.value)))))throw Error('잘못된 이벤트');
return s;
}
export const initialState:GameState={v:1,type:'state',player:{x:48,y:48},score:0,hp:3,speed:180,coins:[[112,48],[256,96],[400,208],[528,320],[240,336]],walls:[[160,80,32,160],[320,224,32,144],[448,64,32,128]]};