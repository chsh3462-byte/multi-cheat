export const fileTypes=['py','java','js','mjs','html','css','c','cpp','h','hpp','json','txt'] as const;
export type FileType=typeof fileTypes[number];
const javaReserved=new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null _ var yield record sealed permits'.split(' '));
export function validFilename(name:string){
  if(!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(py|java|js|mjs|html|css|c|cpp|h|hpp|json|txt)$/.test(name)||name.length>160)return false;
  const parts=name.slice(0,name.lastIndexOf('.')).split('/');
  return !name.endsWith('.java')||parts.every(stem=>/^[A-Za-z_][A-Za-z0-9_]*$/.test(stem)&&!javaReserved.has(stem));
}
export function fileTemplate(name:string,locale='ko'){
  const ext=name.split('.').pop(),stem=name.slice(name.lastIndexOf('/')+1,name.lastIndexOf('.'));
  const pkg=name.includes('/')?name.slice(0,name.lastIndexOf('/')).replaceAll('/','.'):'';
  if(ext==='java')return (pkg?'package '+pkg+';\n\n':'')+`public class ${stem} {\n    public static void main(String[] args) {\n        \n    }\n}\n`;
  if(ext==='html')return `<!doctype html>\n<html lang="${['ko','en','ja','zh-CN'].includes(locale)?locale:'ko'}">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>${stem}</title>\n    <link rel="stylesheet" href="style.css">\n</head>\n<body>\n    \n</body>\n</html>\n`;
  if(ext==='c')return '#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n';
  if(ext==='cpp')return '#include <iostream>\n\nint main() {\n    \n    return 0;\n}\n';
  if(ext==='h'||ext==='hpp')return '#pragma once\n';
  if(ext==='json')return '{}\n';
  return '';
}
export function initialFiles(entry:string,locale='ko'){
  return entry.endsWith('.html')?{[entry]:fileTemplate(entry,locale),[entry.slice(0,entry.lastIndexOf('/')+1)+'style.css']:''}:{[entry]:fileTemplate(entry,locale)};
}
