# multi cheat · NULLBIT STUDIO

방 코드를 공유해 브라우저에서 같은 파일을 함께 편집하는 코드 워크스페이스입니다.

[사이트 열기](https://multi-cheat.chsh3462.chatgpt.site/) · [한국어 사용 방법과 기능 설명서](docs/UI.md) · [업데이트 로그](CHANGELOG.md)

## 함께 시작하기

1. **새 방 만들기**에서 **협업 워크스페이스**와 언어를 고르고 **워크스페이스 만들기**를 누릅니다.
2. 에디터 상단의 **방 코드 복사**를 눌러 참가자에게 전달합니다.
3. 참가자는 같은 사이트의 **방 코드로 입장**에 코드를 붙여 넣습니다. 같은 파일을 열면 서로의 입력이 자동 반영됩니다.
4. **동기화됨**을 확인하고 나갑니다. 다음에 같은 코드나 **최근 워크스페이스**로 돌아오면 저장된 파일이 열립니다.

업데이트 이전 버전의 방 코드는 각 브라우저에서만 만들었습니다. 이전 탭에 필요한 코드가 있다면 복사한 다음 새 협업 방에 붙여 넣으세요.

## 로컬 실행

Node.js 24와 npm을 사용합니다. 작업 디렉터리에서 다음 명령으로 의존성을 설치하고 로컬 협업용 데이터베이스를 준비합니다. SQL 명령은 비어 있는 로컬 DB에서 한 번 실행합니다.

```sh
npm ci
npm run build
npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0000_cheerful_mikhail_rasputin.sql
npm run start
```

터미널에 표시된 주소를 두 브라우저에서 열어 방을 만든 뒤 참가합니다. 프런트엔드와 방 API는 같은 주소에서 서비스됩니다. 운영 환경에서는 Sites가 기존 D1 바인딩과 마이그레이션을 관리합니다.

```sh
npx tsc --noEmit
npm test
npm run build
```

## 주요 소스

- `app/page.tsx`에서 런처, 개인 에디터, 협업 방의 화면 전환을 관리합니다.
- `app/api/rooms/route.ts`에서 방 생성·조회·편집 저장을 처리합니다.
- `lib/room-document.ts`와 `lib/room-session.ts`에서 공유 파일, 동시 입력 병합, 변경 전송과 재시도를 처리합니다.
- `lib/i18n.ts`에 한국어·중국어(간체)·일본어·영어 UI 문구가 있습니다.
