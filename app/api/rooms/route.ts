import {env} from 'cloudflare:workers';
import * as Y from 'yjs';
import {codePattern, decode, encode, filenames, invalidCode, missingRoom, roomLimit, sharedMode, editFile, type Language, type RoomSnapshot} from '../../../lib/room-document';
import {initialFiles} from '../../../lib/file-templates';

const json = (value: unknown, status = 200) => Response.json(value, {status, headers: {'Cache-Control': 'no-store'}});
const maxState = 900_000;
const allowed = (id: unknown): id is string => typeof id === 'string' && codePattern.test(id);
const key = (id: string) => 'collab-v1/' + id;

function database() {
  if (!env.DB) throw new Error('Room database is unavailable');
  return env.DB;
}
async function readRoom(id: string) {
  const row = await database().prepare('SELECT payload, revision FROM rooms WHERE id = ?').bind(key(id)).first<{payload: string; revision: number}>();
  return row && {...JSON.parse(row.payload), revision: row.revision} as RoomSnapshot | null;
}
export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('room');
  if (!allowed(id)) return json({error: invalidCode}, 400);
  const row = await database().prepare('SELECT revision, CASE WHEN revision = ? THEN NULL ELSE payload END AS payload FROM rooms WHERE id = ?')
    .bind(Number(url.searchParams.get('since') ?? -1), key(id)).first<{revision: number; payload: string|null}>();
  if (!row) return json({error: missingRoom}, 404);
  return json(row.payload ? {...JSON.parse(row.payload), revision: row.revision} : {revision: row.revision});
}
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({error: 'JSON required'}, 415);
  const body = await request.text();
  if (body.length > maxState + 2000) return json({error: roomLimit}, 413);
  let input;
  try { input = JSON.parse(body); } catch { return json({error: 'Invalid JSON'}, 400); }
  if (input?.action === 'create') {
    if (typeof input.name !== 'string' || input.name.length > 40 || !Object.hasOwn(filenames, input.language)) return json({error: 'Invalid workspace'}, 400);
    const id = 'MC-' + crypto.randomUUID().replaceAll('-', '').slice(0,20).toUpperCase();
    const workspace = {id, name: input.name.trim() || 'Untitled workspace', mode: sharedMode, language: input.language as Language};
    const doc = new Y.Doc();
    for(const [name,body] of Object.entries(initialFiles(filenames[workspace.language],input.locale)))editFile(doc,name,body);
    const saved = {workspace, update: encode(Y.encodeStateAsUpdate(doc))};
    await database().prepare('INSERT INTO rooms(id,payload,revision,controller,lease,updated) VALUES(?,?,0,?,0,?)')
      .bind(key(id), JSON.stringify(saved), '', Date.now()).run();
    return json({...saved, revision: 0}, 201);
  }
  if (input?.action !== 'edit' || !allowed(input.room) || typeof input.update !== 'string') return json({error: invalidCode}, 400);
  let change: Uint8Array;
  try { change = decode(input.update); Y.decodeUpdate(change); } catch { return json({error: 'Invalid edit'}, 400); }
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await readRoom(input.room);
    if (!current) return json({error: missingRoom}, 404);
    const update = encode(Y.mergeUpdates([decode(current.update), change]));
    if (update === current.update) return json(current);
    if (update.length > maxState) return json({error: roomLimit}, 413);
    const saved = {workspace: current.workspace, update};
    const result = await database().prepare('UPDATE rooms SET payload = ?, revision = revision + 1, updated = ? WHERE id = ? AND revision = ?')
      .bind(JSON.stringify(saved), Date.now(), key(input.room), current.revision).run();
    if (result.meta.changes) return json({...saved, revision: current.revision + 1});
  }
  return json({error: 'Retry'}, 503);
}
