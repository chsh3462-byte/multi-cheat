import test from 'node:test';
import assert from 'node:assert/strict';
import {fileTemplate,initialFiles,validFilename} from '../lib/file-templates.ts';
import {complete} from '../lib/completions.ts';
test('Java skeleton and completion use the actual filename',()=>{
 assert.match(fileTemplate('Runner.java'),/public class Runner/);
 assert.match(fileTemplate('Runner.java'),/public static void main\(String\[\] args\)/);
 assert.match(complete('Runner.java','mai',3,3).text,/public class Runner/);
 for(const file of ['1Demo.java','bad-name.java','class.java','record.java','.java'])assert.equal(validFilename(file),false,file);
 assert.equal(validFilename('Runner_2.java'),true);
 assert.equal(validFilename('demo/Runner.java'),true);assert.match(fileTemplate('demo/Runner.java'),/^package demo;/);
 assert.equal(validFilename('../bad.py'),false);assert.equal(validFilename('pkg/__init__.py'),true);
});
test('web preset pairs an empty HTML document with CSS; other templates have no game logic',()=>{
 const files=initialFiles('index.html','ja');assert.match(files['index.html'],/lang="ja"/);assert.match(files['index.html'],/href="style.css"/);assert.equal(files['style.css'],'');
 assert.deepEqual(initialFiles('main.py'),{'main.py':''});assert.equal(fileTemplate('note.txt'),'');
 assert.match(fileTemplate('main.c'),/int main\(void\)/);assert.match(fileTemplate('main.cpp'),/return 0;/);
});
