import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import {editFile, readFiles} from '../lib/room-document.ts';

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

test('replacement, emoji, deletion and an empty file round trip', () => {
  const doc = new Y.Doc();
  for (const value of ['😀', '😃', '문자😃', 'a', '']) {
    editFile(doc, 'a.txt', value);
    const peer = new Y.Doc();
    Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
    assert.deepEqual(readFiles(peer), {'a.txt':value});
  }
});
