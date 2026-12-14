# Personal AI Harness

[English](README.en.md) | 日本語

Claude Code、Codex、Pi で共有する個人用の指示と Agent Skills。

## 管理するもの

- `AGENTS.md`: グローバル指示の単一の source of truth。
- `skills/`: Agent Skills の `SKILL.md` 形式に沿った共有 Skill の正本。必要な Codex policy metadata もここに置く。
- `skill-variants/explicit/`: 明示呼び出し限定 Skill に `disable-model-invocation: true` を加えた Claude Code / Pi 向け variant。`SKILL.md` と正本の一致はテストで検証する。
- `extensions/`: バージョン管理された Pi extension。Pi が自動読込する。
- `bootstrap`: 新しいマシン向けの安全で再現可能なセットアップ。

bootstrap が接続するもの:

```text
~/.claude/CLAUDE.md   -> <repo>/AGENTS.md
~/.codex/AGENTS.md    -> <repo>/AGENTS.md
~/.pi/agent/AGENTS.md -> <repo>/AGENTS.md

# 通常の共有 Skill
~/.claude/skills/<name> -> <repo>/skills/<name>
~/.codex/skills/<name>  -> <repo>/skills/<name>
~/.agents/skills/<name> -> <repo>/skills/<name>

# 明示呼び出し限定の Skill
~/.claude/skills/<name> -> <repo>/skill-variants/explicit/<name>
~/.codex/skills/<name>  -> <repo>/skills/<name>
~/.agents/skills/<name> -> <repo>/skill-variants/explicit/<name>

~/.pi/agent/extensions/ai-harness-prewalk.ts
  -> <repo>/extensions/pi-prewalk.ts
```

bootstrap の allowlist にある Skill だけを配布する。通常は `skills/<name>` の正本を3ツールへリンクし、明示呼び出し限定の Skill だけ上記の tool-specific source を使う。Pi は `~/.agents/skills` を直接読む。Codex の system skill には触れず、同名の harness skill が競合した場合のみインストールを停止する。

## 別マシンでのセットアップ

```bash
git clone <YOUR_REPOSITORY_URL> ~/ai-harness
cd ~/ai-harness
./bootstrap --dry-run
./bootstrap
./bootstrap --check
```

推奨 clone 先は `~/ai-harness` だが、配置場所に依存しない動作をする。

## 安全な動作

- 既存の指示ファイルは、リンク作成前にタイムスタンプ付きでバックアップする。
- 同名の既存 skill は、内容がリポジトリのコピーと一致する場合のみリンクする。
- 同名でも内容が異なる場合は、変更を行う前に preflight 全体を停止する。
- インストール失敗時はリンクをロールバックし、その実行で移動したファイルを復元する。
- すべて接続済みの状態で再実行すると no-op になる。
- リポジトリから削除された skill のリンクは検出され、次回インストール時にバックアップして削除する。

バックアップはリポジトリ外の次の場所に保存される:

```text
${XDG_STATE_HOME:-~/.local/state}/ai-harness/backups/
```

アトミックな移動のため、バックアップディレクトリは置き換え対象の既存設定と同じファイルシステム上にある必要がある。`XDG_STATE_HOME` が別ボリュームを指す場合は、bootstrap 実行時に `AI_HARNESS_STATE_ROOT` をホームボリューム上のプライベートディレクトリへ設定する。

bootstrap は管理リンクの manifest を `${XDG_STATE_HOME:-~/.local/state}/ai-harness/managed-links.tsv` に保存し、削除済み skill を安全に検出できるようにしている。

認証情報、auth ファイル、session、モデル設定、hooks、ツール固有のランタイム資産は、このリポジトリにコピーしない。バージョン管理された extension のソースはここに置いてよく、bootstrap がレビュー済みの Prewalk extension を Pi のグローバル extension ディレクトリへ symlink する。

サードパーティの素材とライセンス詳細は `THIRD_PARTY_NOTICES.md` に記録する。

## 共有 Skill の追加・更新

