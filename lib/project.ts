import type {Language} from './examples';
export type Project={extra:Record<string,string>;entries:Record<Language,string>;seed:number};
export const defaults={javascript:'game.js',python:'game.py',java:'Game.java'} as const;
export const defaultProject:Project={extra:{},entries:{...defaults},seed:42};
export const validPath=(s:string)=>s.length<=100&&/^[A-Za-z_][A-Za-z0-9_./-]*\.(js|py|java|json|txt)$/.test(s)&&!s.split('/').some(p=>p==='..'||p==='.'||!p)&&!['assets','node_modules','.git'].includes(s.split('/')[0]);
export function validateProject(p:unknown):p is Project{
 const x=p as Project;if(!x||!x.extra||typeof x.extra!=='object'||Array.isArray(x.extra)||Object.keys(x.extra).length>32||!Number.isInteger(x.seed)||x.seed<0||x.seed>4294967295||!x.entries)return false;
 if(!Object.entries(x.extra).every(([k,v])=>validPath(k)&&!Object.values(defaults).includes(k as any)&&typeof v==='string'&&v.length<=40000)||JSON.stringify(x.extra).length>100000)return false;
 return (Object.keys(defaults) as Language[]).every(l=>typeof x.entries[l]==='string'&&(x.entries[l]===defaults[l]||x.entries[l] in x.extra)&&x.entries[l].endsWith(l==='python'?'.py':l==='java'?'.java':'.js'));
}
export function sourceFiles(base:Record<Language,string>,p:Project){return {...Object.fromEntries(Object.entries(defaults).map(([l,n])=>[n,base[l as Language]])),...p.extra}}
export function fileLanguage(p:string):Language{return p.endsWith('.py')?'python':p.endsWith('.java')?'java':'javascript'}
