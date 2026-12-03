import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import {editFile} from '../lib/room-document.ts';
import {trackRemoteSelection} from '../lib/editor-selection.ts';

test('acknowledgements and unrelated room changes never restore a stale caret',()=>{
 const doc=new Y.Doc();editFile(doc,'main.py','alpha\nbeta');
 const restored=[];
 trackRemoteSelection(doc,()=>({file:'main.py',start:2,end:2,direction:'none',scrollTop:12,scrollLeft:0}),range=>restored.push(range));
 Y.applyUpdate(doc,Y.encodeStateAsUpdate(doc),'server');
 doc.transact(()=>doc.getArray('chat').push(['hello']),'server');
 editFile(doc,'main.py','alXpha\nbeta');
 assert.deepEqual(restored,[]);
 assert.equal(doc.getText('main.py').toString(),'alXpha\nbeta');
});
test('remote insertion maps a backward selection and preserves viewport position',()=>{
 const doc=new Y.Doc(),peer=new Y.Doc();editFile(doc,'main.py','alpha\nbeta');Y.applyUpdate(peer,Y.encodeStateAsUpdate(doc));
 const restored=[];
 trackRemoteSelection(doc,()=>({file:'main.py',start:6,end:10,direction:'backward',scrollTop:80,scrollLeft:20}),range=>restored.push(range));
 editFile(peer,'main.py','prefix\nalpha\nbeta');Y.applyUpdate(doc,Y.encodeStateAsUpdate(peer),'server');
 assert.deepEqual(restored,[{file:'main.py',start:13,end:17,direction:'backward',scrollTop:80,scrollLeft:20}]);
 Y.applyUpdate(doc,Y.encodeStateAsUpdate(peer),'server');assert.equal(restored.length,1);
});