1. `skills/<name>/SKILL.md` と必要なファイルを正本として追加・更新する。
2. 明示呼び出し限定にする場合は、Codex 用の `agents/openai.yaml` と、Claude Code / Pi 用の `skill-variants/explicit/<name>` を追加・更新する。variant の `SKILL.md` は制御用 frontmatter 以外が正本と一致するように保つ。
3. シークレット、危険なコマンド、マシン固有のパスがないか確認する。
4. `./bootstrap` を実行して不足しているツールごとのリンクを作る。
5. `./bootstrap --check` を実行してから、レビュー済みの変更をコミットする。

一部の skill インストーラはリポジトリ外に独自の lock ファイルを持ち、更新時に管理リンクを置き換えることがある。`--check` が drift を検出したら、上流の変更を確認し、意図したバージョンを `skills/` に取り込んでから bootstrap を再実行する。

## 理解・設計確認 Skill

`understand` と `design-check` は通常の依頼では自動使用せず、必要なときだけ明示的に呼び出す。

Codex は `skills/<name>` の正本を読み、`agents/openai.yaml` の `allow_implicit_invocation: false` で暗黙呼び出しを無効にする。Claude Code と Pi は、`disable-model-invocation: true` を追加した `skill-variants/explicit/<name>` を読む。この variant の `SKILL.md` は、制御用 frontmatter を除いて正本と一致することをテストで検証する。

- `understand`: 分からない実装や概念を、目的と具体例から始めて必要最小限の技術要素へ段階的に説明する。
- `design-check`: コードを書く前に、完成条件、責務、データフロー、設計判断、見落としやすい懸念を簡潔に整理する。

| ツール | `understand` の例 | `design-check` の例 |
| --- | --- | --- |
| Claude Code | `/understand Transactionをここに置く理由` | `/design-check このIssueの実装方針` |
| Codex | `$understand Transactionをここに置く理由` | `$design-check このIssueの実装方針` |
| Pi | `/skill:understand Transactionをここに置く理由` | `/skill:design-check このIssueの実装方針` |

Pi 向けの variant は `~/.agents/skills` にリンクされ、Pi がそこから直接読み込む。

## Pi Prewalk

Pi で `/prewalk` を実行してから、普段の言葉で依頼する。初回は下記の `AGENTS.local.md` で判断担当と実行担当を指定する。両方とも認証済みで `pi --list-models` に表示される ID を使う。

1. 判断担当が目的・変更範囲・確認方法を提示する。`OK` で承認し、修正したい点があればそのまま伝える。
2. 判断担当が最初の変更を行い、同じ会話のまま実行担当が実装と検証を続ける。
3. 判断担当が最後に差分と検証結果を確認する。結果を見て `OK` で完了、`NG` で修正に戻る。

通常は実行担当の6ターンごとに未確認の変更があれば自動で点検する。途中の点検に返信は不要。検証の連続失敗、作業の停滞、範囲逸脱には早めに対応する。承認範囲を変える場合や判断が必要な場合は本人に確認する。

`/prewalk status` で進捗・モデル・検証結果を表示し、`/prewalk off` で自動切り替えを止める。再開時は記録したモデルの許可と利用可否を照合する。自動切り替えは Pi 専用。

### 既存設定との互換性

- `/prewalk <実行担当>` または `/prewalk <判断担当> <実行担当>` で今回だけ指定できる。`harness-models` が有効なら役割ごとの許可が必要。
- ブロックがない場合はハーネス直下の `prewalk.json` の `frontier_model`、`cheap_model`（旧名 `first_model`、`second_model`）も使える。この場合、引数を2個指定すると JSON の読み込みを省略する。
- `prewalk.json` の `milestone_review` または `final_review` を明示した場合や既存の実行を再開した場合は従来の設定を維持する。新しい標準動作を使うには両キーを省く。詳細は [Prewalk の仕様](skills/prewalk/SKILL.md) を参照。

`skills/harness-workflow/` は、記事から再利用できる役割分担（Explore、Planner、Worker、Critic、Promoter）をまとめたもの。配布する Skill は `bootstrap` 冒頭の allowlist のみ。追加したい skill はそこに名前を加える。通常は正本をそのまま配布し、明示呼び出し限定の Skill には上記の tool-specific source を使う。ハーネスは環境固有の skill もモデル選択も Git に含まない。


