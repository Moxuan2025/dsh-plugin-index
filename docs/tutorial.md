# dsh-plugin-index 使用教程

**怎么用我们的索引下载安装插件，以及怎么把自己的插件上传收录。**

本索引已发布在 GitHub Pages，不需要你搭建服务器、运行生成器或修改 DSH 源码。

- 索引地址：<https://moxuan2025.github.io/dsh-plugin-index/index.json>
- 项目主页：<https://github.com/Moxuan2025/dsh-plugin-index>
- 适用环境：DSH `0.3.0-rc.3`（桌面版 `desktop` profile），已启用实验性自定义插件索引

> **当前状态说明：** 索引已开始收录真实插件，首个条目是 **建豪桌面宠物 `dsh-jianhao-deskpet@0.1.0`**（Git 来源，仅 Windows，需要 Python 3.10+ 与 Pillow）。下面按普通用户和插件作者两种角色说明完整用法。

## 目录

- [一、先分清三件事](#一先分清三件事)
- [二、下载安装：普通用户怎么用](#二下载安装普通用户怎么用)
- [三、上传收录：插件作者怎么提交](#三上传收录插件作者怎么提交)
- [四、上传后会发生什么](#四上传后会发生什么)
- [五、更新、下架与常见问题](#五更新下架与常见问题)
- [六、安全注意事项](#六安全注意事项)

---

## 一、先分清三件事

| 名称 | 是什么 | 谁负责 |
|---|---|---|
| **我们的索引** | GitHub 仓库里的一份 `index.json` 和图标，只记录插件名称、简介、版本和下载来源 | 已由项目维护者搭建并托管在 GitHub Pages |
| **插件包** | 真正能安装的 DSH 插件代码 | 插件作者发布到 npm，或放在公开 Git 仓库的某个提交里 |
| **DSH 插件市场** | 读取索引、展示卡片并下载安装插件的客户端 | DSH 自带「发现」页面 |

把插件想象成手机应用，本索引就是一张**应用商店目录**：目录里登记应用的名称、图标和下载地址，真正的应用安装包仍放在 npm 或 GitHub。往索引「上传」的是**收录信息与图标**，不是把插件代码上传到索引仓库里。

---

## 二、下载安装：普通用户怎么用

### 1. 确认 DSH 已有「发现」标签

打开 DSH → 左侧**插件**页面。本机已启用实验性插件市场，能看到**发现**标签，不需要再安装别的东西。

如果看不到：在插件页找到实验性的**自定义插件索引**（官方包名 `@deepseek-ai/dsh-experimental-plugin-market-bundle`）并启用。它是 DSH 的功能，不是从我们这里下载的插件。

### 2. 添加我们的索引源

1. 进入**插件 → 发现**。
2. 找到**添加索引源**（或同义的添加按钮）。
3. 粘贴下面这一整行，注意结尾必须有 `/index.json`：

   ```text
   https://moxuan2025.github.io/dsh-plugin-index/index.json
   ```

4. 保存。

注意：

- 不要只填 `https://moxuan2025.github.io/dsh-plugin-index/`，目录地址可能发生跳转，DSH 不会跟随重定向，会报索引源失败。
- 不要加空格、中文标点、`?xxx` 或 `#xxx`。
- 索引源保存在当前 DSH profile。你在桌面版 `desktop` 添加后，其他 profile 不会自动共享，需要分别添加。
- 添加成功后，索引本身已加载；再到「发现」里刷新或浏览已收录的插件。若列表为空，先确认线上 `index.json` 的 `plugins` 是否已有条目。

### 3. 挑选插件

有插件后，在**发现**页面可以：

- 浏览全部收录插件；
- 用名称、简介、关键词搜索；
- 点开卡片查看标题、作者、图标、简介、可用版本和兼容性；
- 选择与你的 DSH 兼容的版本。若索引声明了 `engines.dsh`，不兼容的版本不会作为默认推荐。

我们只提供目录展示；卡片出现不代表 DSH 官方推荐，也不代表插件绝对安全，安装前请看作者与来源。

### 4. 下载并安装

1. 在插件卡片上点击**安装**。
2. 看确认框里的安装来源：
   - npm 来源：会安装 `包名@精确版本`，从 npm 注册表下载；
   - Git 来源：会从指定的 GitHub 仓库 commit 下载，并进入声明的子目录，可理解为：

     ```text
     git+https://github.com/作者/仓库.git#完整commit&path:/包所在子目录
     ```

3. 确认后 DSH 会调用插件管理器自动下载依赖并安装到当前 profile。你**不需要**自己解压、复制到 `node_modules` 或手工执行 pnpm。
4. 等安装完成，在插件页的已安装列表确认插件名称、版本和启用状态。按插件需要重启 DSH 或直接新开一个会话体验。

例如：社区已有工具类插件 `dsh-readprune`；如果作者把它的真实版本上传到我们的索引并审核通过，你只需要在「发现」点安装，不必关心它内部的工具或依赖。这里只是举例说明体验，不代表本索引目前已收录它。

### 5. 安装后怎么用

每个插件能力不同，以它的卡片详情或作者文档为准。插件安装并启用后，通常在新会话里会自动出现它提供的工具、命令或界面。例如工具类插件可能让模型多出新的工具；若旧会话没有立即出现新界面，可以新开一个会话。

### 6. 更新与卸载

- **更新**：作者上传新版本并发布到索引后，回到插件页查看更新提示，按界面操作即可。Git 来源若不是同一仓库、同一路径的更晚提交，可能不会显示为可更新，需要卸载后重装。
- **卸载**：在 DSH 插件管理页对已装插件选择卸载/移除；不需要改索引，也不需要手动删 `node_modules`。
- **删除索引源**：只是让「发现」不再显示我们的目录，不会自动卸载已经装好的插件。

---

## 三、上传收录：插件作者怎么提交

### 1. 上传前先准备好真实插件

我们的索引不托管插件安装包。想收录前，先满足其一：

**方式 A：已发布到 npm**

- 包已经 `npm publish`，是真实可安装的 DSH 插件；
- 知道精确版本号，例如 `0.1.0`、`1.2.3`；
- 知道该版本的发布时间；
- 包名必须是真实 npm 包名，已经发布的版本不能拿测试假名占位。

**方式 B：公开 Git 仓库**

- npm 尚未发布也可以，但仓库必须公开可访问；
- 已经有一次确定的提交，并准备好完整 **40 位小写 commit SHA**；
- 如果插件在 monorepo 子目录中，知道相对路径，例如 `packages/my-plugin`，且该目录有插件自己的 `package.json`；
- 该提交的代码是真正完整、可安装的，不是仍在频繁变动却未验证的草稿。

同时准备：

- 标题和一句话简介（英文必填，中文推荐）；
- 可公开的作者名、项目主页/仓库链接；
- 图标（推荐）：你有权发布的 SVG 或 PNG，放在本仓库 `icons/` 下；
- 插件实际测试支持的 DSH 范围。

> 我们的仓库不接收任意附件、安装包二进制或未公开的公司内部资料。DSH 插件源码可以另外在自己的仓库托管。

### 2. 获取要填的真实信息

**npm 版本与发布时间：**

在 PowerShell 里可查询：

```powershell
$name = '你的npm包名'
$meta = Invoke-RestMethod "https://registry.npmjs.org/$($name.Replace('/','%2F'))"
$meta.'dist-tags'.latest
$version = $meta.'dist-tags'.latest
$meta.time.$version
[DateTimeOffset]::Parse($meta.time.$version).ToUnixTimeSeconds()
```

最后输出的整数就是索引的 `publishTimestamp`。例如发布页面显示 `2026-12-24T10:00:00Z`，换算成 Unix 秒填写，**不是毫秒，也不是日期字符串**。

**Git commit：**

```powershell
git rev-parse HEAD
```

复制输出的 **40 位小写十六进制字符**。不要写 `main`、Tag 或前七位短 SHA。

### 3. 准备插件条目

索引文件是仓库里的 `index.json`。它现在的 `plugins` 是空数组，你要把自己的插件对象加进去。

#### npm 插件模板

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

#### Git 插件模板

```json
{
  "name": "your-plugin-package-name",
  "title": { "en": "Your Git Plugin", "zh": "你的 Git 插件" },
  "description": { "en": "What it does.", "zh": "它做什么。" },
  "icon": "icons/your-plugin.svg",
  "author": "your-github-username",
  "versions": [
    {
      "version": "0.2.0",
      "publishTimestamp": 1798243200,
      "source": {
        "type": "git",
        "url": "https://github.com/your-github-username/your-plugin",
        "commit": "0123456789abcdef0123456789abcdef01234567",
        "path": "packages/your-plugin"
      },
      "engines": { "dsh": ">=0.3.0-rc.3 <0.4.0" }
    }
  ]
}
```

上面的包名、链接、时间戳和 commit 都是**格式占位示例**，上传时必须换成你自己的真实值。如果插件直接在仓库根目录，Git 模板中的 `path` 可以省略。

### 4. 上传时最常填错的字段

| 字段 | 正确写法 | 常见错误 |
|---|---|---|
| `name` | 真实 npm 包名，索引内不能重复 | 写成中文标题或与包名不一致 |
| `version` | 精确 SemVer，如 `0.1.0` | `v0.1.0`、`^0.1.0`、`latest` |
| `publishTimestamp` | 发布时的 Unix **秒**，整数 | 漏写、写日期字符串、写毫秒 |
| `source.type: "npm"` | DSH 从 npm 下载该精确版本 | 包根本没发布就写 npm 来源 |
| Git `source.url` | `https://github.com/owner/repo` | 写成 `git+https://...`（这是安装时 DSH 自己生成的格式）；带账号密码、`?`、`#` |
| Git `commit` | 40 位小写 SHA | 写 `main`、短 SHA、大写 |
| Git `path` | 相对路径如 `packages/foo` | 前导 `/`、反斜杠、`..` |
| `icon` | 相对本索引的 `icons/xxx.svg`，并真实上传该文件 | 写本地路径 `C:\...` 或引用不存在的文件 |
| `engines.dsh` | 你实际支持的范围，例如 `>=0.3.0-rc.3 <0.4.0` | 写 `>=0.3.0 <0.4.0` 却声称兼容预发布 `0.3.0-rc.3`；实际并不匹配 |

`engines.dsh` 的预发布细节：`>=0.3.0-rc.3 <0.4.0` 包含当前 `0.3.0-rc.3`；`>=0.3.0 <0.4.0` 只覆盖正式版 `0.3.0` 及以上，不包含 rc 预发布版。请按插件真实测试情况填写，不要为了上架虚假扩大范围。

### 5. 选择上传方式

仓库所有者为 **Moxuan2025**。其他人没有直接写权限，需要 **Fork + Pull Request**；仓库所有者可以直接提交到 `main`。

#### 方式一：全程在 GitHub 网页上传（适合不熟悉 Git 的作者）

1. 登录 GitHub，打开 <https://github.com/Moxuan2025/dsh-plugin-index>，点右上角 **Fork**，创建自己的副本。
2. 在你的 fork 中进入 `icons/` → **Add file → Upload files**，上传图标文件，提交到你的 `main`。没有图标可跳过，但推荐提供。
3. 回到你的 fork 根目录，点开 `index.json` → 铅笔图标 **Edit**。
4. 把插件对象加入 `"plugins": [ … ]` 数组。只有一项时形如：

   ```json
   "plugins": [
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
   ]
   ```

   再添加第二个插件时，用英文逗号分隔两个 `{ ... }` 对象。注意保持 JSON 合法：不能有注释、尾随逗号，字符串必须用双引号。
5. 页面底部填写提交说明，例如 `Add my-plugin to index`，选择提交到你的 fork 的 `main`。
6. 打开你的 fork 首页，点 **Contribute → Open pull request**（或进入原仓库 Pull requests → New pull request，比较 `Moxuan2025:main` 与你的 `main`），填写标题和说明后创建 PR。
7. 等待自动校验与维护者审核。需要修改时直接继续往你的 fork `main` 提交，PR 会自动更新。

#### 方式二：本地编辑后提交 PR（推荐，方便本地校验）

先在 GitHub 网页把 `Moxuan2025/dsh-plugin-index` Fork 到自己的账号，然后把**自己的 fork** 克隆到本地（把 `<你的GitHub用户名>` 换成真实用户名）：

```powershell
git clone https://github.com/<你的GitHub用户名>/dsh-plugin-index.git
Set-Location dsh-plugin-index
git checkout -b add-my-plugin
```

1. 把图标放到 `icons/`。
2. 编辑 `index.json`，添加插件对象。
3. 安装锁定依赖并验证：

   ```powershell
   npm ci
   npm test
   npm run validate
   ```

   看到 `OK format-1` 且测试全部通过才提交。`npm run validate` 会列出根据你的条目生成的安装 spec。
4. 提交并推送自己的分支：

   ```powershell
   git add index.json icons/
   git commit -m "Add my-plugin to index"
   git push -u origin add-my-plugin
   ```

5. 到 GitHub 上从你的 fork 分支 `add-my-plugin` 向原仓库 `Moxuan2025/dsh-plugin-index:main` 发起 Pull Request。

#### 方式三：仓库所有者直接发布

只有拥有写权限的维护者（仓库所有者 `Moxuan2025`）可以跳过 Fork：

```powershell
npm ci
npm test
npm run validate
git add index.json icons/
git commit -m "Add my-plugin to index"
git push origin main
```

推送后等待自动校验与 Pages 发布。

### 6. 上传后的审核标准

维护者至少会检查：

- JSON 通过官方格式校验，自动测试通过；
- 插件确实是 DSH 可安装的包，版本或 commit 真实可达；
- 标题、简介、作者、仓库链接真实且无明显误导；
- 图标存在、格式正常、没有侵权或不当内容；
- 不包含恶意行为线索、窃取凭据、隐藏安装脚本等风险；
- 不在索引里放广告、无关内容或虚构条目。

审核通过后合并即发布；有问题会在 PR 中留言。是否收录由维护者决定，不保证所有提交都被接受。

---

## 四、上传后会发生什么

```text
作者提交 PR / 维护者 push 到 main
            │
            ▼
GitHub Actions 自动执行 npm ci、npm test、npm run validate
            │ 通过并合并
            ▼
GitHub Pages 重新生成并部署静态 index.json 与 icons/
            │ 通常几十秒，CDN 缓存可能更久
            ▼
用户 DSH「发现」刷新后看到新卡片 → 点击安装 → DSH 从 npm/Git 下载
```

上传后可以这样确认线上已经生效：

```powershell
# 查看校验和 Pages 工作流
gh run list -R Moxuan2025/dsh-plugin-index --limit 5

# 查看线上索引里的插件名和版本
$index = Invoke-RestMethod 'https://moxuan2025.github.io/dsh-plugin-index/index.json'
$index.plugins | Select-Object name, @{n='versions';e={$_.versions.version -join ', '}}
```

也可以直接浏览器打开索引 URL，或用 PowerShell 请求确认。

发布需要时间，不要刚点完合并就反复重装；先确认 Pages 工作流和线上 JSON 已包含你的插件。

---

## 五、更新、下架与常见问题

### 我是作者，发布了新版本怎么更新？

- **npm 插件**：仍在原插件对象的 `versions` 数组中加入新版本；建议保留旧版本条目以便回退。每个版本写自己的 `version`、新 `publishTimestamp` 和 `engines.dsh`，重新提 PR 或由维护者提交推送。
- **Git 插件**：为新版本添加新条目，`version` 更新，`commit` 指向新的完整 SHA，`path` 按需要填写。不要偷偷修改旧版本的 commit 冒充旧版。
- 改了图标：上传新图标文件并提交 PR；若更换文件名，记得同步更新 `icon`。
- 合并并完成 Pages 部署后，用户回到「发现」获取新版。

### 想下架自己的插件怎么办？

在 GitHub 提 Issue 或 PR 联系维护者：从 `index.json` 删除对应插件对象（或该版本），说明下架原因。合并发布后，新用户看不到；**索引下架不会自动卸载已安装用户的本地副本**，他们仍需在 DSH 中自行卸载插件。

### 普通用户常见问题

| 现象 | 可能原因 | 解决办法 |
|---|---|---|
| 添加索引成功但列表为空 | 线上索引还没有条目、Pages 未更新完或页面缓存未刷新 | 在浏览器打开上面的索引 URL，查看 `plugins` 是否非空并稍后刷新「发现」 |
| 提示索引源失败 / `fetch-failed` / `invalid-index` | URL 少了 `/index.json`、多了空格或标点、网络问题、Pages 尚未就绪 | 精确复制本文开头 URL；浏览器直接打开确认能显示 JSON；稍后重试 |
| 卡片出现但点安装失败 | 作者填的 npm 版本不存在、Git commit/子目录不可访问、包自身依赖安装失败、网络/权限问题 | 将错误反馈给作者或索引维护者；不要以为卡片出现就一定可装 |
| 提示不兼容 | 版本 `engines.dsh` 不包含你的 DSH 版本，或插件自身限制 | 更新 DSH 或选择兼容版本；请作者补充实际支持范围 |
| 找不到刚上传的插件 | Pages 还在构建、CDN 缓存、DSH 缓存或加错 profile | 查 Actions/线上 JSON；确认 desktop；稍后刷新「发现」 |
| 想要旧版本 | DSH 通常默认推荐最高兼容稳定版 | 与作者/维护者确认旧版本仍列入 `versions`，不要自行改源 |

### 上传者常见报错

| 报错/失败 | 直接原因 | 修复 |
|---|---|---|
| `$.plugins[…]` 路径报错 | JSON 语法或字段违反 Format 1 | 按报错路径修正，重新跑 `npm run validate` |
| `publishTimestamp must be an integer…` | 漏写、ISO 字符串或毫秒 | 填 Unix 秒整数 |
| `must use https:` / `must be a canonical URL` | Git `source.url` 写了 `git+` 或非规范 URL | 只写 `https://github.com/owner/repo` |
| `commit must be a lowercase 40-hex-digit commit SHA` | commit 非完整小写 SHA | `git rev-parse HEAD` 重新取 |
| `icon` 报错或图片不显示 | 路径、来源不对或文件没上传 | 用 `icons/…` 相对路径，上传真实文件，线上检查 |
| Actions 校验失败 | 本地没过或锁文件不一致 | 本地 `npm ci && npm test && npm run validate` 再提交 |

---

## 六、安全注意事项

- **用户**：只安装你信任的插件。卡片上的名称和图标由上传者填写，DSH 只校验格式，不会担保插件行为。留意权限、网络访问、脚本和作者信誉；涉及凭据的插件尤其谨慎。
- **作者**：只上传你有权公开的代码、描述、链接和图标；不要泄露用户数据、密钥、Token、内部地址。npm/Git 安装包的实际安全由作者和维护者负责，索引收录不是安全认证。
- **所有人**：公开索引和 GitHub 仓库任何人可见；私钥、API Key、密码不要写进条目、Issue、PR 或截图。
- 发现恶意、侵权或失效条目，请通过仓库 Issues 联系维护者处理。

一句话总结：**用户只需添加一次索引源，在「发现」里点安装；作者先把插件发布到 npm 或公开 Git 仓库，再通过 Fork + PR 把自己的收录条目和图标上传到本仓库，合并上线后即可被下载安装。**
