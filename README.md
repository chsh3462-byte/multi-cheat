# multi cheat

현재 버전: [워크스페이스 전체 명세와 실행 방법](docs/WORKSPACE.md) — 실제 다중 파일, 진입점, 역할, 체크포인트, 상태 기반 2D 뷰어, 히트박스, 성능/시드 및 GitHub 연동.


코드를 작성하면서 바로 옆에서 게임을 플레이하는 멀티 언어 코딩 스튜디오.

**실행 주소:** https://multi-cheat.chsh3462.chatgpt.site

## IDE 화면
파일 탐색기, 구문 강조 편집기, 터미널, 아이소메트릭 SF 게임 뷰, JSON 상태와 게임 루프 모니터를 한 화면에 배치했습니다. 기존 576×384 게임 좌표를 아이소메트릭으로 투영하며, 코인은 에너지 코어로 표시됩니다. 게임 규칙과 공유 방 프로토콜은 같습니다.

## 사용법
1. JavaScript, Python, Java 중 언어를 선택하고 **Run**을 누릅니다.
2. 캔버스를 클릭하고 WASD/방향키 또는 화면 이동 버튼을 사용합니다.
3. SPEED, POINTS, 벽 좌표 또는 step의 규칙을 수정하고 다시 실행합니다.
4. Real-time Play를 켜면 마지막 수정 1.2초 후 재실행합니다.
5. **방 생성 / 입장**으로 방을 만든 다음 **방 공유**를 누릅니다. 참가자는 코드, 게임 상태, 로그를 받아봅니다.

Python과 Java도 소스 코드를 실제 런타임에서 실행합니다. 미리 계산된 결과나 문법을 흉내 내는 변환기를 사용하지 않습니다.

## 시스템 아키텍처

```mermaid
flowchart LR
  Editor[코드 에디터] --> JS[JavaScript Web Worker]
  Editor --> PY[Python Pyodide WASM Worker]
  Editor --> JVM[Java CheerpJ JVM + javac iframe]
  Input[키보드 / 터치] --> JS
  Input --> PY
  Input --> JVM
  JS --> Protocol[v1 JSON 상태 검증]
  PY --> Protocol
  JVM --> Protocol
  Protocol --> Canvas[Canvas 2D + 인스펙터]
  Editor --> API[Vinext / Cloudflare Worker API]
  Protocol --> API
  API --> DB[(D1 방 저장소)]
  DB --> Viewer[다른 참가자 / 1초 폴링]
```

### 실행 전략

|언어|구현|초기 다운로드|지원 범위|
|---|---|---|---|
|JavaScript|전용 Web Worker에서 reset/step 실행|없음|브라우저 JavaScript|
|Python|Pyodide 0.27.7 CPython/WASM 전용 Worker|필요|표준 라이브러리 및 Pyodide 호환 모듈|
|Java|CheerpJ 5.0 Java 21 JVM, 실제 javac 후 Game 로드|필요|브라우저 JVM 지원 Java API|

서버는 임의의 사용자 Python/Java 코드를 실행하지 않습니다. 방문자는 Python/JDK/Docker를 설치하지 않아도 됩니다. 프로세스 실행, 임의 네이티브 라이브러리, 일반 서버 소켓처럼 운영체제 의존성이 필요한 코드는 브라우저 환경과 다릅니다. 그러한 기능이 필요한 확장은 별도의 인증된 컨테이너 실행 서비스를 구성해야 합니다.

### 방 / 동기화
- 96비트 무작위 방 코드가 URL의 room 쿼리에 들어갑니다. 이 코드는 방 접근 키입니다.
- D1은 각 방의 세 언어 소스, 상태, 최근 로그, revision, 편집자 임대 만료 시간을 저장합니다.
- 한 번에 한 명이 편집/게임 제어를 맡고 다른 참가자는 1초 폴링으로 상태를 받습니다. 동시 텍스트 편집 CRDT와 네트워크 액션 멀티플레이는 구현 범위에 포함하지 않습니다.
- revision과 비공개 편집자 토큰을 조건으로 원자적 UPDATE를 수행합니다. 충돌은 HTTP 409입니다. 읽기 응답은 편집자 토큰을 공개하지 않습니다.
- 편집자 임대는 저장 시 15초 연장됩니다. 진행자가 나간 뒤 만료되면 **편집 권한 받기**로 인계합니다. 인계 후 실행하면 게임은 초기 상태에서 시작합니다.
- 게임 루프는 목표 30 ticks/s, 관전 동기화는 약 1초입니다. 확장 시 Durable Object 단위 방 + WebSocket 브로드캐스트로 API 계층을 교체할 수 있습니다.
- 개인 초안은 localStorage, 공유 방은 서버 D1에 저장됩니다. 로컬 DB와 운영 DB는 별개입니다.

