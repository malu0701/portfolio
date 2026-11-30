# 马潞 · 个人设计作品集

包含游戏视觉、文创、品牌、插画和 UI 设计五个方向，提供完整项目详情和悬空寺纸雕灯视频。

## 本地运行

使用 Node.js 24，在此目录打开终端：

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。生成可部署的静态站点：

```sh
npm run build
npm run preview
```

## GitHub Pages

推送到 `main` 后，GitHub Actions 会自动构建并部署网站。仓库的 Settings → Pages 发布来源使用 GitHub Actions。

预期网址：<https://malu0701.github.io/portfolio/>

默认构建可部署到域名根目录。部署到子目录时设置 `SITE_BASE_PATH`，例如 `/portfolio/`。构建结果在 `dist/`，并为每个项目生成可直接访问的独立页面。

## 内容

- `src/`：页面、动效、项目目录和样式。
- `public/images/`：作品图片和封面。
- `public/videos/xuankong-paper-lamp.mp4`：悬空寺纸雕灯项目视频。
- `.github/workflows/deploy.yml`：自动部署配置。

作品和媒体版权归原权利人所有。
