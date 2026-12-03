import {useEffect,useRef,useState,type RefObject} from 'react';
import type {RoomSession} from '../lib/room-session';
type Message={id:string;author:string;body:string};
type Asset={id:string;name:string;type:string};
export function useRoomTools(scope:string,session:RefObject<RoomSession|null>,notice:(msg:string)=>void){
  const [localChat,setLocalChat]=useState<Message[]>([]),[localAssets,setLocalAssets]=useState<Asset[]>([]);
  const urls=useRef(new Set<string>()), peer=useRef(''), generation=useRef(0);
  const [preview,setPreview]=useState<Asset|null>(null);
  useEffect(()=>{
    generation.current++;setLocalChat([]);setLocalAssets([]);setPreview(null);
    const owned=urls.current;
    return ()=>{generation.current++;for(const url of owned)URL.revokeObjectURL(url);owned.clear()};
  },[scope]);
  const doc=session.current?.doc;
  const chat=(doc?doc.getArray<Message>('chat').toArray():localChat).filter(m=>m&&typeof m.body==='string'&&typeof m.author==='string');
  const assets=(doc?Array.from(doc.getMap<Asset>('assets').values()):localAssets).filter(a=>a&&typeof a.name==='string'&&typeof a.type==='string'&&typeof a.id==='string');
  function send(text:string){
    if(!text.trim())return;
    if(!peer.current)peer.current='편집자 '+crypto.randomUUID().slice(0,4);
    const message={id:crypto.randomUUID(),author:peer.current,body:text.trim().slice(0,1000)};
    if(doc)doc.transact(()=>{const list=doc.getArray<Message>('chat');list.push([message]);if(list.length>100)list.delete(0,list.length-100)});
    else setLocalChat(prev=>[...prev.slice(-99),message]);
  }
  async function upload(files:File[]){
    const ticket=generation.current;
    for(const file of files){
      if(ticket!==generation.current)return;
      try {
        if(!['image/png','image/jpeg','image/gif','image/webp','audio/wav','audio/x-wav','audio/mpeg','audio/ogg'].includes(file.type)||file.size>2000000||!file.size)throw Error('PNG/JPG/WebP/GIF/MP3/WAV/OGG · 파일당 2 MB까지 지원합니다.');
        const meta={name:file.name,type:file.type};
        if(doc){
          const response=await fetch('/api/assets?room='+encodeURIComponent(scope),{method:'POST',body:file,headers:{'Content-Type':file.type}});
          if(!response.ok)throw Error((await response.text()).slice(0,150)||'업로드 실패');
          const {id}=await response.json() as {id:string};
          if(ticket!==generation.current)return;
          doc.getMap<Asset>('assets').set(file.name,{id,...meta});
        }else{
          const id=URL.createObjectURL(file);urls.current.add(id);setLocalAssets(prev=>[...prev.filter(a=>a.name!==file.name),{id,...meta}]);
        }
      }catch(e){if(ticket===generation.current)notice(String(e))}
    }
  }
  const assetUrl=(a:Asset)=>doc?'/api/assets?room='+encodeURIComponent(scope)+'&id='+encodeURIComponent(a.id):a.id;
  return {chat,send,assets,upload,preview,setPreview,assetUrl};
}