## 作業の進め方

明確で局所的な低リスクの変更は、会話で目的と確認方法を伝え、そのまま実装・検証する。複雑な依存関係、重要な設計判断、高リスクの変更、明示的な計画依頼では、理由・進捗・検証方法を計画書に残し、人間の承認後に実装する。どちらも完了は人間が確認する。

テストがなければ、安全な環境で対象の API や画面を直接確認し、未検証の挙動を明記する。独立レビューは高リスク、重要な設計判断、明示依頼のときに行う。再確認は修正箇所とその影響に絞る。

単発の確認には標準のサブエージェント、追加依頼が続く実装には hc が向く。委譲後の修正は同じ担当に送り、親は未着や古い完了報告を確認する。明示的に併用する場合は委譲先の Pi だけで Prewalk を動かし、そこで本人が承認する。

効果を比べるときは同じ環境・開始状態・成功条件で単独、hc、Prewalk を試し、同じ追加依頼を1回入れる。解決件数、親子の合計費用または契約枠消費、所要時間、手戻り、停止理由、親による実装の引き取りを比較する。1件あたりの費用は失敗分を含む総費用を解決件数で割る。測れない値は不明とする。

## セッション専用の作業フォルダ

計画・調査メモ・検証結果は、対象プロジェクト内のセッション専用フォルダに保存する。

```text
.temp-local/sessions/
  20261026-143052-plan-isolation/
    workflow-plan.md
    notes.md
  20261026-143052-plan-isolation-2/
    workflow-plan.md
```

名前はローカル時刻のタイムスタンプと、作業内容を表す短い英語の名前を組み合わせる。同名の場合だけ `-2`、`-3` と連番を付ける。UUIDは使わない。エージェントが Planning スキルの `scripts/session-workspace.mjs` を `node` で実行し、プロジェクトの絶対パスと短い作業名を渡す。フォルダ作成は排他的に行うため、複数セッションが同時に同じ名前を選んでも既存ファイルを上書きしない。追加パッケージは不要で、Node.js を利用する。

Pi ではモデルが `prewalk_workspace` ツールに短い作業名を渡し、同じ作成処理を利用する。保存先を Pi のセッション履歴に記録するため、再度の `/prewalk`、会話の圧縮、セッション再開でも同じフォルダを使う。独立した新規セッションや fork では別フォルダを作る。最初のモデルの編集制限では、別セッションの計画でソース編集の条件を満たしたり、別セッションの作業用ファイルへ書き込んだりできない。

通常のスキルでは、会話と引き継ぎ情報に保存先の絶対パスを保持する。再開時は「`.temp-local/sessions/20261026-143052-plan-isolation/workflow-plan.md` の承認済み計画を続けて」のように対象を明示する。パスが不明ならそのセッションの記録から復元し、最新フォルダの自動選択はしない。同じセッションの別タスクで新しい計画を書く場合は、以前の承認済み計画を保持する。

計画の見出し・説明・図のラベルは日本語にする。パス・コマンド・識別子は元の表記を維持する。既存の `.temp-local/workflow-plan.md` などは自動移動・削除しない。この仕組みは作業用ファイルの分離であり、ソースコードの同時編集には worktree などによる別の分離が必要。

通常の Planner がプランを作成すると、Herdr App の右側に Markdown プレビューが開く（[初回の導入手順](skills/planning/herdr-app/README.md)）。Herdr CLI では従来どおり `herdr-file-viewer` を使う。

検証: `node --test tests/show-workflow-plan_test.mjs tests/session-workspace_test.mjs`、`node tests/prewalk_test.mjs`、`node --test tests/prewalk_adapter_test.mjs tests/prewalk_runtime_test.mjs tests/prewalk_routing_test.mjs`、`node tests/prewalk-workspace_test.mjs`、`bash tests/bootstrap_test.sh`。

## 環境ごとの設定（AGENTS.local.md）

`./bootstrap` はハーネス直下に `AGENTS.local.md` がなければ [初期設定](AGENTS.local.md.example) を作成し、Claude Code、Codex、Pi の指示ファイルの隣にリンクする。既存ファイルは保持する。`--dry-run` と `--check` は書き込まない。このファイルは Git 管理外で、秘密情報は含めない。

