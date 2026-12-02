# multi cheat · 실행 가능한 게임 개발 워크스페이스

이 문서는 현재 버전의 기준 명세입니다. 참고 이미지에서는 다크 IDE 배치만 참고했으며,
에디터에는 실제 프로젝트 파일이, 뷰어에는 실행한 코드의 JSON 상태가 표시됩니다.
고정된 SF 장면은 제거했습니다. 기본 2D 모델은 변경·교체 가능한 코인 수집 샘플입니다.

## 1. 전체 시스템 아키텍처 및 데이터 흐름

```mermaid
flowchart LR
 subgraph Client["각 참가자 브라우저"]
  Files["파일 탐색기 / 진입점 / 스타터"]
  Editor["에디터 / 커서 / 팔로우"]
  Controls["키보드 / 마우스 / 속도 / 시드"]
  Inspector["엔티티 인스펙터 / JSON"]
  Canvas["상태 기반 Canvas 2D / 히트박스"]
  Timeline["10초 기록 / 상태 복원"]
  Terminal["터미널 / 로그 / 채팅"]
  GitHub["GitHub 불러오기 / SHA 비교 / 커밋"]
 end
 subgraph Runtime["진행자 브라우저 실행 영역"]
  JS["JS Worker · require 모듈"]
  PY["Pyodide · Python import"]
  JVM["CheerpJ Java 21 · javac"]
 end
 subgraph Cloud["Cloudflare Worker"]
  Rooms["방 API · lease / revision"]
  Presence["협업 API · polling"]
  Checkpoint["3개 체크포인트 슬롯"]
  AssetAPI["에셋 API"]
  DB[("D1")]
  R2[("R2")]
 end
 Files --> Editor --> JS & PY & JVM
 Controls --> JS & PY & JVM
 JS & PY & JVM -->|"state / metrics / log"| Canvas & Inspector & Timeline & Terminal
 Inspector & Timeline -->|"restore / restored"| JS & PY & JVM
 Editor <--> Rooms
 Rooms <--> DB
 Editor & Terminal <--> Presence
 Presence <--> DB
 Checkpoint <--> DB
 Files & Inspector --> Checkpoint
 Checkpoint -->|"코드 + 진입점 + 시드 + 상태"| Runtime
 AssetAPI <--> R2
 AssetAPI -->|"assets/ 상대 경로"| Runtime & Canvas
 GitHub <--> Editor
 GitHub <-->|"직접 HTTPS / Git Data API"| Repo["GitHub 저장소"]
```

실행 서버가 없어도 JS/Python/Java 샘플은 브라우저에서 동작합니다.
GitHub Pages는 프런트엔드와 브라우저 런타임을 호스팅할 수 있지만 방·채팅·체크포인트·R2 업로드 API를 실행할 수 없습니다.
현재 공개 배포는 Cloudflare Worker/D1/R2를 사용하는 Sites 호스팅입니다.
로컬에서는 동일한 앱을 Vite와 로컬 D1/R2 에뮬레이터로 실행합니다.

브라우저용 패키지가 아닌 서버 Python/Java/Node 프로그램은 이 앱에서 임의로 실행하지 않습니다.
향후 네이티브 실행 브릿지는 start/input/restore/terminal 이벤트를 유지하면서 별도 컨테이너·제한된 네트워크·시간/메모리 한도를 갖는 서비스에 연결할 수 있습니다.
현재 제공되는 실사용 경로는 브라우저 실행과 로컬 웹 앱 실행입니다. 가짜 서버 샌드박스 버튼은 없습니다.

### 충돌 방지와 역할

- 방마다 한 명의 진행자에게 15초 lease와 revision 기반 쓰기 권한이 있습니다. 저장은 compare-and-swap이며 오래된 revision은 409입니다.
- 편집: 코드·파일·진입점·패키지·시드를 수정하고 실행합니다.
- 플레이: 진행자 권한을 유지하며 코드 입력은 잠그고 플레이/튜닝/상태 디버깅을 합니다.
- 관전: 실행을 종료하고 lease를 즉시 반납합니다. 다른 참가자가 편집/플레이를 선택해 권한을 받을 수 있습니다.
- 서버에서 강제되는 것은 진행자 토큰·lease입니다. 편집/플레이 구분은 같은 진행자에 대한 UI 작업 모드입니다.
- 참가자는 파일 탐색, 원격 커서/팔로우, 채팅을 사용할 수 있습니다. 문서 동시 타이핑 병합(CRDT)은 제공하지 않습니다.
- 커서·코드·채팅은 약 1초 polling, 에셋 목록은 5초 polling입니다. 후속 WebSocket 전송 계층으로 교체할 수 있습니다.

