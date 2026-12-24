# 从零搭建并发布自己的 DSH 插件索引

> 本文是 `dsh-plugin-index` 项目的实战教程，以 2026-12-24 在本机实际搭建、校验并上线的版本为准。
>
> - 目标宿主：DeepSeek Harness（DSH）`0.3.0-rc.3`，`desktop` profile
> - 官方校验器：`@deepseek-ai/dsh-plugin-market-index@0.3.0-rc.3`
> - 实战仓库：<https://github.com/Moxuan2025/dsh-plugin-index>
> - 线上索引：<https://moxuan2025.github.io/dsh-plugin-index/index.json>

## 目录

1. [最终效果与原理](#1-最终效果与原理)
2. [开始前准备](#2-开始前准备)
3. [建立项目骨架](#3-建立项目骨架)
4. [编写合法的 index.json](#4-编写合法的-indexjson)
5. [加入第一个真实插件](#5-加入第一个真实插件)
6. [用官方校验器验证](#6-用官方校验器验证)
7. [提交 Git 并推送到 GitHub](#7-提交-git-并推送到-github)
8. [开启 GitHub Pages 并验收](#8-开启-github-pages-并验收)
9. [在 DSH 中发现并安装自己的插件](#9-在-dsh-中发现并安装自己的插件)
10. [日常维护与更新流程](#10-日常维护与更新流程)
11. [常见问题排查](#11-常见问题排查)
12. [安全边界与上线检查清单](#12-安全边界与上线检查清单)

---

## 1. 最终效果与原理

我们要做的不是修改 DSH 本体，也不是自己运营服务器，而是发布一份**静态插件目录**：

```text
你的电脑 / GitHub 仓库 dsh-plugin-index
  index.json（Format 1 UTF-8 JSON）
  icons/（插件卡片图标）
        │
        │ git push → GitHub Pages（branch: main, path: /）
        ▼
https://<你的用户名>.github.io/dsh-plugin-index/index.json
        │
        │ DSH 的「自定义插件索引」无重定向抓取、校验 Format 1
        ▼
DSH：插件 → 发现 → 插件卡片 → 安装
        │
        ├─ npm 来源 → 安装 <包名>@<精确版本>
        └─ Git 来源 → 安装 git+https://…git#<40位commit>&path:/子目录
```

需要区分三件事：

- **索引**只是目录元数据，不包含插件代码。
- **插件包**本身仍要是能正常工作的 DSH 组合包，并且已发布到 npm，或存在于公开 Git 仓库的某个确定提交。
- **GitHub Pages**只负责静态托管。校验器只检查索引格式，不会运行或审计插件，也不会验证你填写的包和标题是否真实。

本次实战的仓库结构：

```text
dsh-plugin-index/
├── index.json
├── icons/
│   ├── .gitkeep
│   └── README.md
├── scripts/validate-index.mjs
├── tests/
│   ├── index.test.mjs
│   └── fixtures/format1-examples.json
├── docs/tutorial.md
├── .github/workflows/validate-index.yml
├── .nojekyll
├── package.json / package-lock.json
├── .gitignore
└── README.md
```

## 2. 开始前准备

需要的工具与账号：

1. DSH `0.3.0-rc.3`，并启用实验性的 `@deepseek-ai/dsh-experimental-plugin-market-bundle`（插件页能看到「发现」）。
2. Node.js 22+ 与 npm。本机实测 Node `v24.18.0`、npm `11.16.0`；教程命令以 PowerShell 为主。
3. Git for Windows。本机原先没有 Git，用 `winget install --id Git.Git -e --source winget` 安装；GitHub CLI `gh` 同理（`GitHub.cli`）。
4. GitHub 账号。本机专用 SSH 密钥为 `C:\Users\21425\.ssh\id_ed25519_dsh_github`，公钥添加到 GitHub 后验证：

   ```powershell
   ssh -T -o BatchMode=yes -o IdentitiesOnly=yes -i "C:\Users\21425\.ssh\id_ed25519_dsh_github" git@github.com
   ```

   看到 `Hi Moxuan2025! You've successfully authenticated` 即成功。

5. 项目位置遵守工作区约定：项目源码在 `projects/`，实际运行并安装的第三方插件由 DSH profile 管理。本项目位于：

   ```text
   C:\Users\21425\Documents\deepseek-harness\default-workspace\projects\dsh-plugin-index
   ```

> 公钥可以公开；私钥、GitHub Token 不写进仓库、不放进索引、不粘贴到聊天里。

## 3. 建立项目骨架

先建立目录和入口文件。下面是本项目已完成的等效命令，仅用于从零复现；仓库已建好时跳过：

```powershell
$root = "C:\Users\21425\Documents\deepseek-harness\default-workspace\projects\dsh-plugin-index"
New-Item -ItemType Directory -Force -Path $root | Out-Null
Set-Location $root
New-Item -ItemType Directory -Force -Path icons,scripts,tests\fixtures,\.github\workflows,docs | Out-Null
New-Item -ItemType File -Force -Path .nojekyll,icons\.gitkeep | Out-Null
```

各文件职责：

| 文件 | 作用 |
|---|---|
| `index.json` | 唯一必需的核心文件，DSH 读取它 |
| `icons/` | 存放索引引用的插件图标 |
| `scripts/validate-index.mjs` | 调用官方解析器，输出插件数、版本数和安装 spec |
| `tests/` | 回归测试；`fixtures/` 是验证 npm/Git 两种写法的测试样例，**不进入正式索引** |
| `.github/workflows/validate-index.yml` | push / PR 自动执行 `npm ci`、`npm test`、`npm run validate` |
| `.nojekyll` | 让 GitHub Pages 原样发布静态文件，不做 Jekyll 处理 |
| `package.json` / `package-lock.json` | 锁定官方校验器和测试依赖，保证 CI 可复现 |

`package.json` 的关键部分：

```json
{
  "private": true,
  "type": "module",
  "scripts": {
    "validate": "node scripts/validate-index.mjs index.json",
    "test": "node --test"
  },
  "devDependencies": {
    "@deepseek-ai/dsh-plugin-market-index": "0.3.0-rc.3",
    "semver": "7.8.5"
  }
}
```

安装锁定的依赖：

```powershell
npm ci
```

首次创建锁文件时可 `npm install`；后续和 CI 一律用 `npm ci`。`node_modules/` 已被 `.gitignore` 忽略，不提交。

## 4. 编写合法的 index.json

正式项目的初始版本故意是空目录：

```json
{
  "format": 1,
  "title": {
    "en": "My DSH Plugins",
    "zh": "我的 DSH 插件"
  },
  "description": {
    "en": "Personal DeepSeek Harness plugin index.",
    "zh": "个人维护的 DeepSeek Harness 插件索引。"
  },
  "plugins": []
}
```

这是合法的 Format 1：`plugins` 可以为空。此时可以完成发布链路，但 DSH「发现」页会显示 0 个插件。**不要为了让页面有内容而发布虚构的 npm 包名或假 commit**；测试夹具只用于验证格式，绝不能被复制到正式 `index.json`。

### 4.1 根字段

| 字段 | 必填 | 规则 |
|---|---:|---|
| `format` | 是 | 必须为数字 `1` |
| `title` | 是 | `LocalizedText`：字符串，或以语言为键的对象；对象形式必须包含 `en` |
| `description` | 否 | 同上；中文放 `zh` |
| `metadata` | 否 | 可选声明 `categories`、`labels`、`sortKeys`；省略时归一化为空映射 |
| `plugins` | 是 | 数组，可为空；每项一个可安装 bundle |

### 4.2 插件对象字段

| 字段 | 必填 | 说明 |
|---|---:|---|
| `name` | 是 | npm 包名；整个索引内唯一；不能随便起展示名冒充包名 |
| `title` | 否 | 卡片标题；缺省显示 `name` |
| `description` | 否 | 卡片简介，可用 `{ "en": "...", "zh": "..." }` |
| `icon` | 否 | 推荐。相对路径（如 `icons/my-plugin.svg`）或内联 data URL |
| `author` | 否 | 作者展示名或 GitHub 用户名 |
| `homepage` | 否 | 绝对 http(s) 介绍页地址 |
| `repository` | 否 | 仅展示用：`{ "url": "https://github.com/...", "directory": "可选子目录" }`，不是安装来源 |
| `metadata` | 否 | 关键词、分类、标签、排序值；引用的分类/标签/排序键必须先在根 `metadata` 声明 |
| `versions` | 是 | **非空**版本数组，每个版本独立声明来源和兼容范围 |

`metadata` 不需要可以不写；校验器会自动补 `keywords: []`、`labels: []`、`sortKeys: {}`。不要写未声明的 `category` 或 `labels`，否则报 `references undeclared id`。

### 4.3 版本对象：最容易写错的四个字段

每个 `versions[]` 成员包含：

| 字段 | 必填 | 说明 |
|---|---:|---|
| `version` | 是 | 精确 SemVer，例如 `0.1.0`，不是 `v0.1.0`、`^0.1.0` 或范围；同一插件下唯一 |
| `publishTimestamp` | 是 | 该版本发布时的 Unix **秒**，必须是整数。写 ISO 字符串、毫秒时间戳都会失败 |
| `source` | 是 | npm 或 Git 来源，见下节 |
| `engines` | 实际应声明 | `{"dsh": "<SemVer 范围>"}`；校验器允许省略并归一化为 `{}`，但省略等于不声明 DSH 限制，容易误装不兼容版本 |

版本列表建议按 SemVer 从高到低排列。`engines.dsh` 范围不能是 `workspace:`，必须是合法 SemVer 范围。

#### 预发布版兼容的坑

本机运行的是 `0.3.0-rc.3`。DSH 应用兼容检查时使用 `semver.satisfies(runtime, range, { includePrerelease: true })`，但**下界仍然有效**：

```text
>=0.3.0-rc.3 <0.4.0  → 匹配 0.3.0-rc.3（适合：当前实测包含 rc.3）
>=0.3.0 <0.4.0       → 不匹配 0.3.0-rc.3（只适合正式版 0.3.0 及以上）
```

因此测试夹具与示例统一改为 `>=0.3.0-rc.3 <0.4.0`。实际写插件时，按你真的测试过的版本范围填写；想让 rc.3 用户看到兼容，就必须让范围包含该预发布版本。索引里的声明不会替代插件包自己的兼容要求。

## 5. 加入第一个真实插件

只有真实插件就绪后才往 `plugins` 数组添加。下面字段模板在 `tests/fixtures/format1-examples.json` 中有完整的可验证版本，但示例包是虚构的。

### 5.1 来源 A：npm 包

适用于已 `npm publish` 且是合法 DSH bundle 的包：

```json
{
  "name": "your-plugin-package-name",
  "title": { "en": "Your Plugin", "zh": "你的插件" },
  "description": { "en": "What it does.", "zh": "它做什么。" },
  "icon": "icons/your-plugin.svg",
  "author": "your-github-username",
  "homepage": "https://github.com/your-github-username/your-plugin",
  "repository": { "url": "https://github.com/your-github-username/your-plugin" },
  "versions": [
    {
      "version": "0.1.0",
      "publishTimestamp": 1798243200,
      "source": { "type": "npm" },
      "engines": { "dsh": ">=0.3.0-rc.3 <0.4.0" }
    }
  ]
}
```

注意：

- 把包名、版本、时间戳、作者、链接、图标全部换成真实值；上面的 `1798243200` 只是格式示例。
- `source: { "type": "npm" }` 可加可选 `registry` 绝对 URL；不写则用安装方默认的 npm 注册表。本次没有使用自定义 registry。
- DSH 生成的安装 spec 是 `包名@版本`，例如真实社区包可以写成 `dsh-readprune@0.6.1`（这里仅作格式举例，不代表本索引收录它）。
- 获取真实 `publishTimestamp` 的 PowerShell 示例：

  ```powershell
  $name = 'your-plugin-package-name'
  $version = '0.1.0'
  $meta = Invoke-RestMethod "https://registry.npmjs.org/$($name.Replace('/','%2F'))"
  [DateTimeOffset]::Parse($meta.time.$version).ToUnixTimeSeconds()
  ```

- npm 上必须确实能解析到这个 `name@version`，否则格式虽然合法，安装时仍会失败。

### 5.2 来源 B：Git 仓库 / monorepo 子目录

插件没发 npm 时，可以固定到一个 commit：

```json
{
  "name": "your-plugin-package-name",
  "title": { "en": "Your Git Plugin", "zh": "你的 Git 插件" },
  "author": "your-github-username",
  "repository": {
    "url": "https://github.com/your-github-username/your-plugin-monorepo",
    "directory": "packages/your-plugin"
  },
  "versions": [
    {
      "version": "0.2.0",
      "publishTimestamp": 1798243200,
      "source": {
        "type": "git",
        "url": "https://github.com/your-github-username/your-plugin-monorepo",
        "commit": "0123456789abcdef0123456789abcdef01234567",
        "path": "packages/your-plugin"
      },
      "engines": { "dsh": ">=0.3.0-rc.3 <0.4.0" }
    }
  ]
}
```

硬规则：

1. `source.url` 必须是规范 `https://` 地址，**不能写 `git+https://...`**，不能带用户名密码、查询串或片段。`source` 只负责安装；`repository` 只负责展示，两者不要混淆。
2. `source.commit` 必须是 **40 位小写十六进制 SHA**，不能写分支 `main`、Tag `v0.2.0` 或短 SHA。可在仓库执行 `git rev-parse HEAD` 取得。
3. `source.path` 可省略（包在仓库根时）；有子目录时写相对 POSIX 路径，不带前导 `/`、不能有 `.` 或 `..` 段。
4. pnpm 安装的最终 spec 由 DSH 生成，形如：

   ```text
   git+https://github.com/your-github-username/your-plugin-monorepo.git#0123456789abcdef0123456789abcdef01234567&path:/packages/your-plugin
   ```

   这里出现的 `git+` 是**生成结果**，千万不要把它抄回 `source.url`。
5. 该 commit 必须真实存在且可被安装方访问。索引格式通过不代表 pnpm 一定能构建成功，发布前应先在测试 profile 验证包的安装与运行。

### 5.3 图标

1. 把原创或有权使用的图标文件放到 `icons/`，例如 `icons/your-plugin.svg`。
2. 在插件对象写 `"icon": "icons/your-plugin.svg"`。HTTP(S) 索引会以 `index.json` 的 URL 为基准解析相对路径；也支持绝对 HTTPS 或 base64 `data:`（内联解码上限 32 KiB）。
3. 推送到 Pages 后直接访问图标 URL，确认返回 200 且内容正确。校验器只校验引用语法和来源，不会检查文件是否真的存在。

### 5.4 同一插件多个版本

`versions` 可以列出多个真实版本，每个都带自己的 `version`、`publishTimestamp`、`source`、`engines`。Git 来源每个版本固定各自 commit；npm 来源各版本各自时间戳。DSH 会根据兼容性、是否预发布等决定默认推荐版本，校验器会按 SemVer 降序归一化输出。

## 6. 用官方校验器验证

在项目根执行：

```powershell
npm test
npm run validate
```

本项目当前实测结果：

```text
✔ the published index.json satisfies the DSH 0.3.0-rc.3 format-1 validator
✔ fixtures cover npm and pinned Git monorepo sources
✔ unsafe or incomplete entries are rejected
✔ declared example ranges match the target DSH prerelease correctly
ℹ tests 4
ℹ pass 4
ℹ fail 0

OK format-1: "My DSH Plugins"
Index URL: https://moxuan2025.github.io/dsh-plugin-index/index.json
Plugins: 0; versions: 0
```

测试不只对正式 `index.json` 做 `JSON.parse`，还验证：

- 正式索引满足官方 Format 1；
- npm 测试条目被生成 `dsh-example-npm-plugin@0.1.0`；
- Git monorepo 测试条目被生成带 commit 和 `path:/packages/...` 的安装 spec；
- 缺少 `publishTimestamp`、`source.url` 带 `git+https://`、提交短 SHA 会被官方解析器拒绝；
- 示例兼容范围能匹配当前预发布版，而误写成 `>=0.3.0 <0.4.0` 不会匹配 `0.3.0-rc.3`。

也可以显式指定 URL 查看归一化后的安装目标：

```powershell
node scripts/validate-index.mjs tests/fixtures/format1-examples.json https://example.github.io/dsh-plugin-index/index.json
```

### 本地静态访问预检

在项目根启动临时服务器：

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory .
```

另开终端：

```powershell
curl.exe -sS -D - -o NUL http://127.0.0.1:4173/index.json
```

本次实战观察到 `HTTP/1.0 200 OK`、`Content-type: application/json`、响应体 SHA-256 与磁盘文件一致。测完结束临时服务器（Ctrl+C）。

## 7. 提交 Git 并推送到 GitHub

### 7.1 本地初始化与提交

仓库已初始化，以下为等效步骤：

```powershell
git init -b main
git config user.name "Moxuan2025"
git config user.email "216471280+Moxuan2025@users.noreply.github.com"
git add --all
git diff --cached --check
git commit -m "Initial DSH plugin index project"
```

提交前确认 `git status --short` 未包含 `node_modules/`、私钥、Token、临时日志。`.gitignore` 已忽略依赖、环境文件和系统噪声。

### 7.2 创建远端并推送

本机用 GitHub CLI 完成登录和创建仓库。`gh auth login --hostname github.com --git-protocol ssh --web --skip-ssh-key` 会进入设备授权；本次已授权账号 `Moxuan2025`，Token 保存在系统凭据存储并由 gh 自动刷新。

```powershell
gh repo create Moxuan2025/dsh-plugin-index --public --description "Personal DeepSeek Harness (DSH) Format 1 plugin index published via GitHub Pages"
git remote add origin git@github.com:Moxuan2025/dsh-plugin-index.git
git config core.sshCommand "ssh -i C:/Users/21425/.ssh/id_ed25519_dsh_github -o IdentitiesOnly=yes"
git push -u origin main
```

`core.sshCommand` 只配置在本仓库，明确使用专用 SSH 密钥；不会把私钥写入仓库。推送后用 `git ls-remote origin refs/heads/main` 对比本地 `git rev-parse HEAD`，一致即成功。本次初始上线提交为 `cdd0aa4`（后续文档/测试修订会继续提交）。

## 8. 开启 GitHub Pages 并验收

### 8.1 两种等价方式

**网页手动：** 仓库 Settings → Pages → Build and deployment → Source 选 **Deploy from a branch** → Branch `main` → 目录 `/ (root)` → Save。

**命令行（本次采用）：**

```powershell
$payload = '{"source":{"branch":"main","path":"/"}}'
$payload | gh api --method POST -H "Accept: application/vnd.github+json" repos/Moxuan2025/dsh-plugin-index/pages --input -
```

返回关键字段：

```json
{
  "html_url": "https://moxuan2025.github.io/dsh-plugin-index/",
  "build_type": "legacy",
  "source": { "branch": "main", "path": "/" },
  "https_enforced": true
}
```

### 8.2 等待构建并检查状态

```powershell
gh api repos/Moxuan2025/dsh-plugin-index/pages/builds/latest --jq '{status, commit, updated_at}'
gh run list -R Moxuan2025/dsh-plugin-index --limit 5
```

本次状态从 `building` 变为 `built`；`pages-build-deployment` 和 `Validate plugin index` 两个运行都成功，线上 `Last-Modified` 对应最新提交。

### 8.3 必须验证最终 URL

```powershell
curl.exe -sS -D - https://moxuan2025.github.io/dsh-plugin-index/index.json
```

本次实测：

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Access-Control-Allow-Origin: *
（没有 Location 重定向；响应体就是 index.json）
```

要点：

- DSH 必须填**包含 `/index.json` 的完整文件 URL**；目录地址或旧链接可能 301/302，DSH 抓取使用 `redirect: 'error'`，不会跟随。
- URL 不要带 `?`、`#`、用户名或密码；使用干净的 HTTPS 地址。
- GitHub Pages 首次发布需要几十秒，CDN 有缓存，刚推送后可能短暂看到旧版或 404。等待 `built` 并稍后重试。
- 默认索引读取上限是 128 MiB；个人索引远低于该值，但不要把大二进制塞进 JSON。

## 9. 在 DSH 中发现并安装自己的插件

1. 打开 DSH **插件**页面，确认实验性插件市场的**自定义插件索引**已开启。本机已启用 `@deepseek-ai/dsh-experimental-plugin-market-bundle`，所以能看到「发现」。
2. 进入**发现 → 添加索引源**，粘贴：

   ```text
   https://moxuan2025.github.io/dsh-plugin-index/index.json
   ```

3. 保存。索引源保存在当前 `desktop` profile；其他 profile 需要各自添加。
4. 当前正式索引为空，所以看到 0 个插件是**正常现象**。加入真实条目、推送并等 Pages 更新后，卡片才出现。
5. 有真实条目时，卡片应显示标题、简介、图标和版本。点安装时核对确认框来源：npm 对应 `<name>@<version>`；Git 对应固定 `<commit>` 和 `path`。DSH 会按 `engines.dsh` 计算兼容性。
6. 也可以让 agent 使用内置的 `plugin_market` 工具查询已添加索引。只添加你信任的索引源；索引标题、作者、图标都不是官方背书。

本次交付只验证到 Pages URL 直接返回我的索引，没有向你的 DSH profile 自动写入这个新索引源；按上面三次点击添加即可。

## 10. 日常维护与更新流程

每次新增插件或版本，按固定流程走：

1. 准备真实包：npm 已发布精确版本，或 Git 仓库已有可访问 commit。
2. 下载/更新图标到 `icons/`，确认有发布权。
3. 编辑 `index.json`：写真实名称、标题、简介、作者、版本、整数 `publishTimestamp`、正确来源和实际兼容的 `engines.dsh`。
4. 本地执行 `npm test`、`npm run validate`；如果改动了校验逻辑或图标引用，再本地静态服务确认。
5. `git diff --check`，检查 `git diff` 没带入敏感信息或假数据。
6. `git add ...` → `git commit -m "docs/index: add <plugin> <version>"` → `git push`。
7. GitHub Actions 自动校验；Pages 自动重建。等 `built` 后 curl 线上 URL 确认新版本 JSON。
8. 在 DSH「发现」刷新，核对安装来源。真正安装测试建议先在非关键 profile 或备份后验证。

更新 npm 版本时只需添加新版本条目（或按策略替换旧版本）；更新 Git 版本必须更新到新的完整 commit。不要覆盖已发布版本的时间戳或把旧 commit 指向新代码。`icons/`、`README`、测试夹具等改动同样走提交推送；测试夹具永远不复制到正式索引。

本项目当前采用**手动维护 index.json + CI 校验**。自动从 `plugins.txt` 生成并非必需，且本机版本的官方生成器没有可直接安装的 npm 发布包，因此没有伪造或启用一套未经验证的自动生成流程。

## 11. 常见问题排查

| 现象/报错 | 原因 | 处理 |
|---|---|---|
| `$.plugins[0].versions[0].publishTimestamp must be an integer…` | 漏写时间戳、写成 ISO 字符串或毫秒 | 填发布时间的 Unix 秒整数 |
| `source.url must use https:` 或 `must be a canonical URL` | Git `source.url` 写了 `git+https://…`、不是规范 URL | 去掉 `git+`、凭据、查询串、片段 |
| `commit must be a lowercase 40-hex-digit commit SHA` | 用了分支、Tag、短 SHA 或大写 | `git rev-parse HEAD` 取完整小写 SHA |
| `versions must be a non-empty array` / `duplicates …` | 没列版本或同版本重复 | 每个插件至少一个精确且唯一的 SemVer |
| `name must be a valid npm package name` / `duplicates …` | 包名不合法或索引内重复 | 使用真实 npm 包名，索引内唯一 |
| `icon` 解析失败 | 相对路径解析到非 HTTPS 或异常 origin | HTTP(S) 索引用同源相对路径，或绝对 HTTPS/data URL |
| 线上索引 HTTP 404 | Pages 尚未构建完成、未启用、分支/目录错误 | 查 `pages/builds/latest`，确认 `main` + `/`，等构建完成 |
| 线上返回 301/302、HTML 或安全拦截 | 填了目录 URL、错误路径、私有/不存在仓库 | 用完整干净的 `/index.json` 公网 HTTPS 地址，确认 200 JSON 且无 Location |
| 「发现」仍显示 0 个 | 正式索引确实为空、加错 profile、Pages/CDN 缓存未刷新 | 看线上 JSON 的 `plugins` 数量；在 desktop 添加；稍后刷新 |
| 卡片出现但安装失败 | 索引格式合法 ≠ 包可安装：版本未发布、Git commit 不存在、包不是合法 DSH bundle、依赖构建失败 | 核对精确版本/commit/path/registry，先在隔离环境验证插件包本身 |
| DSH 判为不兼容 | `engines.dsh` 未覆盖 `0.3.0-rc.3`；或插件自身限制不满足 | 实测 rc.3 通过后写 `>=0.3.0-rc.3 <0.4.0`；不要假报兼容 |
| Actions `Validate plugin index` 失败 | 索引违反 Format 1、测试失败、锁文件不一致 | 本地 `npm ci && npm test && npm run validate` 重现并修复后提交 |
| 页面更新慢 | Pages 重新构建/CDN 缓存 | 查最新构建提交与线上 Last-Modified，稍等重试 |

## 12. 安全边界与上线检查清单

- [x] 本地项目独立 Git 仓库，分支 `main`，`.gitignore` 排除依赖/环境密钥。
- [x] 官方 `0.3.0-rc.3` 校验器锁定版本，本地测试通过，CI 通过。
- [x] `index.json` 是合法 Format 1；当前为空索引，没有发布虚构样例。
- [x] 仓库公开：<https://github.com/Moxuan2025/dsh-plugin-index>。
- [x] Pages：`main` 分支 `/` 根目录、HTTPS、状态 `built`。
- [x] 线上索引 `<https://moxuan2025.github.io/dsh-plugin-index/index.json>` 直接 200 JSON，无重定向。
- [ ] 已加入至少一个真实且经过安装验证的自定义插件（待提供真实插件后完成）。
- [ ] 已在 DSH desktop profile 的「发现 → 添加索引源」填写线上 URL（按需操作）。

安全提醒：

- GitHub Pages 是公开的，索引、图标和提交历史任何人可读。不要放内部地址、密钥、个人隐私或无权公开的资料。
- 不要在他人的索引里安装来源不明的包；只收录自己控制或审计过的插件，并核对 npm scope/registry、Git 仓库、commit。
- 索引是第三方内容，DSH 只做格式与兼容性处理，不担保代码安全、不验证作者/标题/下载真实性。
- 索引文件、测试和文档可以公开；SSH 私钥和 gh 登录 Token 永远不能进入仓库或工作区文档。

至此，一条从本地索引 → 官方校验 → Git 提交 → GitHub Pages → DSH 发现的静态、低维护发布链路已经跑通。下一步只需要把真实插件的版本信息加入 `plugins` 数组。
