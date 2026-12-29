# 澪の共和国 ｜ Port Mira

「父も私も、ここで船を造ったんです」

港の造船所が閉まる日、新首相のあなたに最初の決断が託される。フェリーの造船を続けるか、海外の企業に貸すか、海辺を公園にするか。2か月後、溶接工のミナともう一度出会ったとき、選択の結果が見えてくる。

## 体験版の遊び方

- 4月から9月まで、毎月一つの政策を選びます。国庫・支持率・防災をすべて正の値に保ち、独立記念日を迎えてください。
- 支援が必要なら「備蓄庫」を開きます。緊急交付金と移動電源車をそれぞれ1回使えます。
- 「国の記録」で決定を振り返り、「街を眺める」で港の様子を確認できます。
- 進行状況は同じサイトを開いたブラウザに保存します。アカウント登録、外部API、サーバー側のデータベースは不要です。

## 手元で試す

Node.js 24 と npm を使用します。リポジトリのルートで次を実行します。

```sh
npm ci
npm test
npm run dev
```

ターミナルに表示されたローカルURLを開きます。静的ファイルは `public/` にあり、変換処理はありません。Node.js がない場合も `public/index.html` を直接開いて試せます。保存の挙動はHTTP配信時に確認してください。

## ファイル構成

| ファイル | 役割 |
| --- | --- |
| `public/index.html`、`public/style.css` | PC・スマートフォンの画面と演出 |
| `public/game.js` | 各月の議題、条件分岐、結末、保存データの復元 |
| `public/ui.js` | 入力、画面更新、保存 |
| `public/bay.webp`、`public/0.webp` ～ `2.webp` | 港町の背景、4月の政策で選んだ施設 |
| `tests/game.test.mjs` | 分岐、備蓄、保存復元、公開ファイルの検査 |
| `wrangler.jsonc` | Cloudflare Workers Static Assets の配信設定 |

## Cloudflare Workers

[Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) でアプリケーションを作成し、GitHub のこのリポジトリを選択します。

| 項目 | 値 |
| --- | --- |
| Worker 名 | `port-mira` |
| 本番ブランチ | `main` |
| ルート | リポジトリ直下（既定のまま） |
| ビルドコマンド | `npm run build` |
| デプロイコマンド | `npx wrangler deploy` |

ビルドではテストを実行します。配信対象は `wrangler.jsonc` で指定した `public/` です。初回連携後は Workers Builds が本番ブランチへの更新を検知します。GitHub Actions は検査専用で、デプロイ用の認証情報を使いません。

配信前の確認には `npx wrangler deploy --dry-run` を使います。公開先では、初期画面、港の差し替え、再読み込み後の復元を確認してください。

[Cloudflare 公式ガイド](https://developers.cloudflare.com/workers/ci-cd/builds/)
