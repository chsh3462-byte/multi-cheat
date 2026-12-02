import {validPath} from './project';
export type GitConnection={repo:string;branch:string;sha:string;tree:string;prefix:string};
export async function commitProject(api:(repo:string,url:string,body?:any,method?:string)=>Promise<any>,connection:GitConnection,files:Record<string,string>,message:string){
 if(!message.trim()||!Object.keys(files).length||!Object.entries(files).every(([p,s])=>validPath(p)&&typeof s==='string'))throw Error('커밋할 소스를 확인하세요.');
 const ref=await api(connection.repo,'/git/ref/heads/'+encodeURIComponent(connection.branch));
 if(ref.object.sha!==connection.sha)throw Error('원격 변경 감지: 강제 덮어쓰기를 중단했습니다. 프로젝트를 내보낸 뒤 다시 불러와 병합하세요.');
 const tree=await api(connection.repo,'/git/trees',{base_tree:connection.tree,tree:Object.entries(files).map(([path,content])=>({path:connection.prefix+path,mode:'100644',type:'blob',content}))});
 const c=await api(connection.repo,'/git/commits',{message,tree:tree.sha,parents:[connection.sha]});
 await api(connection.repo,'/git/refs/heads/'+encodeURIComponent(connection.branch),{sha:c.sha,force:false},'PATCH');
 return {...connection,sha:c.sha,tree:tree.sha};
}