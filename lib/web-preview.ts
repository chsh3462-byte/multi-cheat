import {normalizePath,directory} from './runtime-project';
// Parse into an inert template. Only the sandboxed preview renders the result.
export function webPreview(entry:string, files:Record<string,string>) {
  const sibling=directory(entry)+'index.html';
  const htmlName=entry.endsWith('.html')?entry:(sibling in files?sibling:Object.keys(files).find(name=>name.endsWith('.html')&&directory(name)===directory(entry))??('index.html' in files?'index.html':Object.keys(files).find(name=>name.endsWith('.html'))));
  const template=document.createElement('template');
  template.innerHTML=htmlName?files[htmlName]:'<main><h1>CSS 미리보기</h1><p>본문 텍스트</p><button>버튼</button></main>';
  for(const el of template.content.querySelectorAll('base,meta[http-equiv],script,iframe,object,embed'))el.remove();
  const linked=new Set<string>();
  function stylesheet(name:string){
    const link=document.createElement('link');link.rel='stylesheet';
    link.href='data:text/css;charset=utf-8,'+encodeURIComponent(files[name]);
    return link;
  }
  for(const link of template.content.querySelectorAll('link[rel~="stylesheet"]')){
    let name='';try{name=normalizePath(directory(htmlName??'')+(link.getAttribute('href')??''))}catch{link.remove();continue}
    if(name.endsWith('.css')&&Object.hasOwn(files,name)){linked.add(name);link.replaceWith(stylesheet(name))}
    else link.remove();
  }
  if(entry.endsWith('.css')&&!linked.has(entry))template.content.appendChild(stylesheet(entry));
  const policy="default-src 'none'; style-src 'unsafe-inline' data:; img-src data:; form-action 'none'; base-uri 'none'";
  return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">'+template.innerHTML;
}
