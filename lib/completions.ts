type Template = [string, string];
const templates: Record<string,Template[]> = {
  py: [
    ["try","try:\n    ¦\nexcept Exception as error:\n    print(error)"],
    ["from","from ¦ import "],
    ["with","with ¦ as value:\n    pass"],
    ["return","return ¦"],
    ["elif","elif ¦:\n    pass"],
    ['print','print(¦)'], ['for','for i in range(¦):\n    pass'], ['if','if ¦:\n    pass'],
    ['def','def ¦():\n    pass'], ['while','while ¦:\n    pass'], ['input','input(¦)'],
    ['class','class ¦:\n    pass'], ['import','import ¦'], ['len','len(¦)'],
    ['scene','import json\nfor x in range(20, 180, 4):\n    print(json.dumps({"entities": [{"x": x, "y": 75, "w": 20, "h": 20}]}))¦'],
  ],
  js: [
    ["try","try {\n    ¦\n} catch (error) {\n    console.error(error);\n}"],
    ["class","class ¦ {\n    constructor() {}\n}"],
    ["import","import { ¦ } from './utils.js';"],
    ["export","export function ¦() {\n    \n}"],
    ["async","async function ¦() {\n    \n}"],
    ["while","while (¦) {\n    \n}"],
    ['console.log','console.log(¦);'], ['log','console.log(¦);'], ['function','function ¦() {\n    \n}'],
    ['for','for (let i = 0; i < ¦; i++) {\n    \n}'], ['if','if (¦) {\n    \n}'],
    ['const','const ¦ = ;'], ['let','let ¦ = ;'], ['return','return ¦;'],
    ['scene','for (let x = 20; x < 180; x += 4) {\n    frame({entities: [{x, y: 75, w: 20, h: 20}]});\n}¦'],
  ],
  java: [
    ["try","try {\n    ¦\n} catch (Exception error) {\n    System.out.println(error);\n}"],
    ["import","import ¦;"],
    ["method","public static void ¦() {\n    \n}"],
    ['System.out.println','System.out.println(¦);'], ['sout','System.out.println(¦);'],
    ['main','public class Main {\n    public static void main(String[] args) {\n        System.out.println(¦);\n    }\n}'],
    ['for','for (int i = 0; i < ¦; i++) {\n    \n}'], ['if','if (¦) {\n    \n}'],
    ['while','while (¦) {\n    \n}'], ['class','public class ¦ {\n    \n}'], ['return','return ¦;'],
  ],
  html: [["html","<!doctype html>\n<html lang=\"ko\">\n<head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>¦</body>\n</html>"],["div","<div>¦</div>"],["button","<button>¦</button>"]],
  css: [["body","body {\n    ¦\n}"],["flex","display: flex;\n¦"],["grid","display: grid;\n¦"],["color","color: ¦;"]],
  c: [["main","#include <stdio.h>\nint main() {\n    printf(\"¦\\n\");\n    return 0;\n}"],["printf","printf(\"¦\");"],["for","for (int i = 0; i < ¦; i++) {\n    \n}"],["if","if (¦) {\n    \n}"],["while","while (¦) {\n    \n}"],["return","return ¦;"]],
  cpp: [["main","#include <iostream>\nusing namespace std;\nint main() {\n    cout << ¦ << endl;\n    return 0;\n}"],["cout","cout << ¦ << endl;"],["for","for (int i = 0; i < ¦; i++) {\n    \n}"],["if","if (¦) {\n    \n}"],["while","while (¦) {\n    \n}"],["return","return ¦;"]],
};
templates.mjs=templates.js;
templates.h=templates.c;
templates.hpp=templates.cpp;
export function complete(file:string, text:string, start:number, end:number) {
  if (start !== end || /[\w$]/.test(text.charAt(start) || ' ')) return null;
  const before=text.slice(0,start), prefix=before.match(/[A-Za-z_$][\w$.]*$/)?.[0];
  if (!prefix) return null;
  const match=templates[file.split('.').pop() ?? '']?.find(([trigger])=>trigger.startsWith(prefix));
  if (!match) return null;
  const indent=before.slice(before.lastIndexOf('\n')+1).match(/^\s*/)?.[0] ?? '';
  const template=file.endsWith('.java')&&match[0]==='main'?match[1].replace('class Main','class '+file.slice(file.lastIndexOf('/')+1).replace(/\.java$/,'')):match[1];
  const snippet=template.replaceAll('\n','\n'+indent);
  const from=start-prefix.length;
  return {label:match[0], text:text.slice(0,from)+snippet.replace('¦','')+text.slice(end), caret:from+snippet.indexOf('¦')};
}
