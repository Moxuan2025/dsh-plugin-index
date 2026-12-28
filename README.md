# dsh-plugin-index

个人 DeepSeek Harness（DSH）插件索引。索引是一份静态的 **Format 1 UTF-8 JSON**，通过 GitHub Pages 发布后，DSH 的「发现」标签页可以直接读取。

> 面向使用者和插件作者的教程见 **[docs/tutorial.md](docs/tutorial.md)**：如何添加索引源、搜索并安装插件，以及如何上传/提交自己的插件、更新和下架。

> 当前状态：已收录首个真实插件 **`dsh-jianhao-deskpet@0.1.0`（建豪桌面宠物）**，来源为公开 Git 仓库的固定 commit。测试夹具里的示例包没有发布，也**不会**出现在正式索引中。
>
> GitHub 仓库：<https://github.com/Moxuan2025/dsh-plugin-index> · Pages 索引 URL：<https://moxuan2025.github.io/dsh-plugin-index/index.json>

## 项目结构

```text
dsh-plugin-index/
├── index.json                  # 唯一必需文件：DSH 读取的 Format 1 索引
├── icons/                      # 插件卡片图标；先放 README/.gitkeep，接入插件时加真实图标
├── scripts/
│   └── validate-index.mjs      # 用官方校验器验证索引并预览安装 spec
├── tests/
│   ├── index.test.mjs          # 正式索引与格式规则测试
│   └── fixtures/format1-examples.json  # 仅测试：npm 来源 + Git monorepo 子目录来源
├── .github/workflows/
│   └── validate-index.yml      # push/PR 时自动跑测试和校验
├── .nojekyll                   # 告诉 GitHub Pages 原样提供静态文件
├── package.json / package-lock.json
└── .gitignore
```

`plugins.txt` 自动生成器目前未启用：初始阶段直接手工维护 `index.json`，CI 只做验证。这样不会引入未经验证的包元数据或虚构条目。

## 本地使用

要求 Node.js 22+（本机用 Node 24 验证）。

```bash
npm ci
npm test
npm run validate
```

也可以指定文件和实际索引 URL：

```bash
node scripts/validate-index.mjs index.json https://moxuan2025.github.io/dsh-plugin-index/index.json
```

校验器固定为 `@deepseek-ai/dsh-plugin-market-index@0.3.0-rc.3`，与目标 DSH 版本一致。不要只跑 `JSON.parse`：官方解析器还检查包名、SemVer、发布时间戳、Git URL/commit、图标和声明引用。

## Format 1 关键规则

以下规则来自已安装版本对应的官方校验器源码，而不是对示例的猜测。

- 根对象必须有 `format: 1`、`title`、`plugins` 数组；`plugins` 可以为空。`description` 可选。
- `title` / `description` 可以是字符串，或键为小写语言 ID 的对象；只要对象形式，就必须包含 `en`。中文用 `zh`。
- `plugins[].name` 是合法的 npm 包名，在索引内唯一。`title`、`description`、`icon`、`author`、`homepage`、`repository`、`metadata` 可选。
- `versions` 必须是非空数组，每个版本包含：
  - `version`：精确 SemVer，例如 `0.1.0`；同一插件内不得重复；
  - `publishTimestamp`：**必填整数**，该版本发布时间的 Unix 秒（不是毫秒）。这是示例方案容易漏掉的字段；
  - `source`：安装来源；
  - `engines`：对象，用 `engines.dsh` 声明实际支持的 DSH 范围。本机是预发布版 `0.3.0-rc.3`；DSH 兼容检查虽然允许预发布参与匹配，但 `>=0.3.0 <0.4.0` 的下界仍高于 `0.3.0-rc.3`，会判为不兼容。要以当前版本实测为准时写 `{"dsh": ">=0.3.0-rc.3 <0.4.0"}`；只支持正式版则写 `>=0.3.0 <0.4.0`，不要两种混用。版本列表建议按 SemVer 从高到低排列。