### 실행 격리와 한계
JavaScript/Python Worker는 중지 버튼으로 종료합니다. Java는 실행별 iframe을 제거하고 새 JVM으로 재컴파일합니다. 실행 준비 제한 180초, step 응답 제한 4초입니다. 상태 구조와 숫자를 검증하고 200개 초과 엔티티를 거부합니다.

이 앱은 신뢰하는 코드를 함께 실험하는 교육용 스튜디오입니다. 동일 출처 Worker/Java iframe은 악의적 코드에 대한 완전한 보안 샌드박스가 아닙니다. 네트워크 API 등이 사용 가능하며 동일 출처 Java iframe은 호스트 문서에 접근할 수 있습니다. 공유 코드를 자동 실행하지 않습니다. 불특정인의 악성 코드 실행 서비스로 확장하려면 별도 실행 출처, 제한된 CSP, 네트워크 차단 샌드박스 및 자원 제한을 추가해야 합니다.

## 코드–모델 프로토콜

상세 스키마: [protocol/game-state.schema.json](protocol/game-state.schema.json)

입력:
```json
{"type":"input","dx":1,"dy":0,"dt":0.033333}
```
- dx/dy: -1, 0, 1. dt: 초 단위, 최대 0.05.
- JavaScript step(dx,dy,dt)는 객체, Python/Java는 JSON 문자열을 반환합니다.
- reset()은 초기 상태를 같은 형태로 반환합니다.
- Java 클래스는 Game, reset/step은 public static이어야 합니다.

출력:
```json
{"v":1,"type":"state","player":{"x":48,"y":48},"score":0,"hp":3,"speed":180,"coins":[[112,48]],"walls":[[160,80,32,160]]}
```
좌표계 576×384, 왼쪽 위 원점. coins는 [x,y], walls는 [x,y,width,height]입니다. 렌더러는 게임 규칙을 계산하지 않고 언어별 소스에서 반환한 상태를 그립니다.

런타임 메시지:
```json
{"type":"log","value":"ready"}
{"type":"error","value":"SyntaxError ..."}
{"type":"ready","value":true}
```
state 메시지는 value에 위 상태 객체 또는 JSON 문자열을 담습니다. JavaScript console.log와 Python print를 콘솔로 전달합니다. Java 상세 진단은 브라우저 개발자 콘솔에도 출력됩니다.

## 프로젝트 구조

```text
app/page.tsx                 에디터, Canvas, 입력, 실행/방 상태
app/globals.css              반응형 스튜디오 UI
app/api/rooms/route.ts       방 생성/조회/저장/편집권 API
lib/examples.ts             언어별 초기 코드
lib/protocol.ts              상태 검증
lib/render-scene.ts          아이소메트릭 SF Canvas 렌더러
components/code-highlight.tsx 구문 강조
public/runtime-worker.js    JavaScript / Pyodide Worker
public/java-runtime.html    CheerpJ JVM / javac 브릿지
examples/game.js             JavaScript 게임
examples/game.py             Python 게임
examples/Game.java           Java 게임
db/schema.ts                 D1 스키마
drizzle/                    SQL 마이그레이션
protocol/                   JSON Schema
tests/                      규칙 및 방 API 검증
.openai/hosting.json         Sites 프로젝트 / DB 바인딩
worker/index.ts              배포용 Worker
```

## 로컬 실행

