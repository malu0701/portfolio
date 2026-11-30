# 马潞 · 个人设计作品集

包含游戏视觉、文创、品牌、插画和 UI 设计五个方向，提供完整项目详情和悬空寺纸雕灯视频。

## 本地运行

使用 Node.js 24，在此目录打开终端：

```sh
npm ci
node scripts/restore-media.mjs
npm run dev
```

打开终端显示的本地地址。生成可部署的静态站点：

```sh
npm run build
npm run preview
```

## GitHub Pages

推送到 `main` 后，GitHub Actions 会自动构建并部署网站。仓库的 Settings → Pages 发布来源使用 GitHub Actions。

全部 102 个原始图片、字体和视频以确定性压缩包的分片保存在仓库的 `media-archive/` 中。发布时从这些本地分片恢复完整素材，不依赖其他网站下载。恢复程序依次校验分片和完整压缩包的 SHA256，再校验每个原始文件的 Git Blob SHA1；最终网站包含完整媒体文件。

预期网址：<https://malu0701.github.io/portfolio/>

默认构建可部署到域名根目录。部署到子目录时设置 `SITE_BASE_PATH`，例如 `/portfolio/`。构建结果在 `dist/`，并为每个项目生成可直接访问的独立页面。

## 内容

- `src/`：页面、动效、项目目录和样式。
- `media-archive/`：完整原始素材的压缩分片及校验清单。
- `scripts/restore-media.mjs`：从仓库分片恢复并校验全部原始素材。
- `public/images/`：作品图片和封面。
- `public/videos/xuankong-paper-lamp.mp4`：悬空寺纸雕灯项目视频。
- `.github/workflows/deploy.yml`：自动部署配置。

作品和媒体版权归原权利人所有。