1. 各端末で `native`（標準サブエージェント）と `pi`（hc 経由の Pi と Prewalk）の `decision`（要件・設計・重要なレビュー）と `execution`（調査・実装・検証）を設定する。
2. `default` の `null` を自動選択できるモデル ID に置き換える。`null` のままなら自動選択しない。`explicit` には本人が明示したときだけ許可する ID を入れる。例として Pi の判断担当なら `{"default":"example/planner","explicit":["example/alternate"]}`。Pi は完全な `provider/model`、標準機能は各ツールの ID を使う。
3. コードブロックの先頭を `json` から `harness-models` に変えて有効化する。既存ファイルには雛形のブロックを一つだけ追加する。構文エラーや重複、権限外の指定では Prewalk は開始・再開しない。

hc と標準機能は指示に基づいて選択し、Prewalk は拡張機能で照合する。指定や確認のできないモデルに判断を任せない。ローカル設定は安全・承認・Git のルールを上書きできない。

## 既存のマシン固有設定

bootstrap は `~/.codex/config.toml`、Claude の設定、Pi の設定、認証、hooks、agents、prompts を意図的に変更しない。リポジトリ固有の `AGENTS.md` と `CLAUDE.md` は、各ツールの通常の優先順位ルールに従って適用される。

このリポジトリ内で作業するとき、同じ `AGENTS.md` がグローバルとプロジェクトの両方として検出されることがある。これは無害だが、この harness の通常の作業場所は他のリポジトリである。

## タスクのライブダッシュボード

`skills/task-dashboard/` は、普段の Pi・Claude Code・Codex セッションから利用する共通ダッシュボードです。[スキル](skills/task-dashboard/SKILL.md)を読み込むと、AI がタスクを登録してローカル URL を提供します。独立した複数タスクを左の一覧で切り替え、計画・担当・モデル・経過時間・履歴・作業ディレクトリ・ブランチ・worktree 情報を確認できます。専用のエージェント起動コマンドや拡張は不要です。

共通ツールは Go の標準ライブラリで実装され、ビルド後は Go・Python の実行環境を必要としません。ビルドは `bash skills/task-dashboard/scripts/build.sh`。既存の Go、または mise の Go 1.27.2 を利用し、既定では `~/.local/state/task-dashboard/bin/task-dashboard` に出力します。ビルド済みファイルは OS・CPU ごとに必要です。現在のプロセス管理・ロックは macOS/Linux 対応です。

進捗は `~/.local/state/task-dashboard/`（`--root` で変更可能）にタスク別で保存されます。`task-dashboard server start` はセッションから独立したローカルサーバーを起動し、`server status`・`server stop` で確認・停止できます。OS の自動起動設定は追加しません。サーバーを止めても進捗ファイルは残り、通常の更新処理が勝手に起動し直すことはありません。停止すると全タスクの画面配信が止まります。

調整役は子を起動前に登録し、書き込み可能な子も短いコマンドで自分の情報を更新します。ロックとファイル置換が同時更新を保護し、作業場所を渡すと Git 情報を取得します。ブラウザーはタスク一覧を低頻度、選択中の詳細を約1秒ごとに読み込み、モデルを呼び出しません。最終回答の直前に `finish` でタスクと調整役をまとめて更新し、結果報告は完了、質問・承認待ちは確認待ちとして記録します。一覧は「すべて／実行中／確認が必要／完了済み」で絞り込めます。表示は報告された進捗であり、終了コマンドの呼び忘れや強制終了を自動検知するものではありません。[サンプルデータ](skills/task-dashboard/assets/progress.example.json)は架空の内容です。従来の単一 JSON・静的サーバー方式と Python 更新ヘルパーも利用できます。

`task-dashboard` は bootstrap の共有スキル配布対象です。通常のセットアップで Pi・Claude Code・Codex のスキル配置先へリンクされます。検証: `node --test tests/dashboard-template.test.mjs tests/dashboard-multi.test.mjs`、`python3 tests/dashboard-reporting_test.py`、`cd skills/task-dashboard && mise exec go@1.27.2 -- go test ./...`。
