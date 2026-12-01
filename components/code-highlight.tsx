import React from 'react';
const pattern=/(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|function|return|if|else|for|while|class|public|static|final|double|int|boolean|new|import|from|def|global|in|and|or|not|True|False|true|false|null|None|void|String|try|catch|throw)\b|\b\d+(?:\.\d+)?\b)/g;
export function highlight(code:string){
 return code.split(pattern).map((part,i)=>{
 let cls='';
 if(part.startsWith('//')||part.startsWith('#'))cls='token-comment';
 else if(part.startsWith('"')||part.startsWith("'"))cls='token-string';
 else if(/^\d/.test(part))cls='token-number';
 else if(pattern.test(part)){cls='token-keyword';}
 pattern.lastIndex=0;
 return <span className={cls} key={i}>{part}</span>;
 });
}
