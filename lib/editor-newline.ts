// Compute only the inserted range so a newline is a single editing operation.
export function newlineEdit(file:string, value:string, start:number, end:number) {
  const before=value.slice(0,start).split('\n').pop()??'';
  const after=value.slice(end).split('\n')[0];
  const indent=before.match(/^[ \t]*/)?.[0]??'';
  const unit=indent.includes('\t')?'\t':'    ';
  const python=file.endsWith('.py');
  const html=file.endsWith('.html');
  let deeper=false, paired=false;
  if(html){
    const tag=before.match(/<([a-z][\w:-]*)\b[^<>]*>\s*$/i);
    if(tag&&!/\/\s*>\s*$/.test(before)&&! /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i.test(tag[1])){
      deeper=true;
      paired=after.trimStart().toLowerCase().startsWith('</'+tag[1].toLowerCase()+'>');
    }
  }else if(/\.(py|js|mjs|java|c|cpp|h|hpp|css|json)$/.test(file)){
    const code=before.replace(/"(?:\\.|[^"\\])*("|$)|'(?:\\.|[^'\\])*('|$)|`(?:\\.|[^`\\])*(`|$)|\/\/.*|#.*|\/\*.*?(?:\*\/|$)/g, token=>{
      if(token.startsWith('#'))return python?'':token;
      if(token.startsWith('//'))return python?token:'';
      if(token.startsWith('/*'))return '';
      return 's';
    }).trimEnd();
    const last=code.slice(-1);
    const closer:Record<string,string>={'{':'}','[':']','(':')'};
    deeper=Object.hasOwn(closer,last)||(python&&last===':');
    paired=Object.hasOwn(closer,last)&&after.trimStart().startsWith(closer[last]);
  }
  const line='\n'+indent+(deeper?unit:'');
  const padding=paired?(after.match(/^[ \t]*/)?.[0].length??0):0;
  return {insert:line+(paired?'\n'+indent:''),end:end+padding,caret:start+line.length};
}
