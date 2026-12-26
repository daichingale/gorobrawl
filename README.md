# GOROBRAWL 0.13.0 クラウド公開準備版

## 現状
身内語録（https://miuchi-goroku.versionthree.chatgpt.site/）への戻るリンクを追加。
身内語録に暫定のCPU対戦・練習版を公開。クラウド版の実際の公開は未実施。
このパッケージは新規の無料 Cloudflare Workers + SQLite Durable Objects と GitHub Pages 専用。
GitHub Pages 単体ではオンライン通信できない。Cloudflare の Worker だけでも静的アセットを同じURLで提供できる。

## 初回 Cloudflare 構築 (無料プランのみ)
Node.js 22以上、Cloudflareアカウント（Workers Free）を使う。
1. ZIPを解凍しターミナルで npm install
2. npm test および npm run test:runtime でテスト
3. npx wrangler login で公式の認証画面を使用。チャットやソースにはトークンを書かない。
4. Cloudflareのダッシュボードで Workers Free であることを確認。カード登録・有料への変更はしない。
5. npm run deploy
6. 表示された workers.dev のURLを開く。/health が {"service":"GOROBRAWL",...} を返すことを確認。
   URLのオンラインボタンから2端末で対戦、3端末目で観戦を確認。
   Workerの静的ページと通信は同一オリジンなので、この時点でPCの常時稼働は不要。
   独自ドメインの購入も不要。

## GitHub Pages（追加の無料フロントエンド）
1. GitHub上の専用公開リポジトリ gorobrawl を作成し、このフォルダの内容を main に登録。
2. Repository Settings > Actions > Variables に ROOM_ENDPOINT として実際の wss://<WorkerのURLホスト>/room を設定。
3. Settings > Pages の Source を GitHub Actions に設定。
4. Actions > Deploy GOROBRAWL Pages > Run workflow。ワークフローは設定がなければ失敗して、通信不能なページを公開しない。
5. 公開先の Pages URLを確認し、Cloudflareの wrangler.jsonc の PAGES_ORIGIN が公開ページのオリジン（例：https://daichingale.github.io）と同じであることを確認。
6. Pages公開URLで2人と観戦者の動作を確認。身内語録の既存リンクをPages公開URLに差し替える。

## 無料利用枠の保護
SQLite Durable Objectsを使用。待機中はWebSocket Hibernation API、試合中だけタイマー稼働。
最大20人/部屋、部屋40件/UTC日、試合開始30件/UTC日、部屋作成後12時間の有効期限。
サーバー側60Hzシミュレーション、約30Hz状態配信。観戦者からの対戦入力は受け付けない。
無料プランの制限はサービス側が強制する。アプリ内上限を課金額の保証とはみなさない。
認証なしの公開用試作なので、利用者が増える場合はレート制限・接続認証を強化する。
リアル端末・異なる通信回線での遅延、QRコード・ロールバック・強制切断からの再接続は別途開発・検証が必要。

## ファイル
- game.html: 単体オフラインゲーム。身内語録へ戻るリンク付き。開発中のLAN利用は lan/ の Node サーバーを利用。
- src/engine.mjs: game.html のゲームエンジンを build で抽出
- src/worker.mjs: Cloudflare ルームサーバー・利用枠上限
- wrangler.jsonc: 無料対応（SQLite DO、静的アセット）
- .github/workflows/pages.yml: Pages用公開設定
- tests/cloud.test.mjs: Durable Object APIのローカル模擬テスト
- tests/runtime.cjs: Miniflare/workerd実行環境によるWebSocket試験
- lan/: 従来のローカルLAN版

回帰57件・全10体600試合、クラウド模擬12項目、ローカルworkerdでの実通信検証を完了。