### GitHub 흐름

상단 GitHub 연동 → 저장소·브랜치·폴더 지정 → 불러오기 → 코드 수정 → 다시 연동 창에서 커밋.
공개 저장소 읽기는 토큰 없이 가능합니다. 비공개 읽기/커밋은 Contents 권한 토큰이 필요합니다.
토큰은 컴포넌트 메모리에만 있고 GitHub API에 직접 전송하며 서버·방·브라우저 저장소에 기록하지 않습니다.
저장소/브랜치/불러온 SHA는 방별 sessionStorage에 남으므로 편집 후 창을 다시 열어 커밋할 수 있습니다.

커밋 전 원격 HEAD가 불러온 SHA와 같은지 확인합니다. tree → commit(parent=불러온 SHA) → ref update(force=false) 순서입니다.
원격이 변경됐으면 중단합니다. 프로젝트 내보내기로 작업을 보관하고 최신 파일을 다시 불러와 수동 병합하세요.
커밋은 현재 소스 파일을 추가/수정하며 원격의 다른 파일이나 삭제된 로컬 파일을 자동 삭제하지 않습니다.
GitHub API: [Git trees](https://docs.github.com/en/rest/git/trees), [Git references](https://docs.github.com/en/rest/git/refs).

## 2. UI 레이아웃 및 패널별 기능 명세

```text
┌ multi cheat / 이름·협업자 / GitHub 연동 / 가이드 ────────────────┐
│ 언어 · Run · Stop · 자동 반영           편집/플레이/관전 · 방/공유│
├──┬────────────────┬────────────────────┬────────────────────────┤
│도│ PROJECT FILES  │ 파일 탭 / 실제 코드│ GAME VIEW              │
│구│ 추가·삭제      │ 원격 커서·팔로우   │ 좌표 기반 2D 모델      │
│  │ 진입점 선택    │                    │ 키보드 / 마우스        │
│  │ 언어별 스타터  │                    ├────────────────────────┤
│  ├────────────────┤                    │ 히트박스·속도·Seed     │
│  │ ASSETS         │                    │ 슬롯 1~3 / 저장·롤백   │
│  │ 업로드·미리보기├────────────────────┤ 재생/정지/되감기       │
│  │ 상대 경로 복사 │ TERMINAL/LOGS/CHAT ├─────────────┬──────────┤
│  │ 플레이어 적용  │ 출력 + 명령 입력   │ INSPECTOR   │FRAME     │
│⚙ │                │                    │ JSON STATE  │MONITOR   │
└──┴────────────────┴────────────────────┴─────────────┴──────────┘
```

파일 탐색기는 기본 game.js / game.py / Game.java와 최대 32개 추가 파일을 관리합니다.
파일당 40KB, 추가 소스 총 100KB 한도입니다. 상대 경로의 .js/.py/.java/.json/.txt를 지원합니다.
스타터는 현재 파일을 덮어쓰지 않고 새 파일과 해당 언어 진입점을 추가합니다.
Run은 **열어 둔 보조 파일이 아니라 지정된 진입점**을 실행합니다.

뷰어는 player, coins, walls, 선택적 entities/map를 그립니다.
플레이어 충돌 상자는 20×20, 코인 획득 반경은 22이며 빨강/노랑 점선 오버레이로 확인합니다.
실제 충돌 판정은 각 언어 코드가 수행합니다. 사용자 정의 게임은 자신의 판정과 표시 규약을 맞추세요.
속도 슬라이더와 인스펙터는 실행 상태 restore를 통해 반영하며 디버깅을 위해 일시 정지합니다. 재생으로 이어갈 수 있습니다.
JSON STATE 탭은 수신한 원본 상태 전체를 표시합니다.

체크포인트는 현재 코드·진입점·시드·패키지 목록·게임 상태를 저장합니다.
롤백은 저장 코드를 다시 실행하고 런타임 준비 후 restore를 호출해 일시 정지 상태로 복원합니다.
로컬 슬롯은 localStorage, 방 슬롯은 D1에 저장됩니다. 타임라인은 최근 10초 실행 인스턴스 메모리이며 되감기 시 미래 기록을 분기합니다.
에셋 바이너리 자체의 버전, 외부 I/O, 임의 VM 내부 변수는 체크포인트에 포함하지 않습니다.

성능 모니터는 실제 tick 처리 시간(ms), 런타임 경과 시간, Canvas 프레임 시간, 상태 메시지 바이트 수를 표시합니다.
메모리는 JS heap API가 제공될 때 해당 값, Pyodide에서 얻을 수 있을 때 WASM 할당 용량을 표시합니다.
브라우저/Java에서 지원하지 않으면 '측정 불가'라고 표시합니다. WASM 용량은 Python 객체별 실사용 합계가 아닙니다.
시드는 기본 샘플의 32bit LCG를 초기화합니다. 세 언어의 seed와 rng 상태 규약은 동일하고 snapshot/restore에 rng가 포함됩니다.
Python 표준 random도 시작 seed로 초기화하지만 그 내부 상태 복원은 커스텀 게임에서 직접 snapshot에 넣어야 합니다.

## 3. 코드–게임 뷰어 통신 프로토콜

호스트 → 런타임:

```json
{"type":"start","language":"python","entry":"main.py","code":"...","files":{"main.py":"...","settings.py":"SPEED=240"},"seed":42,"assets":{},"packages":[]}
```
```json
{"type":"input","keys":["d"],"dx":1,"dy":0,"dt":0.033333,"mouse":{"x":240,"y":160,"down":true}}
```

런타임 → 뷰어:

```json
{
  "type":"state",
  "value":{
    "v":1,"type":"state",
    "player":{"x":120,"y":80},"hp":3,"score":10,"speed":240,
    "coins":[[300,64]],"walls":[[160,80,32,160]],
    "sprite":"","rng":1613448261,
    "entities":[{"id":"enemy-1","kind":"circle","x":320,"y":160,"radius":8,"hp":2,"color":"#af91e8"}],
    "map":{"tileSize":32,"tiles":[[0,0,1],[0,1,0]]},
    "events":[{"type":"coin.collected","value":10}]
  }
}
```

entities/map/events는 선택 항목입니다. 기본 게임은 player/coins/walls를 사용합니다.
Pyodide/Java의 value는 JSON 문자열이어도 parseState가 파싱합니다.
JS `onInput(input)`, Python `on_input(json)`, Java `onInput(String json)`은 선택적 원시 입력 콜백입니다.
그다음 `step(dx,dy,dt)`가 실행됩니다. 기본 샘플에서 마우스를 누르면 해당 방향으로 이동합니다.
시드 콜백은 JS/Java `setSeed(seed)`, Python `set_seed(seed)`입니다.

```json
{"type":"restore","value":{"v":1,"type":"state","player":{"x":48,"y":48},"hp":3,"score":0,"speed":180,"coins":[[112,48]],"walls":[],"rng":42}}
```

인스펙터/슬라이더/타임라인/체크포인트는 같은 restore 계약을 사용합니다.
성공은 restored, 실패는 command-error. 결과 ACK 후 화면을 갱신합니다.
metrics는 `{tickMs,uptimeMs,heapBytes:null|number}`, 터미널은 terminal/stdin, 출력은 log, 입력 대기는 input-request입니다.

스키마: [workspace.schema.json](workspace.schema.json), [기존 협업 이벤트 스키마](events.schema.json).
API: POST /api/rooms(create/save/claim/release), POST /api/collaboration, GET/POST/DELETE /api/assets,
GET /api/checkpoints?room=…[&slot=1], POST /api/checkpoints {room,slot,client,payload}.
체크포인트·에셋 쓰기는 현재 lease 보유자만 허용합니다.

## 4. 폴더 구조와 핵심 소스 코드

```text
app/page.tsx                   IDE 조합, 실행/역할/체크포인트/타임라인
app/api/rooms/route.ts          room lease, revision, 프로젝트 검증
app/api/checkpoints/route.ts    3개 슬롯의 서버 저장 및 조회
app/api/collaboration/route.ts  커서, 팔로우 위치, 채팅
app/api/assets/route.ts         R2 에셋
components/project-tools.tsx   파일/진입점/스타터/GitHub UI
components/studio-tools.tsx    커서/채팅/에셋/인스펙터/패키지
lib/project.ts                 파일 경로·용량·진입점 검증
lib/github.ts                  GitHub SHA 충돌 방지 커밋
lib/protocol.ts                상태 스키마와 런타임 검증
lib/render-scene.ts            순수 상태 기반 2D 렌더러/좌표 변환
public/runtime-worker.js       JS/Python 실제 실행과 측정
public/java-runtime.html       Java 다중 소스 컴파일/런타임
examples/game.js               JavaScript 코인 수집 샘플
examples/game.py               Python 코인 수집 샘플
examples/Game.java             Java 코인 수집 샘플
drizzle/0003_*.sql              체크포인트 DB 마이그레이션
tests/project.test.mjs          시드/마우스/다중 파일 테스트
tests/checkpoints.integration.mjs 체크포인트/권한/격리 검증
```

Python 예제: [game.py](../examples/game.py). `reset → on_input → step → snapshot → restore` 함수가 포함됩니다.
Java 예제: [Game.java](../examples/Game.java). 같은 계약의 public static 메서드를 제공합니다.

다중 파일 최소 예:

```python
# settings.py
SPEED = 260
# main.py: 스타터의 SPEED 선언을 교체
from settings import SPEED
```

```javascript
// lib/config.js
module.exports = {speed: 260};
// game.js
let SPEED = require("./lib/config").speed;
```

```java
// Settings.java
public class Settings { public static final double SPEED = 260; }
// Game.java: 스타터의 SPEED 선언을 교체
static double SPEED = Settings.SPEED;
```

JS 로컬 모듈은 CommonJS require/module.exports 규약이며 로컬 ESM import 구문은 지원하지 않습니다.
npm 패키지는 패키지 관리자와 `await packages.import("name")`를 사용합니다.
Python은 실제 파일시스템의 import, Java는 프로젝트의 모든 .java 소스를 javac에 전달합니다.
현재 Java 가상 소스 폴더는 파일의 basename을 사용하므로 서로 다른 폴더의 동명 Java 파일은 지원하지 않습니다.
Java public 클래스명은 파일명과 일치해야 합니다. 패키지 사용 시 진입점의 package 선언을 읽어 JVM 클래스를 선택합니다.
[Pyodide 파일시스템 문서](https://pyodide.org/en/stable/usage/file-system.html).

에셋은 JS `asset("assets/player.png")`, Python `open("assets/player.png","rb")`,
Java `Assets.url("assets/player.png")`로 참조합니다. 자세한 설치/패키지 제한은 [기존 도구 가이드](UPGRADE.md)를 참조하세요.

## 5. 실행 방법 및 트러블슈팅

```sh
npm ci
npm run build
# 최초 로컬 DB에 drizzle/0000~0003 SQL을 순서대로 적용 (이미 적용한 파일은 건너뜀)
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0003_outstanding_talisman.sql
npm run dev
npm test
node tests/rooms.integration.mjs
node tests/tools.integration.mjs
node tests/checkpoints.integration.mjs
```

호스팅 manifest는 DB와 BUCKET을 사용합니다. Sites 배포는 새 migration을 적용하고 Worker와 정적 런타임 파일을 함께 배포합니다.
GitHub에는 소스와 CI가 올라갑니다. GitHub Pages 단독으로는 위 API가 동작하지 않습니다.

| 증상 | 해결 |
|---|---|
| 보조 파일을 눌러도 Run은 다른 코드를 실행 | 언어별 진입점 선택을 확인하세요. 에디터 파일과 실행 진입점은 독립적입니다. |
| 시드 변경이 효과 없음 | 새 스타터의 setSeed/set_seed와 snapshot의 rng 계약을 사용하세요. 보존된 구버전 사용자 코드는 자동 개조하지 않습니다. |
| 롤백 후 멈춰 있음 | 의도적으로 일시 정지 상태입니다. 재생 버튼을 누르세요. |
| 인스펙터 값이 다음 tick에 돌아감 | 사용자 restore가 실제 게임 변수를 갱신하는지 확인하세요. |
| Python helper import 실패 | 파일 경로와 모듈명, 진입점 디렉터리를 확인하고 Run으로 재시작하세요. |
| Java 컴파일 실패 | 모든 .java 파일이 함께 컴파일됩니다. public 클래스명/중복 basename/문법을 확인하세요. |
| GitHub 403/404 | 저장소·브랜치·폴더, API rate limit, private repo 토큰 Contents 권한을 확인하세요. |
| GitHub 원격 변경 감지 | 내보내기로 로컬 작업을 보관한 뒤 다시 불러와 수동 병합하세요. 강제 푸시는 하지 않습니다. |
| 메모리 측정 불가 | 브라우저/Java가 해당 측정 API를 제공하지 않습니다. 표시값을 추정하지 않습니다. |
| 관전에서 코드가 잠김 | 편집을 선택해 lease를 받으세요. 기존 진행자가 관전으로 전환하거나 15초 후 lease가 만료되어야 합니다. |
| 방 상태 동기화 지연 | 현재 전송 계층은 약 1초 polling이며 백그라운드 탭은 브라우저의 타이머 제한을 받을 수 있습니다. |
