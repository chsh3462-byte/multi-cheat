import test from 'node:test';
import assert from 'node:assert/strict';
import {complete} from '../lib/completions.ts';

test('Tab completes the prefix in each supported language and positions the caret',()=>{
  for(const [file,prefix,expected] of [['main.py','pri','print()'],['main.js','log','console.log();'],['Main.java','sout','System.out.println();']]){
    const result=complete(file,prefix,prefix.length,prefix.length);
    assert.equal(result.text,expected);
    assert.equal(result.caret,expected.indexOf(')'));
  }
});
test('unmatched text, selections and unsupported files keep normal Tab behavior',()=>{
  for(const args of [['main.py','xyz',3,3],['a.txt','pri',3,3],['main.py','print',2,2],['main.js','log',0,3]])assert.equal(complete(...args),null);
  assert.match(complete('main.py','    fo',6,6).text,/\n        pass/);
});

test('new presets and exception templates complete in the selected language',()=>{
  for(const [file,prefix,part] of [['index.html','ht','<!doctype html>'],['style.css','fl','display: flex'],['main.c','mai','#include <stdio.h>'],['main.cpp','mai','#include <iostream>'],['a.mjs','tr','catch (error)'],['a.py','tr','except Exception'],['A.java','tr','catch (Exception']]){
    const result=complete(file,prefix,prefix.length,prefix.length);
    assert.ok(result?.text.includes(part),file);
    assert.ok(result.caret>=0);
  }
});
