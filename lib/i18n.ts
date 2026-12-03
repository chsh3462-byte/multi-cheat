export type Locale='ko'|'zh-CN'|'ja'|'en';
export const locales:Locale[]=['ko','zh-CN','ja','en'];
export const localeNames:Record<Locale,string>={ko:'한국어','zh-CN':'简体中文',ja:'日本語',en:'English'};
export const messages:Record<string,Record<Locale,string>>={
  "새 방 만들기": {
    "ko": "새 방 만들기",
    "en": "Create room",
    "zh-CN": "创建房间",
    "ja": "ルームを作成"
  },
  "에디터 열기": {
    "ko": "에디터 열기",
    "en": "Open editor",
    "zh-CN": "打开编辑器",
    "ja": "エディターを開く"
  },
  "언어 프리셋": {
    "ko": "언어 프리셋",
    "en": "Code language",
    "zh-CN": "编程语言",
    "ja": "コード言語"
  },
  "빈 파일로 시작": {
    "ko": "빈 파일로 시작",
    "en": "Start with an empty file",
    "zh-CN": "从空文件开始",
    "ja": "空のファイルから開始"
  },
  "방 코드로 입장": {
    "ko": "방 코드로 입장",
    "en": "Join with a code",
    "zh-CN": "通过房间代码加入",
    "ja": "コードで参加"
  },
  "방 코드": {
    "ko": "방 코드",
    "en": "Room code",
    "zh-CN": "房间代码",
    "ja": "ルームコード"
  },
  "입장": {
    "ko": "입장",
    "en": "Join",
    "zh-CN": "加入",
    "ja": "参加"
  },
  "방 UI 미리보기 · 서버 연결 전": {
    "ko": "방 UI 미리보기 · 서버 연결 전",
    "en": "Local room preview · offline",
    "zh-CN": "本地房间预览 · 未连接",
    "ja": "ローカルプレビュー・未接続"
  },
  "최근 워크스페이스": {
    "ko": "최근 워크스페이스",
    "en": "Recent workspaces",
    "zh-CN": "最近的工作区",
    "ja": "最近のワークスペース"
  },
  "이 브라우저": {
    "ko": "이 브라우저",
    "en": "On this browser",
    "zh-CN": "此浏览器",
    "ja": "このブラウザー"
  },
  "아직 열어본 워크스페이스가 없습니다": {
    "ko": "아직 열어본 워크스페이스가 없습니다",
    "en": "No workspaces yet",
    "zh-CN": "暂无工作区",
    "ja": "ワークスペースはまだありません"
  },
  "새 방을 만들거나 에디터를 열면 여기에 표시됩니다.": {
    "ko": "새 방을 만들거나 에디터를 열면 여기에 표시됩니다.",
    "en": "Create a room or open the editor to see it here.",
    "zh-CN": "创建房间或打开编辑器后，将在此显示。",
    "ja": "ルームを作成するかエディターを開くと、ここに表示されます。"
  },
  "빈 화면에서 시작되는 가능성.": {
    "ko": "빈 화면에서 시작되는 가능성.",
    "en": "Every possibility starts with a blank canvas.",
    "zh-CN": "无限可能，从空白开始。",
    "ja": "空白から、可能性が広がる。"
  },
  "로고 다시 보기": {
    "ko": "로고 다시 보기",
    "en": "Replay intro",
    "zh-CN": "重播片头",
    "ja": "イントロを再生"
  },
  "건너뛰기": {
    "ko": "건너뛰기",
    "en": "Skip",
    "zh-CN": "跳过",
    "ja": "スキップ"
  },
  "시작 화면": {
    "ko": "시작 화면",
    "en": "Start screen",
    "zh-CN": "开始界面",
    "ja": "スタート画面"
  },
  "시작 화면으로": {
    "ko": "시작 화면으로",
    "en": "Back to start",
    "zh-CN": "返回开始界面",
    "ja": "スタート画面に戻る"
  },
  "방 코드 복사": {
    "ko": "방 코드 복사",
    "en": "Copy room code",
    "zh-CN": "复制房间代码",
    "ja": "ルームコードをコピー"
  },
  "로컬 사용자 1명": {
    "ko": "로컬 사용자 1명",
    "en": "1 local user",
    "zh-CN": "1 位本地用户",
    "ja": "ローカルユーザー1人"
  },
  "GitHub 연동": {
    "ko": "GitHub 연동",
    "en": "GitHub connection",
    "zh-CN": "GitHub 连接",
    "ja": "GitHub 連携"
  },
  "파일 탐색기 토글": {
    "ko": "파일 탐색기 토글",
    "en": "Toggle explorer",
    "zh-CN": "切换文件浏览器",
    "ja": "エクスプローラーを切り替え"
  },
  "언어 선택": {
    "ko": "언어 선택",
    "en": "Code language",
    "zh-CN": "选择编程语言",
    "ja": "コード言語を選択"
  },
  "실행": {
    "ko": "실행",
    "en": "Run",
    "zh-CN": "运行",
    "ja": "実行"
  },
  "실행 중지": {
    "ko": "실행 중지",
    "en": "Stop",
    "zh-CN": "停止",
    "ja": "停止"
  },
  "자동 반영": {
    "ko": "자동 반영",
    "en": "Auto update",
    "zh-CN": "自动更新",
    "ja": "自動更新"
  },
  "역할 선택": {
    "ko": "역할 선택",
    "en": "Role",
    "zh-CN": "角色",
    "ja": "ロール"
  },
  "편집": {
    "ko": "편집",
    "en": "Edit",
    "zh-CN": "编辑",
    "ja": "編集"
  },
  "플레이": {
    "ko": "플레이",
    "en": "Play",
    "zh-CN": "游玩",
    "ja": "プレイ"
  },
  "관전": {
    "ko": "관전",
    "en": "Observe",
    "zh-CN": "观察",
    "ja": "閲覧"
  },
  "새 방": {
    "ko": "새 방",
    "en": "New room",
    "zh-CN": "新房间",
    "ja": "新規ルーム"
  },
  "작업 도구": {
    "ko": "작업 도구",
    "en": "Workspace tools",
    "zh-CN": "工作区工具",
    "ja": "ワークスペースツール"
  },
  "파일 탐색기": {
    "ko": "파일 탐색기",
    "en": "Explorer",
    "zh-CN": "文件浏览器",
    "ja": "エクスプローラー"
  },
  "파일 검색": {
    "ko": "파일 검색",
    "en": "Find files",
    "zh-CN": "查找文件",
    "ja": "ファイル検索"
  },
  "소스 관리": {
    "ko": "소스 관리",
    "en": "Source control",
    "zh-CN": "源代码管理",
    "ja": "ソース管理"
  },
  "미리보기 실행": {
    "ko": "미리보기 실행",
    "en": "Run preview",
    "zh-CN": "运行预览",
    "ja": "プレビューを実行"
  },
  "JSON 상태": {
    "ko": "JSON 상태",
    "en": "JSON state",
    "zh-CN": "JSON 状态",
    "ja": "JSON 状態"
  },
  "프로젝트 설정": {
    "ko": "프로젝트 설정",
    "en": "Project settings",
    "zh-CN": "项目设置",
    "ja": "プロジェクト設定"
  },
  "파일 추가": {
    "ko": "파일 추가",
    "en": "Add file",
    "zh-CN": "添加文件",
    "ja": "ファイルを追加"
  },
  "파일 이름 검색": {
    "ko": "파일 이름 검색",
    "en": "Search file names",
    "zh-CN": "搜索文件名",
    "ja": "ファイル名で検索"
  },
  "빈 파일 · 실행 엔진 미연결": {
    "ko": "빈 파일 · 실행 엔진 미연결",
    "en": "Empty file · no runtime connected",
    "zh-CN": "空文件 · 运行引擎未连接",
    "ja": "空のファイル・実行エンジン未接続"
  },
  "에셋을 드롭하세요": {
    "ko": "에셋을 드롭하세요",
    "en": "Drop assets here",
    "zh-CN": "将资源拖放到此处",
    "ja": "アセットをドロップ"
  },
  "이미지 · 스프라이트 · 오디오": {
    "ko": "이미지 · 스프라이트 · 오디오",
    "en": "Images · sprites · audio",
    "zh-CN": "图片 · 精灵图 · 音频",
    "ja": "画像・スプライト・音声"
  },
  "에셋 파일 선택": {
    "ko": "에셋 파일 선택",
    "en": "Select asset files",
    "zh-CN": "选择资源文件",
    "ja": "アセットファイルを選択"
  },
  "추가된 에셋이 없습니다": {
    "ko": "추가된 에셋이 없습니다",
    "en": "No assets added",
    "zh-CN": "尚未添加资源",
    "ja": "アセットはありません"
  },
  "협업 워크스페이스": {
    "ko": "협업 워크스페이스",
    "en": "Shared workspace",
    "zh-CN": "协作工作区",
    "ja": "共同ワークスペース"
  },
  "개인 워크스페이스": {
    "ko": "개인 워크스페이스",
    "en": "Personal workspace",
    "zh-CN": "个人工作区",
    "ja": "個人ワークスペース"
  },
  "로컬 UI 워크스페이스": {
    "ko": "로컬 UI 워크스페이스",
    "en": "Local UI workspace",
    "zh-CN": "本地 UI 工作区",
    "ja": "ローカル UI ワークスペース"
  },
  "코드 작업 공간": {
    "ko": "코드 작업 공간",
    "en": "Code workspace",
    "zh-CN": "代码工作区",
    "ja": "コードワークスペース"
  },
  "파일 탭": {
    "ko": "파일 탭",
    "en": "File tabs",
    "zh-CN": "文件选项卡",
    "ja": "ファイルタブ"
  },
  "새 파일": {
    "ko": "새 파일",
    "en": "New file",
    "zh-CN": "新建文件",
    "ja": "新しいファイル"
  },
  "코드 에디터": {
    "ko": "코드 에디터",
    "en": "Code editor",
    "zh-CN": "代码编辑器",
    "ja": "コードエディター"
  },
  "# 여기에 코드를 작성하세요": {
    "ko": "# 여기에 코드를 작성하세요",
    "en": "# Write your code here",
    "zh-CN": "# 在这里编写代码",
    "ja": "# ここにコードを入力"
  },
  "// 여기에 코드를 작성하세요": {
    "ko": "// 여기에 코드를 작성하세요",
    "en": "// Write your code here",
    "zh-CN": "// 在这里编写代码",
    "ja": "// ここにコードを入力"
  },
  "하단 패널": {
    "ko": "하단 패널",
    "en": "Bottom panel",
    "zh-CN": "底部面板",
    "ja": "下部パネル"
  },
  "패널 도움말": {
    "ko": "패널 도움말",
    "en": "Panel help",
    "zh-CN": "面板帮助",
    "ja": "パネルのヘルプ"
  },
  "터미널 대기 중": {
    "ko": "터미널 대기 중",
    "en": "Terminal standing by",
    "zh-CN": "终端待命中",
    "ja": "ターミナル待機中"
  },
  "아직 기록된 로그가 없습니다": {
    "ko": "아직 기록된 로그가 없습니다",
    "en": "No logs yet",
    "zh-CN": "暂无日志",
    "ja": "ログはまだありません"
  },
  "아직 대화가 없습니다": {
    "ko": "아직 대화가 없습니다",
    "en": "No messages yet",
    "zh-CN": "暂无消息",
    "ja": "メッセージはまだありません"
  },
  "팀의 대화가 표시될 공간입니다.": {
    "ko": "팀의 대화가 표시될 공간입니다.",
    "en": "Your team's conversation will appear here.",
    "zh-CN": "团队对话将在此显示。",
    "ja": "チームの会話がここに表示されます。"
  },
  "실행 엔진이 연결되면 이곳에 표시됩니다.": {
    "ko": "실행 엔진이 연결되면 이곳에 표시됩니다.",
    "en": "Output will appear when a runtime is connected.",
    "zh-CN": "连接运行引擎后，输出将在此显示。",
    "ja": "実行エンジンに接続すると、出力が表示されます。"
  },
  "채팅 연결 대기 중입니다.": {
    "ko": "채팅 연결 대기 중입니다.",
    "en": "Chat connection pending.",
    "zh-CN": "聊天连接待建立。",
    "ja": "チャット接続を待っています。"
  },
  "터미널 연결 대기 중입니다.": {
    "ko": "터미널 연결 대기 중입니다.",
    "en": "Terminal connection pending.",
    "zh-CN": "终端连接待建立。",
    "ja": "ターミナル接続を待っています。"
  },
  "채팅 입력": {
    "ko": "채팅 입력",
    "en": "Chat input",
    "zh-CN": "聊天输入",
    "ja": "チャット入力"
  },
  "터미널 입력": {
    "ko": "터미널 입력",
    "en": "Terminal input",
    "zh-CN": "终端输入",
    "ja": "ターミナル入力"
  },
  "메시지 작성 · 연결 대기": {
    "ko": "메시지 작성 · 연결 대기",
    "en": "Write a message · offline",
    "zh-CN": "输入消息 · 未连接",
    "ja": "メッセージを入力・未接続"
  },
  "입력 영역 · 연결 대기": {
    "ko": "입력 영역 · 연결 대기",
    "en": "Input area · offline",
    "zh-CN": "输入区域 · 未连接",
    "ja": "入力欄・未接続"
  },
  "전송": {
    "ko": "전송",
    "en": "Send",
    "zh-CN": "发送",
    "ja": "送信"
  },
  "게임 뷰어와 모니터": {
    "ko": "게임 뷰어와 모니터",
    "en": "Preview and monitors",
    "zh-CN": "预览与监视器",
    "ja": "プレビューとモニター"
  },
  "미리보기 초기화": {
    "ko": "미리보기 초기화",
    "en": "Reset preview",
    "zh-CN": "重置预览",
    "ja": "プレビューをリセット"
  },
  "미리보기 확대": {
    "ko": "미리보기 확대",
    "en": "Expand preview",
    "zh-CN": "展开预览",
    "ja": "プレビューを拡大"
  },
  "코드 실행 대기 중": {
    "ko": "코드 실행 대기 중",
    "en": "Waiting for code",
    "zh-CN": "等待代码运行",
    "ja": "コードの実行待ち"
  },
  "실행 결과가 이 공간에 표시됩니다.": {
    "ko": "실행 결과가 이 공간에 표시됩니다.",
    "en": "Your output will appear here.",
    "zh-CN": "运行结果将在此显示。",
    "ja": "実行結果がここに表示されます。"
  },
  "히트박스": {
    "ko": "히트박스",
    "en": "Hitboxes",
    "zh-CN": "碰撞框",
    "ja": "ヒットボックス"
  },
  "속도": {
    "ko": "속도",
    "en": "Speed",
    "zh-CN": "速度",
    "ja": "速度"
  },
  "미리보기 속도": {
    "ko": "미리보기 속도",
    "en": "Preview speed",
    "zh-CN": "预览速度",
    "ja": "プレビュー速度"
  },
  "미리보기 설정": {
    "ko": "미리보기 설정",
    "en": "Preview settings",
    "zh-CN": "预览设置",
    "ja": "プレビュー設定"
  },
  "스텝백": {
    "ko": "스텝백",
    "en": "Step back",
    "zh-CN": "后退一步",
    "ja": "1ステップ戻る"
  },
  "미리보기 재생": {
    "ko": "미리보기 재생",
    "en": "Play preview",
    "zh-CN": "播放预览",
    "ja": "プレビューを再生"
  },
  "미리보기 일시정지": {
    "ko": "미리보기 일시정지",
    "en": "Pause preview",
    "zh-CN": "暂停预览",
    "ja": "プレビューを一時停止"
  },
  "게임 타임라인": {
    "ko": "게임 타임라인",
    "en": "Timeline",
    "zh-CN": "时间轴",
    "ja": "タイムライン"
  },
  "체크포인트 슬롯": {
    "ko": "체크포인트 슬롯",
    "en": "Checkpoint slot",
    "zh-CN": "检查点槽位",
    "ja": "チェックポイントスロット"
  },
  "슬롯 1 · 비어 있음": {
    "ko": "슬롯 1 · 비어 있음",
    "en": "Slot 1 · empty",
    "zh-CN": "槽位 1 · 空",
    "ja": "スロット1・空"
  },
  "슬롯 2 · 비어 있음": {
    "ko": "슬롯 2 · 비어 있음",
    "en": "Slot 2 · empty",
    "zh-CN": "槽位 2 · 空",
    "ja": "スロット2・空"
  },
  "슬롯 3 · 비어 있음": {
    "ko": "슬롯 3 · 비어 있음",
    "en": "Slot 3 · empty",
    "zh-CN": "槽位 3 · 空",
    "ja": "スロット3・空"
  },
  "퀵 세이브": {
    "ko": "퀵 세이브",
    "en": "Quick save",
    "zh-CN": "快速保存",
    "ja": "クイックセーブ"
  },
  "롤백": {
    "ko": "롤백",
    "en": "Restore",
    "zh-CN": "恢复",
    "ja": "復元"
  },
  "저장할 실행 상태가 없습니다.": {
    "ko": "저장할 실행 상태가 없습니다.",
    "en": "No runtime state to save.",
    "zh-CN": "没有可保存的运行状态。",
    "ja": "保存する実行状態がありません。"
  },
  "복원할 체크포인트가 없습니다.": {
    "ko": "복원할 체크포인트가 없습니다.",
    "en": "No checkpoint to restore.",
    "zh-CN": "没有可恢复的检查点。",
    "ja": "復元するチェックポイントがありません。"
  },
  "상태 패널": {
    "ko": "상태 패널",
    "en": "State panel",
    "zh-CN": "状态面板",
    "ja": "状態パネル"
  },
  "선택된 엔티티 없음": {
    "ko": "선택된 엔티티 없음",
    "en": "No entity selected",
    "zh-CN": "未选择实体",
    "ja": "エンティティ未選択"
  },
  "수신된 상태 없음": {
    "ko": "수신된 상태 없음",
    "en": "No state received",
    "zh-CN": "尚未收到状态",
    "ja": "受信した状態はありません"
  },
  "씬이 준비되면 속성을 확인할 수 있습니다.": {
    "ko": "씬이 준비되면 속성을 확인할 수 있습니다.",
    "en": "Properties appear when a scene is ready.",
    "zh-CN": "场景就绪后可查看属性。",
    "ja": "シーンの準備ができると属性を確認できます。"
  },
  "JSON 메시지 대기 중": {
    "ko": "JSON 메시지 대기 중",
    "en": "Waiting for JSON messages",
    "zh-CN": "等待 JSON 消息",
    "ja": "JSON メッセージ待ち"
  },
  "대기": {
    "ko": "대기",
    "en": "Standby",
    "zh-CN": "待命",
    "ja": "待機"
  },
  "워크스페이스 설정 창": {
    "ko": "워크스페이스 설정 창",
    "en": "Workspace dialog",
    "zh-CN": "工作区对话框",
    "ja": "ワークスペースのダイアログ"
  },
  "닫기": {
    "ko": "닫기",
    "en": "Close",
    "zh-CN": "关闭",
    "ja": "閉じる"
  },
  "방 이름과 작업 모드를 정해 주세요.": {
    "ko": "방 이름과 작업 모드를 정해 주세요.",
    "en": "Choose a room name and workspace mode.",
    "zh-CN": "选择房间名称和工作模式。",
    "ja": "ルーム名と作業モードを選んでください。"
  },
  "방 이름": {
    "ko": "방 이름",
    "en": "Room name",
    "zh-CN": "房间名称",
    "ja": "ルーム名"
  },
  "작업 모드": {
    "ko": "작업 모드",
    "en": "Workspace mode",
    "zh-CN": "工作模式",
    "ja": "作業モード"
  },
  "방 모드": {
    "ko": "방 모드",
    "en": "Room mode",
    "zh-CN": "房间模式",
    "ja": "ルームモード"
  },
  "새 방 언어": {
    "ko": "새 방 언어",
    "en": "New room code language",
    "zh-CN": "新房间编程语言",
    "ja": "新規ルームのコード言語"
  },
  "빈 파일이 있는 방 UI를 엽니다. 실시간 연결과 코드 실행은 포함되지 않습니다.": {
    "ko": "빈 파일이 있는 방 UI를 엽니다. 실시간 연결과 코드 실행은 포함되지 않습니다.",
    "en": "Opens a local room with an empty file. No live connection or code execution.",
    "zh-CN": "打开带有空文件的本地房间 UI，不含实时连接或代码运行。",
    "ja": "空のファイルがあるローカルルームを開きます。リアルタイム接続やコード実行は含まれません。"
  },
  "워크스페이스 만들기": {
    "ko": "워크스페이스 만들기",
    "en": "Create workspace",
    "zh-CN": "创建工作区",
    "ja": "ワークスペースを作成"
  },
  "빈 파일 추가": {
    "ko": "빈 파일 추가",
    "en": "Add empty file",
    "zh-CN": "添加空文件",
    "ja": "空のファイルを追加"
  },
  "코드가 없는 새 파일을 만듭니다.": {
    "ko": "코드가 없는 새 파일을 만듭니다.",
    "en": "Create a new file with no code.",
    "zh-CN": "创建不含代码的新文件。",
    "ja": "コードのない新しいファイルを作成します。"
  },
  "파일 이름": {
    "ko": "파일 이름",
    "en": "File name",
    "zh-CN": "文件名",
    "ja": "ファイル名"
  },
  "새 파일 이름": {
    "ko": "새 파일 이름",
    "en": "New file name",
    "zh-CN": "新文件名",
    "ja": "新しいファイル名"
  },
  "파일 만들기": {
    "ko": "파일 만들기",
    "en": "Create file",
    "zh-CN": "创建文件",
    "ja": "ファイルを作成"
  },
  "저장소를 연결할 공간입니다.": {
    "ko": "저장소를 연결할 공간입니다.",
    "en": "A place to connect your repository.",
    "zh-CN": "在此连接您的仓库。",
    "ja": "リポジトリを接続するための画面です。"
  },
  "저장소 연결 대기": {
    "ko": "저장소 연결 대기",
    "en": "Repository connection pending",
    "zh-CN": "仓库连接待建立",
    "ja": "リポジトリ接続待ち"
  },
  "UI 전용 · 인증 및 동기화 미연결": {
    "ko": "UI 전용 · 인증 및 동기화 미연결",
    "en": "UI only · authentication and sync offline",
    "zh-CN": "仅 UI · 身份验证及同步未连接",
    "ja": "UI のみ・認証と同期は未接続"
  },
  "multi cheat 소스 저장소 열기": {
    "ko": "multi cheat 소스 저장소 열기",
    "en": "Open multi cheat source repository",
    "zh-CN": "打开 multi cheat 源代码仓库",
    "ja": "multi cheat のソースを開く"
  },
  "화면 설정": {
    "ko": "화면 설정",
    "en": "Display settings",
    "zh-CN": "显示设置",
    "ja": "表示設定"
  },
  "작업 화면의 표시 옵션을 조절하세요.": {
    "ko": "작업 화면의 표시 옵션을 조절하세요.",
    "en": "Adjust your workspace display options.",
    "zh-CN": "调整工作区显示选项。",
    "ja": "ワークスペースの表示オプションを調整できます。"
  },
  "히트박스 표시": {
    "ko": "히트박스 표시",
    "en": "Show hitboxes",
    "zh-CN": "显示碰撞框",
    "ja": "ヒットボックスを表示"
  },
  "워크스페이스 둘러보기": {
    "ko": "워크스페이스 둘러보기",
    "en": "Explore your workspace",
    "zh-CN": "探索工作区",
    "ja": "ワークスペースを見る"
  },
  "이 버전은 인터페이스와 화면 전환을 확인하는 UI 프로토타입입니다.": {
    "ko": "이 버전은 인터페이스와 화면 전환을 확인하는 UI 프로토타입입니다.",
    "en": "This is a UI prototype for exploring screens and interactions.",
    "zh-CN": "此版本是用于体验界面与交互的 UI 原型。",
    "ja": "画面と操作を確認するための UI プロトタイプです。"
  },
  "File 메뉴에서 빈 파일을 추가하고 에디터에 입력할 수 있습니다.": {
    "ko": "File 메뉴에서 빈 파일을 추가하고 에디터에 입력할 수 있습니다.",
    "en": "Use the File menu to add an empty file and type in the editor.",
    "zh-CN": "通过文件菜单添加空文件并在编辑器中输入。",
    "ja": "ファイルメニューから空のファイルを追加し、入力できます。"
  },
  "하단 탭과 인스펙터 탭을 눌러 패널을 전환하세요.": {
    "ko": "하단 탭과 인스펙터 탭을 눌러 패널을 전환하세요.",
    "en": "Switch panels using the bottom and inspector tabs.",
    "zh-CN": "点击底部及检查器选项卡切换面板。",
    "ja": "下部タブとインスペクターのタブでパネルを切り替えます。"
  },
  "실행, 채팅, 에셋 업로드는 연결 대기 안내만 표시합니다.": {
    "ko": "실행, 채팅, 에셋 업로드는 연결 대기 안내만 표시합니다.",
    "en": "Run, chat and asset upload show an offline notice only.",
    "zh-CN": "运行、聊天和资源上传仅显示等待连接提示。",
    "ja": "実行、チャット、アセットのアップロードは接続待ちの案内を表示します。"
  },
  "상단 시작 화면 버튼으로 런처에 돌아갈 수 있습니다.": {
    "ko": "상단 시작 화면 버튼으로 런처에 돌아갈 수 있습니다.",
    "en": "Use Start screen in the top bar to return to the launcher.",
    "zh-CN": "点击顶部开始界面按钮返回启动器。",
    "ja": "上部のスタート画面ボタンでランチャーに戻れます。"
  },
  "게임 미리보기": {
    "ko": "게임 미리보기",
    "en": "Scene preview",
    "zh-CN": "场景预览",
    "ja": "シーンプレビュー"
  },
  "현재 로드된 씬이 없습니다.": {
    "ko": "현재 로드된 씬이 없습니다.",
    "en": "No scene is loaded.",
    "zh-CN": "当前未加载场景。",
    "ja": "読み込まれたシーンはありません。"
  },
  "알림 닫기": {
    "ko": "알림 닫기",
    "en": "Dismiss notice",
    "zh-CN": "关闭提示",
    "ja": "通知を閉じる"
  },
  "영문, 숫자, 하이픈으로 된 방 코드를 입력하세요.": {
    "ko": "영문, 숫자, 하이픈으로 된 방 코드를 입력하세요.",
    "en": "Enter a room code using letters, numbers and hyphens.",
    "zh-CN": "请输入由英文字母、数字和连字符组成的房间代码。",
    "ja": "英数字とハイフンでルームコードを入力してください。"
  },
  "코드로 연 워크스페이스": {
    "ko": "코드로 연 워크스페이스",
    "en": "Workspace opened by code",
    "zh-CN": "通过代码打开的工作区",
    "ja": "コードで開いたワークスペース"
  },
  "방 UI를 열었습니다. 서버 연결은 구성되어 있지 않습니다.": {
    "ko": "방 UI를 열었습니다. 서버 연결은 구성되어 있지 않습니다.",
    "en": "Room UI opened. No server connection is configured.",
    "zh-CN": "房间 UI 已打开，尚未配置服务器连接。",
    "ja": "ルーム UI を開きました。サーバー接続は未設定です。"
  },
  "코드 실행 대기 중 · 이 버전은 UI 전용이며 실행 엔진이 연결되어 있지 않습니다.": {
    "ko": "코드 실행 대기 중 · 이 버전은 UI 전용이며 실행 엔진이 연결되어 있지 않습니다.",
    "en": "Waiting for code · this UI prototype has no execution engine.",
    "zh-CN": "等待代码运行 · 此 UI 原型未连接执行引擎。",
    "ja": "コード実行待ち・この UI プロトタイプには実行エンジンがありません。"
  },
  "중복되지 않는 .py / .java / .js / .json / .txt 파일 이름을 입력하세요.": {
    "ko": "중복되지 않는 .py / .java / .js / .json / .txt 파일 이름을 입력하세요.",
    "en": "Enter a unique .py / .java / .js / .json / .txt file name.",
    "zh-CN": "请输入不重复的 .py / .java / .js / .json / .txt 文件名。",
    "ja": "重複しない .py / .java / .js / .json / .txt ファイル名を入力してください。"
  },
  "파일 선택을 확인했습니다. UI 전용 버전에서는 에셋을 업로드하거나 저장하지 않습니다.": {
    "ko": "파일 선택을 확인했습니다. UI 전용 버전에서는 에셋을 업로드하거나 저장하지 않습니다.",
    "en": "File selected. This UI version does not upload or save assets.",
    "zh-CN": "已选择文件。此 UI 版本不会上传或保存资源。",
    "ja": "ファイルを選択しました。UI 版ではアップロードや保存は行いません。"
  },
  "NULLBIT STUDIO 로고 애니메이션": {
    "ko": "NULLBIT STUDIO 로고 애니메이션",
    "en": "NULLBIT STUDIO intro animation",
    "zh-CN": "NULLBIT STUDIO 标志动画",
    "ja": "NULLBIT STUDIO ロゴアニメーション"
  },
  "multi cheat 로고 애니메이션 다시 보기": {
    "ko": "multi cheat 로고 애니메이션 다시 보기",
    "en": "Replay multi cheat logo animation",
    "zh-CN": "重播 multi cheat 标志动画",
    "ja": "multi cheat ロゴアニメーションを再生"
  },
  "Untitled workspace": {
    "ko": "Untitled workspace",
    "en": "Untitled workspace",
    "zh-CN": "未命名工作区",
    "ja": "無題のワークスペース"
  },
  "아이디어의 문을 열고,": {
    "ko": "아이디어의 문을 열고,",
    "en": "Open a new dimension.",
    "zh-CN": "打开创意之门，",
    "ja": "アイデアの扉を開く。"
  },
  "당신의 세계를 설계하세요.": {
    "ko": "당신의 세계를 설계하세요.",
    "en": "Make room for your next idea.",
    "zh-CN": "构建属于你的世界。",
    "ja": "次の世界を描こう。"
  },
  "한 점의 아이디어가 무한한 작업 공간으로.": {
    "ko": "한 점의 아이디어가 무한한 작업 공간으로.",
    "en": "One spark. Infinite room to create.",
    "zh-CN": "一点灵感，无限创作空间。",
    "ja": "小さなひらめきから、無限の作業空間へ。"
  },
  "코드와 프리뷰를 위한 새로운 시작.": {
    "ko": "코드와 프리뷰를 위한 새로운 시작.",
    "en": "A fresh start for code and preview.",
    "zh-CN": "代码与预览的全新起点。",
    "ja": "コードとプレビューの、新しい出発点。"
  },
  "로고를 눌러 작업 공간 열기": {
    "ko": "로고를 눌러 작업 공간 열기",
    "en": "Press the logo to enter your workspace",
    "zh-CN": "点击标志进入工作区",
    "ja": "ロゴを押してワークスペースへ"
  },
  "로고 주변을 움직여 보세요": {
    "ko": "로고 주변을 움직여 보세요",
    "en": "Move around the logo to explore",
    "zh-CN": "移动指针，探索标志周围",
    "ja": "ロゴの周りでポインターを動かそう"
  },
  "모션 끄기": {
    "ko": "모션 끄기",
    "en": "Pause motion",
    "zh-CN": "暂停动效",
    "ja": "動きを停止"
  },
  "모션 켜기": {
    "ko": "모션 켜기",
    "en": "Enable motion",
    "zh-CN": "启用动效",
    "ja": "動きを有効にする"
  },
  "화면 언어": {
    "ko": "화면 언어",
    "en": "Display language",
    "zh-CN": "界面语言",
    "ja": "表示言語"
  },
  "분위기 선택": {
    "ko": "분위기 선택",
    "en": "Accent theme",
    "zh-CN": "主题配色",
    "ja": "アクセントテーマ"
  },
  "오로라": {
    "ko": "오로라",
    "en": "Aurora",
    "zh-CN": "极光",
    "ja": "オーロラ"
  },
  "네뷸라": {
    "ko": "네뷸라",
    "en": "Nebula",
    "zh-CN": "星云",
    "ja": "ネビュラ"
  },
  "앰버": {
    "ko": "앰버",
    "en": "Amber",
    "zh-CN": "琥珀",
    "ja": "アンバー"
  },
  "빈 캔버스, 무한한 가능성": {
    "ko": "빈 캔버스, 무한한 가능성",
    "en": "A blank canvas. Infinite possibilities.",
    "zh-CN": "空白画布，无限可能。",
    "ja": "空白のキャンバス。無限の可能性。"
  },
  "작업 공간으로 입장": {
    "ko": "작업 공간으로 입장",
    "en": "Enter workspace",
    "zh-CN": "进入工作区",
    "ja": "ワークスペースへ"
  },
  "코드 패널": {
    "ko": "코드 패널",
    "en": "Code panel",
    "zh-CN": "代码面板",
    "ja": "コードパネル"
  },
  "프리뷰 패널": {
    "ko": "프리뷰 패널",
    "en": "Preview panel",
    "zh-CN": "预览面板",
    "ja": "プレビューパネル"
  },
  "연결 대기": {
    "ko": "연결 대기",
    "en": "Ready to connect",
    "zh-CN": "等待连接",
    "ja": "接続待ち"
  },
  "탐색 준비 완료": {
    "ko": "탐색 준비 완료",
    "en": "Ready to explore",
    "zh-CN": "准备探索",
    "ja": "探索の準備完了"
  },
  "File": {
    "ko": "파일",
    "en": "File",
    "zh-CN": "文件",
    "ja": "ファイル"
  },
  "View": {
    "ko": "보기",
    "en": "View",
    "zh-CN": "视图",
    "ja": "表示"
  },
  "Help": {
    "ko": "도움말",
    "en": "Help",
    "zh-CN": "帮助",
    "ja": "ヘルプ"
  },
  "Language": {
    "ko": "코드 언어",
    "en": "Language",
    "zh-CN": "编程语言",
    "ja": "コード言語"
  },
  "TERMINAL": {
    "ko": "터미널",
    "en": "TERMINAL",
    "zh-CN": "终端",
    "ja": "ターミナル"
  },
  "LOGS": {
    "ko": "로그",
    "en": "LOGS",
    "zh-CN": "日志",
    "ja": "ログ"
  },
  "CHAT": {
    "ko": "채팅",
    "en": "CHAT",
    "zh-CN": "聊天",
    "ja": "チャット"
  },
  "INSPECTOR": {
    "ko": "인스펙터",
    "en": "INSPECTOR",
    "zh-CN": "检查器",
    "ja": "インスペクター"
  },
  "JSON STATE": {
    "ko": "JSON 상태",
    "en": "JSON STATE",
    "zh-CN": "JSON 状态",
    "ja": "JSON 状態"
  },
  "EXPLORER": {
    "ko": "탐색기",
    "en": "EXPLORER",
    "zh-CN": "文件浏览器",
    "ja": "エクスプローラー"
  },
  "ASSETS": {
    "ko": "에셋",
    "en": "ASSETS",
    "zh-CN": "资源",
    "ja": "アセット"
  },
  "REAL-TIME GAME VIEW": {
    "ko": "실시간 게임 뷰어",
    "en": "REAL-TIME GAME VIEW",
    "zh-CN": "实时游戏视图",
    "ja": "リアルタイムゲームビュー"
  },
  "STANDBY": {
    "ko": "대기",
    "en": "STANDBY",
    "zh-CN": "待命",
    "ja": "待機"
  },
  "NO SCENE LOADED": {
    "ko": "로드된 씬 없음",
    "en": "NO SCENE LOADED",
    "zh-CN": "未加载场景",
    "ja": "シーン未読込"
  },
  "CHECKPOINT": {
    "ko": "체크포인트",
    "en": "CHECKPOINT",
    "zh-CN": "检查点",
    "ja": "チェックポイント"
  },
  "NO DATA": {
    "ko": "데이터 없음",
    "en": "NO DATA",
    "zh-CN": "暂无数据",
    "ja": "データなし"
  },
  "GAME LOOP": {
    "ko": "게임 루프",
    "en": "GAME LOOP",
    "zh-CN": "游戏循环",
    "ja": "ゲームループ"
  },
  "ENGINE NOT CONNECTED": {
    "ko": "실행 엔진 미연결",
    "en": "ENGINE NOT CONNECTED",
    "zh-CN": "执行引擎未连接",
    "ja": "実行エンジン未接続"
  },
  "runtime": {
    "ko": "런타임",
    "en": "runtime",
    "zh-CN": "运行环境",
    "ja": "実行環境"
  },
  "tick rate": {
    "ko": "틱 속도",
    "en": "tick rate",
    "zh-CN": "更新频率",
    "ja": "更新頻度"
  },
  "frame time": {
    "ko": "프레임 시간",
    "en": "frame time",
    "zh-CN": "帧耗时",
    "ja": "フレーム時間"
  },
  "elapsed": {
    "ko": "경과 시간",
    "en": "elapsed",
    "zh-CN": "已用时间",
    "ja": "経過時間"
  },
  "memory": {
    "ko": "메모리",
    "en": "memory",
    "zh-CN": "内存",
    "ja": "メモリー"
  },
  "entities": {
    "ko": "엔티티",
    "en": "entities",
    "zh-CN": "实体",
    "ja": "エンティティ"
  },
  "Editing": {
    "ko": "편집 중",
    "en": "Editing",
    "zh-CN": "编辑中",
    "ja": "編集中"
  },
  "Read only": {
    "ko": "읽기 전용",
    "en": "Read only",
    "zh-CN": "只读",
    "ja": "読み取り専用"
  },
  "UI ONLY": {
    "ko": "UI 전용",
    "en": "UI ONLY",
    "zh-CN": "仅 UI",
    "ja": "UI のみ"
  },
  "UI preview": {
    "ko": "UI 미리보기",
    "en": "UI preview",
    "zh-CN": "UI 预览",
    "ja": "UI プレビュー"
  },
  "Collaborative workspace": {
    "ko": "협업 워크스페이스",
    "en": "Collaborative workspace",
    "zh-CN": "协作工作区",
    "ja": "共同ワークスペース"
  },
  "Your workspace. Your next idea.": {
    "ko": "당신의 공간, 다음 아이디어.",
    "en": "Your workspace. Your next idea.",
    "zh-CN": "你的空间，下一个创意。",
    "ja": "あなたの空間、次のアイデア。"
  },
  "NEW WORKSPACE": {
    "ko": "새 워크스페이스",
    "en": "NEW WORKSPACE",
    "zh-CN": "新工作区",
    "ja": "新規ワークスペース"
  },
  "PROJECT FILE": {
    "ko": "프로젝트 파일",
    "en": "PROJECT FILE",
    "zh-CN": "项目文件",
    "ja": "プロジェクトファイル"
  },
  "SOURCE CONTROL": {
    "ko": "소스 관리",
    "en": "SOURCE CONTROL",
    "zh-CN": "源代码管理",
    "ja": "ソース管理"
  },
  "WORKSPACE SETTINGS": {
    "ko": "워크스페이스 설정",
    "en": "WORKSPACE SETTINGS",
    "zh-CN": "工作区设置",
    "ja": "ワークスペース設定"
  },
  "GETTING STARTED": {
    "ko": "시작하기",
    "en": "GETTING STARTED",
    "zh-CN": "开始使用",
    "ja": "はじめに"
  },
  "VIEWPORT": {
    "ko": "뷰포트",
    "en": "VIEWPORT",
    "zh-CN": "视口",
    "ja": "ビューポート"
  },
  "2D VIEWPORT": {
    "ko": "2D 뷰포트",
    "en": "2D VIEWPORT",
    "zh-CN": "2D 视口",
    "ja": "2D ビューポート"
  },
  "EMPTY": {
    "ko": "비어 있음",
    "en": "EMPTY",
    "zh-CN": "空",
    "ja": "空"
  },
  "workspace": {
    "ko": "워크스페이스",
    "en": "workspace",
    "zh-CN": "工作区",
    "ja": "ワークスペース"
  },
  "WORKSPACE UI": {
    "ko": "워크스페이스 UI",
    "en": "WORKSPACE UI",
    "zh-CN": "工作区 UI",
    "ja": "ワークスペース UI"
  },
  "MC-로 시작하는 방 코드를 확인하세요.": {"ko":"MC-로 시작하는 방 코드를 확인하세요.","en":"Check the room code starting with MC-.","zh-CN":"请检查以 MC- 开头的房间代码。","ja":"MC- で始まるルームコードを確認してください。"},
  "방을 찾을 수 없습니다. 만든 사람에게 방 코드를 다시 확인하세요.": {"ko":"방을 찾을 수 없습니다. 만든 사람에게 방 코드를 다시 확인하세요.","en":"Room not found. Check the code with the host.","zh-CN":"找不到房间，请向创建者确认代码。","ja":"ルームが見つかりません。作成者にコードを確認してください。"},
  "서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.": {"ko":"서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.","en":"Could not reach the server. Try again shortly.","zh-CN":"无法连接服务器，请稍后重试。","ja":"接続できません。しばらくしてから再試行してください。"},
  "방 저장 한도에 도달했습니다. 코드를 복사해 보관하세요.": {"ko":"방 저장 한도에 도달했습니다. 코드를 복사해 보관하세요.","en":"Room storage is full. Copy your code to keep it.","zh-CN":"房间存储已满，请复制代码保存。","ja":"容量が上限に達しました。コードをコピーして保存してください。"},
  "저장 중": {"ko":"저장 중","en":"Saving","zh-CN":"保存中","ja":"保存中"},
  "동기화됨": {"ko":"동기화됨","en":"Synced","zh-CN":"已同步","ja":"同期済み"},
  "연결 재시도 중": {"ko":"연결 재시도 중","en":"Reconnecting","zh-CN":"正在重新连接","ja":"再接続中"},
  "연결 중": {"ko":"연결 중","en":"Connecting","zh-CN":"连接中","ja":"接続中"},
  "저장이 끝난 뒤 이동하세요.": {"ko":"저장이 끝난 뒤 이동하세요.","en":"Wait for edits to sync before leaving.","zh-CN":"请等到保存完成后再离开。","ja":"保存完了後に移動してください。"},
  "공동 편집": {"ko":"공동 편집","en":"Shared editing","zh-CN":"共同编辑","ja":"共同編集"},
  "공유받은 방 코드를 입력하세요.": {"ko":"공유받은 방 코드를 입력하세요.","en":"Enter the code from the host.","zh-CN":"输入创建者分享的房间代码。","ja":"共有されたルームコードを入力してください。"},
  "협업 방에서는 코드를 함께 편집합니다. 개인 방은 이 브라우저에서 열립니다.": {"ko":"협업 방에서는 코드를 함께 편집합니다. 개인 방은 이 브라우저에서 열립니다.","en":"Edit together in a shared room. Personal rooms open in this browser.","zh-CN":"协作房间支持共同编辑。个人房间在此浏览器中打开。","ja":"共同ルームではコードを一緒に編集できます。個人ルームはこのブラウザー内で開きます。"},
  "방 코드를 공유하고 같은 파일을 열어 함께 편집하세요.": {"ko":"방 코드를 공유하고 같은 파일을 열어 함께 편집하세요.","en":"Share the room code and open the same file to edit together.","zh-CN":"分享房间代码，打开同一文件一起编辑。","ja":"ルームコードを共有し、同じファイルを開いて共同編集できます。"},
  "코드 실행 대기 중 · 실행 엔진이 연결되어 있지 않습니다.": {"ko":"코드 실행 대기 중 · 실행 엔진이 연결되어 있지 않습니다.","en":"Code execution is waiting for a runtime.","zh-CN":"代码执行引擎尚未连接。","ja":"実行エンジンは未接続です。"}
};
Object.assign(messages,{"새 파일 만들기":{"ko":"새 파일 만들기","en":"Create a file","zh-CN":"创建文件","ja":"ファイルを作成"},"파일 종류와 기본 틀을 선택하세요. 기존 파일은 변경하지 않습니다.":{"ko":"파일 종류와 기본 틀을 선택하세요. 기존 파일은 변경하지 않습니다.","en":"Choose a file type and starter structure. Existing files stay unchanged.","zh-CN":"选择文件类型和初始结构。不会更改现有文件。","ja":"ファイルの種類とひな形を選択します。既存ファイルは変更されません。"},"파일 종류":{"ko":"파일 종류","en":"File type","zh-CN":"文件类型","ja":"ファイルの種類"},"기본 틀 포함":{"ko":"기본 틀 포함","en":"Include starter structure","zh-CN":"包含初始结构","ja":"ひな形を含める"},"Java는 파일명과 같은 클래스 및 main 메서드를 만듭니다.":{"ko":"Java는 파일명과 같은 클래스 및 main 메서드를 만듭니다.","en":"Java creates a matching class name and a main method.","zh-CN":"Java 会创建与文件同名的类和 main 方法。","ja":"Java はファイル名と同じクラスと main メソッドを作成します。"},"Java 파일명은 유효한 클래스 이름이어야 하며 중복될 수 없습니다.":{"ko":"Java 파일명은 유효한 클래스 이름이어야 하며 중복될 수 없습니다.","en":"Use a unique Java filename with a valid class name.","zh-CN":"Java 文件名必须是有效且唯一的类名。","ja":"Java ファイル名には重複しない有効なクラス名を使ってください。"}});
Object.assign(messages,{'언어별 기본 틀':{ko:'언어별 기본 틀',en:'Language starter structures','zh-CN':'各语言初始结构',ja:'言語別のひな形'}});
Object.assign(messages,{"현재 파일 삭제":{"ko":"현재 파일 삭제","en":"Delete current file","zh-CN":"删除当前文件","ja":"現在のファイルを削除"},"파일 삭제 취소":{"ko":"파일 삭제 취소","en":"Undo file deletion","zh-CN":"撤销删除文件","ja":"ファイル削除を元に戻す"},"파일 삭제":{"ko":"파일 삭제","en":"Delete file","zh-CN":"删除文件","ja":"ファイルを削除"},"취소":{"ko":"취소","en":"Cancel","zh-CN":"取消","ja":"キャンセル"},"삭제":{"ko":"삭제","en":"Delete","zh-CN":"删除","ja":"削除"},"공유 방에서는 다른 참가자에게도 삭제가 반영됩니다. 삭제 취소로 복원할 수 있습니다.":{"ko":"공유 방에서는 다른 참가자에게도 삭제가 반영됩니다. 삭제 취소로 복원할 수 있습니다.","en":"Deletion syncs to other participants. You can undo it.","zh-CN":"删除会同步给其他参与者。可撤销恢复。","ja":"削除は他の参加者にも同期されます。元に戻すことができます。"},"파일을 삭제했습니다. 삭제 취소로 복원할 수 있습니다.":{"ko":"파일을 삭제했습니다. 삭제 취소로 복원할 수 있습니다.","en":"File deleted. Use Undo to restore it.","zh-CN":"文件已删除。可撤销恢复。","ja":"ファイルを削除しました。元に戻すことができます。"},"같은 이름의 파일이 이미 있습니다. 기존 파일을 덮어쓰지 않습니다.":{"ko":"같은 이름의 파일이 이미 있습니다. 기존 파일을 덮어쓰지 않습니다.","en":"A file with this name already exists. It will not be overwritten.","zh-CN":"已存在同名文件，不会覆盖。","ja":"同名のファイルがあります。上書きしません。"},"파일 없음":{"ko":"파일 없음","en":"No file","zh-CN":"无文件","ja":"ファイルなし"},"미리보기 새로고침":{"ko":"미리보기 새로고침","en":"Refresh preview","zh-CN":"刷新预览","ja":"プレビューを更新"},"미리보기 지우기":{"ko":"미리보기 지우기","en":"Clear preview","zh-CN":"清空预览","ja":"プレビューを消去"},"폴더/파일명으로 패키지 경로를 만들 수 있습니다.":{"ko":"폴더/파일명으로 패키지 경로를 만들 수 있습니다.","en":"Use folder/filename to create package paths.","zh-CN":"使用 文件夹/文件名 创建包路径。","ja":"フォルダー/ファイル名でパッケージのパスを作成できます。"}});
export function translate(text:string,locale:Locale){const key=text.trim();const value=messages[key]?.[locale];if(value)return text.replace(key,value);if(key.startsWith('복사할 방 코드:'))return ({ko:'복사할 방 코드:',en:'Room code to copy:',ja:'コピーするルームコード:', 'zh-CN':'要复制的房间代码:'}[locale])+key.slice('복사할 방 코드:'.length);return text;}
