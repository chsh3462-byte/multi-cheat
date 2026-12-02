# 검증 기록 · 2026-12-02

- TypeScript 검사 및 14개 자동 테스트 통과: 이동/충돌/점수, 복원, 시드 재현, 마우스 입력, JS 보조 모듈, GitHub 원격 변경 거부 및 non-force 커밋.
- 로컬 API 3종 통합 테스트 통과: 방 격리/CAS/lease, 협업 위치/채팅, 에셋 업로드/다운로드/삭제, 체크포인트 코드·시드·상태 복원 및 권한 전환.
- 브라우저 Python: starter_1.py에서 settings.py를 import하고 SPEED=260이 게임 상태에 반영됨.
- 브라우저 Java: GameStarter1.java 진입점 javac 컴파일/실행, 인스펙터 x=120 변경, 슬롯 1 롤백 후 x=48 복원 및 paused 상태 확인.
- GitHub UI: 공개 저장소 examples 폴더 3개 파일 불러오기, 창을 닫고 다시 열어 SHA/연결 유지 확인.
- GitHub 커밋 API 흐름은 mock 단위 테스트로 검증. 개인 토큰을 사용하는 UI 커밋은 자동 검증하지 않음.
- 협업은 1초 폴링과 단일 진행자 lease. 자유 동시 타이핑 CRDT와 WebRTC 음성 통화는 구현 범위에 포함되지 않음.

## 이전 버전 검증


로컬 Windows / Chromium 인앱 브라우저에서 검증했습니다.

- TypeScript 검사와 8개 자동 테스트: 게임 규칙, 상태 복원, 다음 tick 변경 적용, Worker 큐, 경로 검증.
- 방 API: 생성/입장, lease와 revision 충돌, 비진행자 쓰기 거부, 잘못된 상태 거부, 방 격리.
- 협업 API: 2개 참가자와 서로 다른 파일/줄 위치, 메시지 UUID 중복 방지, 방별 메시지 격리.
- R2 API: 업로드, 목록, 다운로드 MIME, 삭제, 다른 방 접근 404, 비진행자 업로드 403.
- JavaScript UI: x=240 인스펙터 수정 → snapshot().player.x=240 → 되감기 후 48.
- Python UI: x=210 REPL → 뷰어 속성 210. await read_input() → hello multi cheat 응답 출력.
- Python 패키지: humanize 4.17.0 검색/추가/설치 → intcomma(1234567) → 1,234,567.
- Java UI: Java 21 컴파일 성공, x=300 복원, speed 240 명령 후 인스펙터 240.
- npm UI: lodash-es 4.18.1 조회/추가 → packages.import 후 chunk 결과 [[1,2],[3,4]].
- 두 브라우저 탭: 다른 파일의 참가자 배지, 아바타 클릭 시 Java 파일로 이동, 채팅 수신.
- 에셋 UI: PNG 파일 선택/업로드/미리보기, 플레이어 적용 후 실제 snapshot().sprite 경로 확인.
- 1440×900 데스크톱 IDE 레이아웃 확인. 좁은 화면은 코드/게임 세로 배치.
- 음성 통화는 구현 대상이 아닌 확장 스텁이며 버튼은 비활성입니다.
- 웹 브라우저 외 OS shell/PTY, CRDT 동시 문서 편집, 서버 네이티브 Python/Java 실행은 포함하지 않습니다.
- 타임라인은 snapshot에 포함된 게임 상태만 복원합니다. 임의 코드 전체 VM 체크포인트는 아닙니다.

프로덕션 저장소 및 마이그레이션은 공개 배포 후 별도 확인합니다.