- `source.type: "npm"`：DSH 安装 `包名@版本`，例如 `dsh-readprune@0.6.1`。可选 `source.registry` 必须是绝对 http(s) 注册表 URL。
- `source.type: "git"`：
  - `source.url` 必须是**规范的 `https://` 仓库地址**，不能带 `git+` 前缀、凭据、查询串或片段，例如 `https://github.com/owner/monorepo`；
  - `source.commit` 必须是**小写 40 位十六进制 SHA**，不能是分支、Tag 或短 SHA；
  - `source.path` 可选，是仓库内的相对 POSIX 目录，例如 `packages/my-plugin`，不带前导 `/`、不用 `..`。
  - DSH 安装时会自行生成 `git+https://…git#<commit>&path:/packages/my-plugin`；`git+…` 是安装输出，不是写进 `source.url` 的值。
- 相对 `icon`（如 `icons/my-plugin.svg`）在 HTTP(S) 索引中相对 `index.json` 的 URL 解析；必须是同源或 HTTPS 地址。图标文件应真实存在且有权发布。
- `metadata` 可省略。若声明 `category` / `labels` / `sortKeys` 并把它们用在插件上，必须先在根 `metadata` 的对应映射中声明。未定义字段会被校验器忽略并丢弃。

可运行的对照样例见 [tests/fixtures/format1-examples.json](tests/fixtures/format1-examples.json)，它同时展示 npm 包和 Git monorepo 子目录，但**仅用于测试**。

### 添加一个真实 npm 插件

在 `plugins` 数组里加一项，并使用真实的发布信息：

```json
{
  "name": "your-plugin-package-name",
  "title": { "en": "Your Plugin", "zh": "你的插件" },
  "description": { "en": "What it does.", "zh": "它做什么。" },
  "icon": "icons/your-plugin.svg",
  "author": "your-github-username",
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

把示例时间戳、名称、作者、图标换成真实值；如果版本尚未发布到 npm，不要伪造 npm 条目。Git 来源同样必须指向真实存在的仓库、commit 和子目录。

## 发布到 GitHub Pages

1. 在 GitHub 创建仓库 `dsh-plugin-index`，默认分支 `main`。
2. 推送本仓库。`.github/workflows/validate-index.yml` 会自动跑测试和格式校验。
3. 仓库 **Settings → Pages → Build and deployment**：Source 选 **Deploy from a branch**，Branch 选 `main`，目录选 `/ (root)`，保存。
4. 发布地址形如：

   ```text
   https://moxuan2025.github.io/dsh-plugin-index/index.json
   ```

5. **DSH 里必须填带 `/index.json` 的完整文件 URL。** 目录地址可能返回 301，而 DSH 抓取索引时不跟随重定向。也不要附加查询串、片段或用户名密码。

如用自定义域名，按 GitHub Pages 要求添加 `CNAME` 并把域名 DNS 指向 GitHub；本仓库目前不绑定自定义域名。

## 在 DSH 里接入

目标环境：DSH `0.3.0-rc.3`，`desktop` profile，`@deepseek-ai/dsh-experimental-plugin-market-bundle` 已随配置启用。

1. 打开 DSH **插件** 页面，确认实验性区域的**自定义插件索引**开启，能看到**发现**标签页。
2. 在**发现 → 添加索引源**粘贴上面的完整 `index.json` URL 并保存。
3. 索引源按 profile 保存；在 `desktop` 添加的不会自动出现在别的 profile。
4. 当前正式索引已收录 `dsh-jianhao-deskpet@0.1.0`（仅 Windows，需要 Python 3.10+ 与 Pillow）。添加真实条目、提交推送并等 Pages 更新后，新卡片才会出现。

索引是第三方内容。DSH 校验格式但不为标题、作者、图标背书；安装前核对来源与实际 npm 包/Git commit，只添加可信索引，不把测试夹具复制进正式索引。

## 当前验证

- `npm test`：3 项测试全部通过。
- `npm run validate`：正式 `index.json` 通过 Format 1 校验。
- 测试证明：完整的 npm 条目通过；带 40 位 commit 和 `path` 的 Git monorepo 条目通过；缺少 `publishTimestamp`、使用 `git+https` 前缀或短 SHA 的条目被官方校验器拒绝。
- 兼容范围测试：`>=0.3.0-rc.3 <0.4.0` 在本机 `0.3.0-rc.3` 上通过 SemVer 检查；`>=0.3.0 <0.4.0` 不包含该预发布版本，只适用于正式版 `0.3.0` 及以上。
- GitHub Actions 与线上 Pages 的实际状态以仓库 Actions 页面及索引 URL 的 HTTP 响应为准。
