type Template = [string, string];
const templates: Record<string,Template[]> = {
  py: [
    ['print','print(¦)'], ['for','for i in range(¦):\n    pass'], ['if','if ¦:\n    pass'],
    ['def','def ¦():\n    pass'], ['while','while ¦:\n    pass'], ['input','input(¦)'],
    ['class','class ¦:\n    pass'], ['import','import ¦'], ['len','len(¦)'],
    ['scene','import json\nfor x in range(20, 180, 4):\n    print(json.dumps({"entities": [{"x": x, "y": 75, "w": 20, "h": 20}]}))¦'],
  ],
  js: [
    ['console.log','console.log(¦);'], ['log','console.log(¦);'], ['function','function ¦() {\n    \n}'],
    ['for','for (let i = 0; i < ¦; i++) {\n    \n}'], ['if','if (¦) {\n    \n}'],
    ['const','const ¦ = ;'], ['let','let ¦ = ;'], ['return','return ¦;'],
    ['scene','for (let x = 20; x < 180; x += 4) {\n    frame({entities: [{x, y: 75, w: 20, h: 20}]});\n}¦'],
  ],
  java: [
    ['System.out.println','System.out.println(¦);'], ['sout','System.out.println(¦);'],
    ['main','public class Main {\n    public static void main(String[] args) {\n        System.out.println(¦);\n    }\n}'],
    ['for','for (int i = 0; i < ¦; i++) {\n    \n}'], ['if','if (¦) {\n    \n}'],
    ['while','while (¦) {\n    \n}'], ['class','public class ¦ {\n    \n}'], ['return','return ¦;'],
  ],
};
export function complete(file:string, text:string, start:number, end:number) {
  if (start !== end || /[\w$]/.test(text.charAt(start) || ' ')) return null;
  const before=text.slice(0,start), prefix=before.match(/[A-Za-z_$][\w$.]*$/)?.[0];
  if (!prefix) return null;
  const match=templates[file.split('.').pop() ?? '']?.find(([trigger])=>trigger.startsWith(prefix));
  if (!match) return null;
  const indent=before.slice(before.lastIndexOf('\n')+1).match(/^\s*/)?.[0] ?? '';
  const snippet=match[1].replaceAll('\n','\n'+indent);
  const from=start-prefix.length;
  return {label:match[0], text:text.slice(0,from)+snippet.replace('¦','')+text.slice(end), caret:from+snippet.indexOf('¦')};
}
