# multi cheat · Collaboration & Game Dev Tools

기존 VS Code 스타일과 아이소메트릭 Canvas를 유지하는 실행 가능한 프로토타입입니다.
JavaScript, Python, Java는 **방 진행자 브라우저**에서 실행합니다. 서버는 방 상태·참가자·채팅(D1)과 에셋(R2)을 저장합니다.

## 전체 아키텍처

```mermaid
flowchart LR
  subgraph Browser["각 참가자의 브라우저"]
    Editor["파일 / 코드 / 원격 커서"]
    Presence["이름 · 파일 · 줄 · 열 · 스크롤"]
    Chat["텍스트 채팅 / 음성 확장 UI"]
    Assets["에셋 드롭 영역 / 미리보기"]
    Inspector["엔티티 트리 / 속성 입력"]
    Timeline["10초 상태 기록 / 복원"]
    Terminal["REPL / stdin / 게임 명령"]
    Packages["pip / npm 패키지 관리자"]
    Canvas["아이소메트릭 Canvas"]
  end
  subgraph Host["진행자 실행 영역"]
    Bridge["순차 메시지 큐"]
    JS["JavaScript Worker"]
    Python["Pyodide Worker"]
    Java["CheerpJ Java 21 iframe"]
  end
  subgraph Cloud["Cloudflare Worker"]
    RoomAPI["/api/rooms · revision / lease"]
    CollabAPI["/api/collaboration · 1초 polling"]
    AssetAPI["/api/assets"]
    D1[("D1 · rooms / presence / chat")]
    R2[("R2 · room/name")]
  end
  Editor --> Bridge
  Terminal --> Bridge
  Inspector -->|"restore(state)"| Bridge
  Timeline -->|"restore(state)"| Bridge
  Bridge <--> JS & Python & Java
  Bridge -->|"state / restored"| Canvas & Inspector & Timeline
  Presence <--> CollabAPI
  CollabAPI <--> Chat
  CollabAPI -->|"원격 위치 / follow"| Editor
  CollabAPI <--> D1
  RoomAPI <--> D1
  Bridge --> RoomAPI
  RoomAPI -->|"관전자의 코드 / 상태"| Editor & Canvas
  Assets -->|"multipart upload"| AssetAPI
  AssetAPI <--> R2
  AssetAPI -->|"상대 경로 → 방 전용 URL"| Bridge
  AssetAPI -->|"state.sprite 이미지"| Canvas
  Packages -->|"고정 버전 목록"| Bridge
  Packages -->|"manifest 동기화"| RoomAPI
```

현재 전송 계층은 HTTP polling입니다. 커서·팔로우·채팅은 약 1초, 에셋 목록은 약 5초 간격이며 업로드 직후 즉시 갱신됩니다. WebSocket/CRDT로 표현하지 않습니다.
공유 코드와 게임 실행은 기존 **진행자 한 명의 쓰기 권한**을 유지합니다. 다른 참가자는 모든 파일을 열고 커서 위치를 공유하며 팔로우·채팅을 사용할 수 있습니다.
동일 문서 동시 타이핑 병합은 이번 프로토타입 범위에 포함하지 않습니다. 확장하려면 Editor transport에 Yjs/CRDT 및 WebSocket relay를 넣고 실행 권한 lease는 별도로 유지하세요.

## UI 와이어프레임

```text
┌ multi cheat ───────── 내 이름 / [협업자 아바타: 클릭 → 팔로우] ─┐
│ 파일 · 언어 · Run · Stop · 자동 실행                 방 / 공유 │
├──┬──────────────┬──────────────────────┬───────────────────────┤
│도│ EXPLORER     │ 파일 탭 / 코드       │ REAL-TIME GAME VIEW   │
│구│ game.js      │ 원격 색상 커서       │ HUD / 2D Canvas       │
│  │ game.py [A:12]│ 이름 / 줄 번호      │ 키보드 / 터치 조작    │
│  │ Game.java    │                      ├───────────────────────┤
│  ├──────────────┤                      │ ↶ / 재생·정지 / 10s   │
│  │ ASSETS       ├──────────────────────┼─────────────┬─────────┤
│  │ 드롭 / 선택  │ TERMINAL | LOGS | CHAT│ INSPECTOR   │GAME LOOP│
│  │ 미리보기     │ 출력 + 명령 입력     │ player      │runtime  │
│  │ 경로 복사    │ 채팅 / 음성 준비 중  │ x y hp speed│tick     │
│⚙ │ 적용 / 삭제  │                      │ coins/walls │sync     │
└──┴──────────────┴──────────────────────┴─────────────┴─────────┘
⚙ 프로젝트 설정 → pip/npm 검색 · 버전 추가/제거
```