Node.js 22.13 이상과 npm이 필요합니다. Node 24 LTS 권장.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_cheerful_mikhail_rasputin.sql
npm run dev -- --hostname 127.0.0.1 --port 5173
```
http://127.0.0.1:5173 에서 엽니다. 이미 적용한 마이그레이션을 반복 실행하지 마세요. 배포 빌드 미리보기는 npm start입니다.

```sh
npm test
npx tsc --noEmit
# 로컬 서버 실행 중:
node tests/rooms.integration.mjs
```

## GitHub / 배포
GitHub는 소스와 CI를 저장하고, 서비스와 D1은 Cloudflare Workers 기반 Sites에 배포합니다. 커밋/푸시한 정확한 버전으로 Sites 빌드 아카이브를 저장하고 배포합니다. GitHub 커밋만으로 Sites 운영 버전이 자동 갱신되지는 않습니다.

GitHub Pages는 정적 호스팅입니다. JVM/Python 서버 프로세스, D1 API, WebSocket 서버를 실행할 수 없습니다. 브라우저 Pyodide/CheerpJ 자체는 정적 호스팅에서도 동작하지만 앱 전체를 Pages에 파일 복사만 하면 방 기능은 작동하지 않습니다. docs/index.html은 전체 앱으로 안내하는 진입점입니다. Pages를 별도로 켜면 main 브랜치 /docs를 사용합니다.

독립 Cloudflare 계정으로 옮길 때는 자신의 D1 DB를 만들고 dist/server/wrangler.json의 DB ID/바인딩을 자신의 계정 값으로 설정하여 마이그레이션 후 wrangler deploy 하세요. Sites 프로젝트 ID를 다른 소유자의 배포에 재사용하지 마세요.

CI는 npm ci, 타입 검사, 게임 테스트, 프로덕션 빌드를 수행합니다. 외부 런타임 CDN/실브라우저 검증은 CI에 포함하지 않습니다.

## 트러블슈팅

|증상|확인|
|---|---|
|Python/Java 준비가 오래 걸림|최초 런타임 다운로드입니다. jsDelivr, cjrtnc.leaningtech.com 차단 여부를 확인하세요. Java 재실행도 컴파일합니다.|
|Java 컴파일 실패|public class Game, reset/step 시그니처, 문법과 개발자 콘솔 javac 진단 확인.|
|이동하지 않음|실행 상태와 캔버스 포커스 확인. 관전자는 제어할 수 없습니다.|
|수정 미반영|실행 또는 자동 반영을 사용하세요. 재실행은 점수/위치를 초기화합니다.|
|방 API 500 / no such table|로컬 D1 마이그레이션 확인. 운영 DB는 배포 때 별도 적용됩니다.|
|409 / 관전 전환|다른 편집자가 진행 중이거나 내 임대 만료. 만료 후 편집 권한 받기.|
|무한 반복|실행 중지. Java가 메인 스레드를 막으면 탭을 새로고침해야 할 수 있습니다.|
|방을 찾을 수 없음|24자리 전체 코드 사용. 화면의 짧은 ROOM 표시는 식별용입니다. 공유 버튼으로 전체 링크를 복사하세요.|
|오프라인|최초 런타임 다운로드와 공유 방은 인터넷이 필요합니다. 현재 코드 다운로드로 보관하세요.|

## 의존성

- [Pyodide 문서](https://pyodide.org/en/stable/usage/webworker.html)
- [CheerpJ 문서](https://cheerpj.com/docs/overview)
- [CheerpJ 라이선스](https://cheerpj.com/docs/licensing): 개인/교육용 등 Community 조건. 상업 조직 배포는 해당 조건을 확인하세요. Built with CheerpJ.
- React, Vinext, Cloudflare Workers/D1, lucide-react. 각 의존성의 라이선스를 따릅니다.

## Collaboration & Game Dev Tools 업그레이드

[새 아키텍처, UI 와이어프레임, 모듈별 코드, API/이벤트 규격 및 실행 가이드](docs/UPGRADE.md) · [JSON Schema](docs/events.schema.json)

원격 커서·팔로우·채팅·R2 에셋 관리·양방향 인스펙터·10초 되감기·대화형 터미널·pip/npm 관리가 추가되었습니다. 방의 코드 쓰기는 기존 단일 진행자 권한을 유지합니다. 음성은 확장 인터페이스와 준비 UI만 포함합니다.
