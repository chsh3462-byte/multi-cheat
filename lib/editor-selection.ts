import * as Y from 'yjs';

type Field = {file:string;start:number;end:number;direction:'forward'|'backward'|'none';scrollTop:number;scrollLeft:number};
export type EditorSelection = Field;
// Only a real remote change to the focused text may restore a selection.
// A no-op server acknowledgement must not leave an old caret for the next keystroke.
export function trackRemoteSelection(doc:Y.Doc, field:()=>Field|null, restore:(value:EditorSelection)=>void) {
  let captured:{field:Field;text:Y.Text;start:Y.RelativePosition;end:Y.RelativePosition}|null=null;
  const before=(tx:Y.Transaction)=>{
    captured=null;
    if(tx.origin!=='server')return;
    const current=field();
    if(!current)return;
    const text=doc.getText(current.file);
    captured={field:current,text,start:Y.createRelativePositionFromTypeIndex(text,current.start),end:Y.createRelativePositionFromTypeIndex(text,current.end)};
  };
  const after=(tx:Y.Transaction)=>{
    const saved=captured;captured=null;
    if(!saved||tx.origin!=='server'||!Array.from(tx.changed.keys()).some(type=>Object.is(type,saved.text)))return;
    const start=Y.createAbsolutePositionFromRelativePosition(saved.start,doc);
    const end=Y.createAbsolutePositionFromRelativePosition(saved.end,doc);
    if(start&&end)restore({...saved.field,start:start.index,end:end.index});
  };
  doc.on('beforeTransaction',before);doc.on('afterTransaction',after);
  return ()=>{doc.off('beforeTransaction',before);doc.off('afterTransaction',after)};
}
