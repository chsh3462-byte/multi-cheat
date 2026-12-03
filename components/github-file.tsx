import {useState} from 'react';
export function GitHubFile({file,code,editable,load}:{file:string;code:string;editable:boolean;load:(value:string)=>void}){
  const [repo,setRepo]=useState(''),[branch,setBranch]=useState('main'),[token,setToken]=useState('');
  const [base,setBase]=useState<{key:string;sha:string}|null>(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  const key=[repo,branch,file].join('/');
  async function sync(save:boolean){
    if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!branch.trim()){setStatus('owner/repo와 브랜치를 입력하세요.');return}
    setBusy(true);
    try {
      const url='https://api.github.com/repos/'+repo+'/contents/'+encodeURIComponent(file);
      const headers:Record<string,string>={Accept:'application/vnd.github+json'};
      if(token)headers.Authorization='Bearer '+token;
      if(save){
        if(!token.trim()||base?.key!==key)throw Error('먼저 파일을 조회하고 쓰기 권한 토큰을 입력하세요.');
        const bytes=new TextEncoder().encode(code);
        const blob=new Blob([bytes]);const data=await new Promise<string>((res,rej)=>{const reader=new FileReader();reader.onload=()=>res(String(reader.result).split(',')[1]);reader.onerror=rej;reader.readAsDataURL(blob)});
        const response=await fetch(url,{method:'PUT',headers,body:JSON.stringify({message:'Update '+file+' from multi cheat',branch,content:data,...(base.sha?{sha:base.sha}:{})})});
        if(!response.ok)throw Error(response.status===409?'원격 파일이 변경됐습니다. 다시 조회하세요.':'GitHub 저장 실패 ('+response.status+')');
        const result=await response.json() as {content:{sha:string}};setBase({key,sha:result.content.sha});setStatus('GitHub 커밋 완료');
      }else{
        const response=await fetch(url+'?ref='+encodeURIComponent(branch),{headers});
        if(response.status===404){setBase({key,sha:''});setStatus('파일을 찾지 못했습니다. 저장소와 브랜치가 맞으면 새 파일로 커밋할 수 있습니다.');return}
        if(!response.ok)throw Error('GitHub 조회 실패 ('+response.status+')');
        const data=await response.json() as {content:string;sha:string;encoding:string;size:number};
        if(data.encoding!=='base64'||data.size>180000)throw Error('180 KB 이하의 텍스트 파일을 선택하세요.');
        const value=new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0)));
        setBase({key,sha:data.sha});setRemote({key,text:value});setStatus('조회 완료');
      }
    }catch(e){setStatus(e instanceof Error?e.message:String(e))}finally{setBusy(false)}
  }
  const [remote,setRemote]=useState<{key:string;text:string}|null>(null);
  return <><label>GitHub 저장소<input placeholder="owner/repo" value={repo} onChange={e=>setRepo(e.target.value.trim())}/></label>
    <label>브랜치<input value={branch} onChange={e=>setBranch(e.target.value)}/></label>
    <label>접근 토큰 (비공개 조회·커밋)<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)}/></label>
    <p>대상 파일 · {file}</p><button disabled={busy} onClick={()=>{setBase(null);setRemote(null);void sync(false)}}>원격 파일 조회</button>
    <button disabled={busy||!editable||remote?.key!==key} onClick={()=>{if(remote){load(remote.text);setStatus('에디터에 적용했습니다.')}}}>원격 내용으로 현재 파일 교체</button>
    <button disabled={busy||!editable||!token||base?.key!==key} onClick={()=>void sync(true)}>현재 파일을 GitHub에 커밋</button><p role="status">{status}</p></>;
}
