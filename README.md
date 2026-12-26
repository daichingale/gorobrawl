# GOROBRAWL 0.15.0

- 本番: https://gorobrawl.trombonedaidai.workers.dev/
- 身内語録: https://miuchi-goroku.versionthree.chatgpt.site/
- GitHub main の変更を Cloudflare Workers Builds が自動デプロイ。Workers Free ($0) + SQLite Durable Objects。

## 遊び方
オンラインルームを作成し、招待URLまたは12桁のコードで参加。
対戦者はリングのP1/P2に入る。観戦者は観戦エリアの床をタップ（PCは床にフォーカスして矢印キー）でアバターを動かせる。アバターと対戦ファイターは独立。プレイヤーネーム（任意・16文字）は端末内に保存され、入室後も変更可能。名前は同じルーム内に表示される。最大20人（CPUを含む）、対戦中は観戦画面へ移行。観戦床をタップするとリングからも直接移動できる。招待QRはブラウザ内で生成。部屋主はステージ、1〜5ストック、1/2/3/5分、CPUの追加・削除を管理。部屋主が離れると残りの参加者に権限移譲。勝利数・連勝はルーム接続中のみ（再入室には引き継がない）。観戦コメントは1秒に1件・80文字まで、ログは各端末12件。身内語録の定型文は好きな言葉を手動登録（最大20件・端末保存）。辞典の非公開データは自動取得しない。

## 開発
Node.js 22以上。npm install、npm run build、npm test、npm run test:runtime。
ローカル: npm run dev。単体 game.html はオフラインでも利用できる。
Cloudflareに手動公開する場合は、無料プランを確認し、公式の wrangler login の後 npm run deploy。
Cloudflare側で workers.dev の本番URLを有効にする。カード登録・有料プラン移行はしない。
GitHub Pages は不要（Worker が静的HTMLとWebSocketの両方を配信する）。

## 無料枠の保護
WebSocket Hibernation API、試合中のみ60Hzタイマー、30Hzスナップショット。ロビー移動は入力時のみ伝送。部屋40件/UTC日、試合開始30件/UTC日、12時間で期限切れ。観戦者は対戦入力できない。アプリ上限を課金額の保証とみなさない。一般公開の試作で、接続認証・過負荷対策は今後強化する。

## 検証
回帰60件・全10体600試合、クラウド模擬22項目、ローカルworkerdでの実通信（ロビーアバター、位置更新、着席、対戦・観戦、退出）に合格。
実機スマホ別回線での遅延、カメラによるQR読み取り、切断からの再接続、ロールバックは今後の課題。