900px 이하에서는 코드 / 게임이 세로로 쌓이고 파일 탐색기는 왼쪽 버튼으로 여는 드로어가 됩니다.
관전자에게는 실행·인스펙터·패키지·업로드 변경 권한을 부여하지 않습니다.

## 모듈과 핵심 코드

| 모듈 | 파일 | 실제 동작 |
|---|---|---|
| 원격 커서 / 팔로우 | components/studio-tools.tsx · useCollaboration | 파일, line/column, scroll을 전송. 모든 파일 탐색기 위치 배지와 현재 파일 커서 렌더링. 아바타로 파일·스크롤 추적 |
| 채팅 | Chat / app/api/collaboration/route.ts | D1 저장, UUID 중복 방지, 최근 60개 표시 / 방당 200개 보관 |
| 에셋 | AssetManager / app/api/assets/route.ts | R2 업로드·조회·삭제, 이미지·오디오 미리보기, 상대 경로 복사 |
| 인스펙터 | Inspector / app/page.tsx · restoreState | 실행 일시 정지 → 검증 → runtime restore → ACK 상태로 Canvas 갱신 |
| 타임라인 | app/page.tsx · historyFrames | 실행 시간 기준 최근 10초 / 최대 301 스냅샷. 복원 후 미래 기록 삭제하여 분기 |
| 대화형 터미널 | public/runtime-worker.js | JS lexical eval, Python runPythonAsync, 비동기 입력 대기 및 /stdin |
| Java 명령 브릿지 | public/java-runtime.html / examples/Game.java | onTerminal(String) 호출. 예제 speed 240, hp 3. Java REPL은 아님 |
| 패키지 | Packages / runtime-worker.js | 공식 레지스트리 정확한 이름 검색, 버전 고정 저장. pip micropip 설치 / npm esm.sh ESM import |
| 음성 확장 | lib/voice-transport.ts | signaling interface만 제공. UI 비활성, 마이크 접근 / 통화 없음 |

### 상태 복원 계약

```javascript
// JavaScript: examples/game.js
function restore(s) {
  sprite=s.sprite||"";
  x=s.player.x; y=s.player.y;
  score=s.score; hp=s.hp; SPEED=s.speed;
  coins=s.coins.map(a=>[...a]);
  walls=s.walls.map(a=>[...a]);
  return snapshot();
}
```

Python은 `restore(json_string)`, Java는 `public static String restore(String json)`입니다.
게임이 사용하는 **모든 가변 상태**를 snapshot/restore에 넣어야 정확히 되감깁니다. 외부 I/O, 난수 시드, 사용자 정의 숨은 변수는 자동 복원되지 않습니다.
기본 샘플과 완전히 같은 구버전 코드는 자동 업그레이드합니다. 수정된 사용자 코드는 보존하며 restore가 없으면 오류를 보여줍니다. examples의 함수를 통합해 주세요.

### 에셋 사용

방을 만든 뒤 영문 파일명의 PNG/JPG/WebP/GIF/MP3/WAV/OGG를 업로드합니다. 파일당 2MB, 방당 100개입니다.
코드에서 `assets/player.png`처럼 상대 경로를 사용합니다. 다음 Run 시 런타임에 목록과 파일이 연결됩니다.

```javascript
// JavaScript Worker
const imageURL = asset("assets/player.png");
const raw = await fetch(imageURL).then(r => r.arrayBuffer());
// 기본 게임의 sprite 변수는 snapshot에 포함되어 실제 플레이어 이미지로 표시됩니다.
sprite = "assets/player.png";
const util = await packages.import("lodash-es"); // 먼저 npm 관리자에 추가
```

```python
# Python: 업로드 파일은 실행 시 가상 파일시스템에 마운트됩니다.
with open("assets/player.png", "rb") as f:
    png_bytes = f.read()
sprite = "assets/player.png"
# URL이 필요한 경우 asset("assets/player.png")
```

```java
// 실행할 때 함께 컴파일하는 Assets 클래스가 방별 URL을 제공합니다.
String url = Assets.url("assets/player.png");
try (java.io.InputStream in = new java.net.URL(url).openStream()) {
    byte[] bytes = in.readAllBytes();
}
```

