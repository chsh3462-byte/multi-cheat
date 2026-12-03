import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import {editFile, readFiles, deleteFile, restoreFile} from '../lib/room-document.ts';

test('two editors converge after overlapping sessions, duplicate delivery and file creation', () => {
  const host = new Y.Doc(), guest = new Y.Doc();
  editFile(host, 'main.py', '기준');
  Y.applyUpdate(guest, Y.encodeStateAsUpdate(host));
  editFile(host, 'main.py', '앞 기준');
  editFile(guest, 'main.py', '기준 뒤');
  editFile(guest, 'readme.txt', '참가자');
  const changes = Y.encodeStateAsUpdate(guest);
  Y.applyUpdate(host, changes);
  Y.applyUpdate(host, changes);
  Y.applyUpdate(guest, Y.encodeStateAsUpdate(host));
  assert.deepEqual(readFiles(host), {'main.py':'앞 기준 뒤', 'readme.txt':'참가자'});
  assert.deepEqual(readFiles(guest), readFiles(host));
});

test('delete syncs, stale edits do not resurrect files, and undo preserves content',()=>{
 const host=new Y.Doc(),peer=new Y.Doc();editFile(host,'main.py','value = 42');Y.applyUpdate(peer,Y.encodeStateAsUpdate(host));
 deleteFile(host,'main.py');editFile(peer,'main.py','value = 43');Y.applyUpdate(host,Y.encodeStateAsUpdate(peer));Y.applyUpdate(peer,Y.encodeStateAsUpdate(host));
 assert.deepEqual(readFiles(host),{});assert.deepEqual(readFiles(peer),{});
 editFile(peer,'main.py','stale value');assert.deepEqual(readFiles(peer),{});
 restoreFile(host,'main.py');assert.equal(readFiles(host)['main.py'],'value = 43');
 deleteFile(host,'main.py');editFile(host,'main.py','new file',true);assert.equal(readFiles(host)['main.py'],'new file');
});

test('replacement, emoji, deletion and an empty file round trip', () => {
  const doc = new Y.Doc();
  for (const value of ['😀', '😃', '문자😃', 'a', '']) {
    editFile(doc, 'a.txt', value);
    const peer = new Y.Doc();
    Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
    assert.deepEqual(readFiles(peer), {'a.txt':value});
  }
});
