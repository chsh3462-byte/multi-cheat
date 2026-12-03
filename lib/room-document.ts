import * as Y from 'yjs';

export type Language = 'Python' | 'Java' | 'JavaScript' | 'HTML/CSS' | 'C' | 'C++';
export type Workspace = {id: string; name: string; mode: string; language: Language};
export type RoomSnapshot = {workspace: Workspace; revision: number; update: string};

export const filenames = {Python: 'main.py', Java: 'Main.java', JavaScript: 'main.js', 'HTML/CSS':'index.html', C:'main.c', 'C++':'main.cpp'};
export const sharedMode = '협업 워크스페이스';
export const invalidCode = 'MC-로 시작하는 방 코드를 확인하세요.';
export const missingRoom = '방을 찾을 수 없습니다. 만든 사람에게 방 코드를 다시 확인하세요.';
export const networkError = '서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.';
export const roomLimit = '방 저장 한도에 도달했습니다. 코드를 복사해 보관하세요.';
export const codePattern = /^MC-[A-Z0-9]{6,24}$/;

export function encode(bytes: Uint8Array) {
  let raw = '';
  for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(raw);
}
export function decode(value: string) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}
export function readFiles(doc: Y.Doc) {
  return Object.fromEntries(Array.from(doc.getMap<boolean>('files').entries()).filter(([,visible])=>visible).map(([name])=>[name,doc.getText(name).toString()]));
}
// Apply the changed range to a shared text, keeping independent edits mergeable.
export function editFile(doc: Y.Doc, name: string, next: string, create=false) {
  if(doc.getMap<boolean>('files').get(name)===false&&!create)return;
  const text = doc.getText(name);
  const previous = text.toString();
  let start = 0, oldEnd = previous.length, newEnd = next.length;
  while (start < oldEnd && start < newEnd && previous[start] === next[start]) start++;
  while (oldEnd > start && newEnd > start && previous[oldEnd-1] === next[newEnd-1]) { oldEnd--; newEnd--; }
  if (start && /[\uD800-\uDBFF]/.test(previous[start-1])) start--;
  if (oldEnd < previous.length && /[\uDC00-\uDFFF]/.test(previous[oldEnd])) { oldEnd++; newEnd++; }
  doc.transact(() => {
    const files = doc.getMap<boolean>('files');
    if (!files.has(name)||create) files.set(name, true);
    if (oldEnd > start) text.delete(start, oldEnd-start);
    if (newEnd > start) text.insert(start, next.slice(start, newEnd));
  });
}
export function deleteFile(doc:Y.Doc,name:string){if(doc.getMap<boolean>('files').has(name))doc.getMap<boolean>('files').set(name,false)}
export function restoreFile(doc:Y.Doc,name:string){if(doc.getMap<boolean>('files').has(name))doc.getMap<boolean>('files').set(name,true)}