이미지 미리보기의 **플레이어에 적용**은 실행 상태의 sprite를 복원하므로 다음 tick에서도 유지됩니다.
스프라이트 시트 업로드는 가능하지만 프레임 분할/애니메이션 편집기는 포함하지 않습니다. 현재 기본 렌더러는 전체 이미지를 48×48로 표시합니다.
오디오 파일은 관리 패널에서 재생할 수 있습니다. Worker 내부 Audio API는 없으며 게임 오디오 이벤트용 메인 스레드 브릿지는 별도로 확장할 수 있습니다.

### 터미널

Run 후 TERMINAL 하단에 입력하고 Enter를 누릅니다. 명령은 게임 루프를 일시 정지하고 동일한 실행 인스턴스에서 처리합니다.

- JS: `SPEED = 300; x = 100; snapshot()`
- Python: `x = 210; print(snapshot())` 또는 `import math; math.sqrt(81)`
- Python 일반 `input()`: 먼저 `/stdin hello`로 한 줄을 넣은 다음 `print(input())`. 버퍼가 비었으면 EOF.
- Python 실시간 대기: `print(await read_input())` 입력 후 터미널에 응답을 보내면 실행이 이어집니다.
- JS 비동기 대기: `read_input().then(console.log)`
- Java: `speed 240`, `hp 3` 또는 메시지. `Game.onTerminal(String)`을 수정해 명령을 확장합니다.

다중행 Python은 입력란에 한 줄로 표현하거나 에디터 함수를 작성해 호출합니다. 일반 OS shell/PTY가 아닙니다.
Run은 런타임을 새로 만들며, 재생 버튼은 현재 상태에서 계속합니다. Stop은 런타임을 종료합니다.
입력 대기 중 Stop으로 중단할 수 있습니다. 터미널 일반 명령은 30초, 상태 복원은 5초 제한입니다.

### 패키지 관리자

