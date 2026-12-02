export type GameState={v:1;type:'state';player:{x:number;y:number};score:number;hp:number;coins:number[][];walls:number[][];speed:number;sprite?:string};
export function parseState(value:unknown):GameState{
const s=typeof value==='string'?JSON.parse(value):value;
if(!s||s.v!==1||s.type!=='state'||!s.player||![s.player.x,s.player.y,s.score,s.hp,s.speed].every(Number.isFinite)||!Array.isArray(s.coins)||!Array.isArray(s.walls)||s.coins.length>200||s.walls.length>200)throw Error('유효하지 않은 v1 game state');
for(const [list,n] of [[s.coins,2],[s.walls,4]] as const)for(const a of list)if(!Array.isArray(a)||a.length!==n||!a.every(Number.isFinite))throw Error('잘못된 좌표');
if(s.sprite!==undefined&&(typeof s.sprite!=='string'||(s.sprite!==''&&!/^assets\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(s.sprite))))throw Error('잘못된 에셋 경로');
return s;
}
export const initialState:GameState={v:1,type:'state',player:{x:48,y:48},score:0,hp:3,speed:180,coins:[[112,48],[256,96],[400,208],[528,320],[240,336]],walls:[[160,80,32,160],[320,224,32,144],[448,64,32,128]]};