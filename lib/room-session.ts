import * as Y from 'yjs';
import {decode, encode, networkError, roomLimit, type RoomSnapshot} from './room-document';

export async function requestRoom<T = RoomSnapshot>(path: string, body?: object, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(10000);
  const response = await fetch('/api/rooms' + path, {
    method: body ? 'POST' : 'GET', cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    ...(body && {headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}),
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => ({})) as {error?:string};
    throw new Error(failure.error || networkError);
  }
  return response.json() as Promise<T>;
}

export class RoomSession {
  readonly doc = new Y.Doc();
  private pending: Uint8Array[] = [];
  private revision: number;
  private id: string;
  private timer?: ReturnType<typeof setTimeout>;
  private busy = false;
  private stopped = false;
  private controller = new AbortController();
  private backoff = 0;
  composing = false;
  get dirty() { return this.pending.length > 0; }

  constructor(snapshot: RoomSnapshot, private changed: (remote:boolean) => void, private status: (text: string) => void) {
    this.id = snapshot.workspace.id;
    this.revision = snapshot.revision;
    Y.applyUpdate(this.doc, decode(snapshot.update));
    this.doc.on('update', (update: Uint8Array, origin: unknown) => {
      if (origin !== 'server') {
        this.pending.push(update);
        this.status('저장 중');
        if (!this.busy && this.pending.length === 1) this.schedule(100);
      }
      this.changed(origin === 'server');
    });
    this.status('동기화됨');
    this.schedule(650);
  }
  private schedule(delay: number) {
    clearTimeout(this.timer);
    if (!this.stopped) this.timer = setTimeout(() => void this.sync(), delay);
  }
  private async sync() {
    if (this.stopped || this.busy) return;
    if (this.composing) { this.schedule(120); return; }
    this.busy = true;
    const count = this.pending.length;
    try {
      const next = count
        ? await requestRoom('', {action:'edit', room:this.id, update:encode(Y.mergeUpdates(this.pending.slice(0,count)))}, this.controller.signal)
        : await requestRoom<Pick<RoomSnapshot,'revision'> & {update?:string}>('?room=' + this.id + '&since=' + this.revision, undefined, this.controller.signal);
      if (this.stopped) return;
      this.pending.splice(0, count);
      // A composition may have begun while the request was in flight. Poll
      // from the old revision after composition ends to keep the IME intact.
      if (!this.composing) {
        if (next.update) Y.applyUpdate(this.doc, decode(next.update), 'server');
        this.revision = next.revision;
      }
      this.backoff = 0;
      this.status(this.dirty ? '저장 중' : '동기화됨');
    } catch (error) {
      if (this.stopped) return;
      this.backoff = Math.min(8000, this.backoff ? this.backoff * 2 : 750);
      this.status(error instanceof Error && error.message === roomLimit ? roomLimit : '연결 재시도 중');
    } finally {
      this.busy = false;
      this.schedule(this.backoff || (this.dirty ? 100 : 650));
    }
  }
  close() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.controller.abort();
    this.doc.destroy();
  }
}