왼쪽 아래 설정 버튼 → pip 또는 npm 선택 → 정확한 패키지 이름 검색 → 버전 확인 후 추가 → Run.
설정은 개인 작업에서는 localStorage, 방에서는 D1 payload에 저장됩니다. 실패 시 실행 로그에 오류를 표시하고 시작을 중단합니다.
Python은 micropip로 설치 가능한 pure Python / 해당 Pyodide 버전 호환 wasm wheel만 가능합니다. OS 의존 패키지를 일반 서버 pip처럼 설치하지 않습니다.
npm은 브라우저 ESM으로 import합니다. Node 전용 native module, 서버 filesystem/process API는 사용할 수 없습니다.
참고: [Pyodide 패키지 로딩](https://pyodide.org/en/stable/usage/loading-packages.html), [esm.sh 공식 문서](https://esm.sh/).

## API / 이벤트 규격

방 링크 자체가 접근 키입니다. 사용자 인증 서비스가 아닙니다.
진행자 client UUID는 저장·lease·에셋 쓰기에만 사용하고 presence에 노출하지 않습니다. 공개 presence peer UUID는 별도 생성합니다.
presence는 10초 무응답 시 목록에서 제외, 60초 후 정리됩니다. 탭을 닫거나 이동하면 더 이상 heartbeat가 발생하지 않습니다.

### Presence / chat

```http
POST /api/collaboration
Content-Type: application/json
```

```json
{
  "room": "24자리 소문자 hex",
  "peer": "550e8400-e29b-41d4-a716-446655440000",
  "presence": {"name":"Kim","file":"python","line":12,"column":4,"scroll":220},
  "messageId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "message": "이동 속도를 확인해 주세요."
}
```

message/messageId는 채팅 전송 시에만 넣습니다. 응답: `{peers:[...],messages:[...],transport:"polling",interval:1000}`.
name 최대 24자, message 최대 1000자. 다른 방의 메시지/커서는 반환하지 않습니다. UUID는 인증된 사용자 ID가 아니라 이 프로토타입의 탭 식별자입니다.

### Asset endpoints

| 메서드 | 경로 | 내용 |
|---|---|---|
| GET | /api/assets?room=ROOM | assets: [{name,size,type,url}] |
| GET | /api/assets?room=ROOM&name=player.png | 바이너리, Content-Type, nosniff |
| POST | /api/assets?room=ROOM | multipart: file, client (현재 진행자) |
| DELETE | /api/assets?room=ROOM&name=player.png | X-Client 헤더, 현재 진행자만 |

```json
{"ok":true,"path":"assets/player.png"}
```

### Runtime messages

```json
{"type":"restore","value":{"v":1,"type":"state","player":{"x":240,"y":48},"hp":3,"score":10,"speed":240,"coins":[[528,320]],"walls":[[160,80,32,160]],"sprite":"assets/player.png"}}
```

응답은 `{"type":"restored","value":state}`. 원본 샘플의 Python/Java value는 JSON 문자열이고 수신측 parseState가 정규화합니다.
실패는 `command-error`이며 화면을 거짓 상태로 바꾸지 않습니다.
`terminal`의 value는 소스/명령 문자열, `stdin`의 value는 입력 한 줄입니다.
`input-request`는 비동기 입력 대기, `command-done`은 명령 완료, `log`는 출력, `state`는 정상 tick 결과입니다.
Java iframe에는 추가로 `multiCheat:true` envelope를 사용하며 부모는 origin/source를 검사합니다.

기계 판독 스키마: [events.schema.json](./events.schema.json).
UI가 값 형식과 finite 좌표를 검증하고, 서버는 방 payload / 파일 경로 / 권한 / 크기를 다시 검증합니다.

## 로컬 실행 / 배포

기존 README의 설치 명령을 사용합니다. 추가 migration: `0001_premium_bloodstorm.sql` (테이블), `0002_brave_shriek.sql` (방별 조회 인덱스).
`.openai/hosting.json`은 기존 D1 `DB`와 새 R2 `BUCKET`을 선언합니다.

```sh
npm ci
npm run build
# 로컬 D1 신규 DB에는 0000, 0001, 0002를 순서대로 실행
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_cheerful_mikhail_rasputin.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_premium_bloodstorm.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0002_brave_shriek.sql
npm run dev
npm test
node tests/rooms.integration.mjs
node tests/tools.integration.mjs
```

이미 적용한 migration은 재실행하지 마세요. Sites 배포 시 새 D1 migration과 R2 binding이 자동 적용됩니다.
GitHub에는 전체 소스·예제·규격·CI를 보관합니다. GitHub Pages만으로 D1/R2 API는 실행되지 않습니다. 현재 공개 링크는 Sites의 Worker 호스팅을 사용합니다.

## 트러블슈팅

| 증상 | 확인 |
|---|---|
| 커서·채팅이 안 보임 | 동일한 room 링크인지 확인. 두 탭에서 이름을 다르게 설정. 최대 약 1초 지연. 백그라운드 탭 타이머 제한은 가능 |
| 다른 파일로 자꾸 이동 | 아바타의 팔로우 해제를 클릭 |
| 업로드 오류 | 방 생성/진행자 권한, 영문 파일명, 허용 MIME, 2MB 한도, R2 binding 확인 |
| Python에서 파일 없음 | 에셋 업로드 완료 후 Run. 경로는 assets/파일명, 대소문자 일치 |
| 인스펙터 / 되감기 실패 | 먼저 Run. 수정한 사용자 코드의 snapshot/restore 함수가 모든 가변 상태를 처리하는지 확인 |
| 패키지 설치 실패 | pure Python/wasm 호환 여부, 버전, CDN/PyPI 연결 확인. 관리자에서 제거 후 Run |
| Java 입력 오류 | onTerminal(String) 함수 필요. 기존 수정 코드에 예제 함수를 병합 |
| 입력 대기 멈춤 | await read_input() 사용 시 터미널에서 응답. 일반 input()은 /stdin으로 사전 버퍼링 |
| 새로고침 후 기록 없음 | 타임라인은 실행 인스턴스 메모리. 새 Run/방 이동/새로고침은 기록 초기화 |
| 음성 버튼 비활성 | UI/인터페이스만 준비됨. WebRTC signaling과 TURN 서버 연결은 후속 단계 |

## 검증 범위

게임 규칙·restore 왕복·다음 tick 반영·Worker 명령 직렬화·잘못된 에셋 경로는 자동 테스트합니다.
로컬 API 통합 테스트는 2개 방의 presence/chat 격리와 R2 업로드/다운로드/삭제·권한을 확인합니다.
브라우저 확인 결과와 배포 검증은 docs/QA.md에 기록합니다.
