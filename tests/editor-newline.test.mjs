import test from 'node:test';
import assert from 'node:assert/strict';
import {newlineEdit} from '../lib/editor-newline.ts';

function enter(file,marked) {
  const start=marked.indexOf('|'),end=marked.lastIndexOf('|');
  const value=marked.replaceAll('|','');
  const edit=newlineEdit(file,value,start,end===start?end:end-1);
  const result=value.slice(0,start)+edit.insert+value.slice(edit.end);
  return result.slice(0,edit.caret)+'|'+result.slice(edit.caret);
}
test('Enter preserves existing indentation, selection and text after the caret',()=>{
  assert.equal(enter('a.py','    x|old|tail'),'    x\n    |tail');
  assert.equal(enter('a.js','\tif (x) {|'),'\tif (x) {\n\t\t|');
  assert.equal(enter('a.py','    if ready: # 설명|'),'    if ready: # 설명\n        |');
  assert.equal(enter('a.py','    # if ready:|'),'    # if ready:\n    |');
});
test('closing pairs line up with the opening line',()=>{
  assert.equal(enter('a.cpp','    if (ok) {|  }'),'    if (ok) {\n        |\n    }');
  assert.equal(enter('x.html','<main>|</main>'),'<main>\n    |\n</main>');
  assert.equal(enter('x.html','<br>|'),'<br>\n|');
  assert.equal(enter('a.js','// {|'),'// {\n|');
});
