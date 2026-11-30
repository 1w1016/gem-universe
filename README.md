# G.E.M. 声音宇宙

一个无第三方依赖的邓紫棋作品档案馆。首页包含个人简介与专辑时间线，曲库收录 90 条作品元数据，并支持本地音频播放、LRC 歌词同步、收藏、自定义曲目与数据备份。

## 启动

直接双击 `index.html` 即可使用。若需要更稳定的浏览器本地存储环境，也可以在项目目录运行：

```powershell
node server.js
```

然后访问 `http://127.0.0.1:4173`。

## 发布到 GitHub Pages

仓库已包含 `.github/workflows/pages.yml`。将项目推送到 GitHub 的 `main` 分支后，在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。之后每次推送都会自动部署。

以用户名 `YOUR_NAME`、仓库名 `gem-universe` 为例，发布地址为：

```text
https://YOUR_NAME.github.io/gem-universe/
```

## 使用方式

- 点击曲目的“绑定音频”，选择自己拥有使用权的 MP3、M4A、WAV 等本地文件。
- 点击“词”打开歌词面板，可粘贴文本或 LRC，也可导入 `.lrc` / `.txt` 文件。
- LRC 时间标签示例：`[00:12.00]第一句歌词`。
- 点击“添加曲目”可以继续补充曲库，修改会保存在当前浏览器。
- 页脚可以导出自定义曲目、歌词和收藏；音频文件不包含在 JSON 备份中。

## 维护曲库

默认曲库位于 `data/songs.js`。每条数据依次为：

```js
["唯一标识", "歌曲名", 年份, "专辑 / 出处", "类型", ["关键词"], "补充说明"]
```

不同地区、实体版与数字版的曲目表可能存在差异，因此这里的“全部曲目”是可扩展的整理版索引，并非官方发行目录。

## 版权说明

项目不内置或分发商业录音及未经授权的完整歌词。音频与歌词仅通过用户导入，并存储在其浏览器的 IndexedDB / localStorage 中。歌曲名称、录音与歌词版权归相关权利人所有。

## 检查

```powershell
node --check app.js
node --check data/songs.js
node --check server.js
```

浏览器烟雾测试覆盖曲库渲染、搜索、筛选、LRC 保存、本地音频绑定、播放器切换、网格视图与 390px 移动端布局。测试脚本位于 `tests/browser-smoke.js`。
