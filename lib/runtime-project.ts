export function normalizePath(name:string) {
  const parts:string[]=[];
  for(const part of name.replaceAll('\\','/').split('/')){
    if(!part||part==='.')continue;
    if(part==='..'){if(!parts.length)throw Error('프로젝트 밖의 경로는 사용할 수 없습니다.');parts.pop()}
    else parts.push(part);
  }
  return parts.join('/');
}
export const directory=(name:string)=>name.includes('/')?name.slice(0,name.lastIndexOf('/')+1):'';
export const basename=(name:string)=>name.slice(name.lastIndexOf('/')+1);
const withoutComments=(s:string)=>s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,token=>token.startsWith('/')?token.replace(/[^\n]/g,' '):token);
export function prepareJavaProject(entry:string,files:Record<string,string>){
  const source:Record<string,string>={},classes:Record<string,string>={},mains:string[]=[];
  for(const [name,body] of Object.entries(files).filter(([name])=>name.endsWith('.java'))){
    const code=withoutComments(body),pkg=code.match(/\bpackage\s+([\w.]+)\s*;/)?.[1]??'';
    const file=basename(name);
    // This pinned javac adapter compares the entire virtual filename to the
    // public class name. Pass basenames; package declarations define the namespace.
    if(file in source)throw Error('현재 Java 실행기는 패키지가 달라도 파일명이 달라야 합니다: '+file);
    source[file]=body;classes[name]=(pkg?pkg+'.':'')+file.slice(0,-5);
    if(/\bstatic\s+(?:final\s+)?void\s+main\s*\(/.test(code))mains.push(name);
  }
  const selected=mains.includes(entry)?entry:mains.length===1?mains[0]:null;
  if(!selected)throw Error(mains.length?'main 메서드가 있는 파일을 선택해 실행하세요.':'public static void main(String[] args) 메서드가 있는 Java 파일이 필요합니다.');
  return {source,mainClass:classes[selected]};
}
const standardHeaders=new Set(['stdio.h','stdlib.h','string.h','math.h','ctype.h','time.h','cstdio','cstdlib','cstring','cmath','cctype','ctime','iostream','iomanip']);
export function prepareCProject(entry:string,files:Record<string,string>){
  const mainPattern=/\bmain\s*\(/;
  const units=Object.keys(files).filter(n=>/\.(c|cpp)$/.test(n));
  if(!/\.(c|cpp)$/.test(entry)){
    const mains=units.filter(n=>mainPattern.test(withoutComments(files[n])));
    if(mains.length!==1)throw Error('main 함수가 있는 C/C++ 파일을 선택하세요.');entry=mains[0];
  }
  const included=new Set<string>();
  function expand(name:string):string{
    if(included.has(name))return '';
    included.add(name);
    return withoutComments(files[name]).replace(/^\s*#\s*pragma\s+once[^\n]*$/gm,'').replace(/^\s*#\s*include\s*([<"])([^">]+)[">][^\n]*$/gm,(_line,kind,ref)=>{
      const relative=normalizePath(directory(name)+ref),target=Object.hasOwn(files,relative)?relative:Object.hasOwn(files,ref)?ref:null;
      if(target)return expand(target);
      if(kind==='<'){
        if(standardHeaders.has(ref))return '#include <'+ref+'>';
        if(ref==='stdbool.h')return '';
        throw Error('이 브라우저 C 실행기가 지원하지 않는 시스템 헤더: '+ref+' (stdio.h, stdlib.h, string.h, math.h, ctype.h, time.h 지원)');
      }
      throw Error('헤더 파일을 찾을 수 없습니다: '+relative+' — 같은 방에 이 경로로 파일을 만드세요.');
    });
  }
  let code=expand(entry);
  for(const unit of units)if(unit!==entry&&unit.endsWith(entry.endsWith('.cpp')?'.cpp':'.c')&&!mainPattern.test(withoutComments(files[unit])))code+='\n'+expand(unit);
  // JSCPP models C++ empty parameter lists and rejects standard C f(void).
  code=code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*|\/\*[\s\S]*?\*\/|\b[A-Za-z_]\w*\s*\(\s*void\s*\)/g,token=>/^[A-Za-z_]/.test(token)?token.replace(/\(\s*void\s*\)/,'()'):token);
  return code;
}
