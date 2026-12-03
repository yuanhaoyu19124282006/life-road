# Career Journey

个人成长叙事的独立交互实验 V0.1。包含三维卡片隧道和二维时间线，使用相同的六个示例章节。所有文字均为叙事占位内容。

## 运行

使用 Node.js 22.12+ 和 npm。

```sh
npm ci
npm run dev
```

在运行服务的电脑上访问 `http://localhost:3000/lab/card-tunnel`。根路径也可访问实验。开发服务器监听 `0.0.0.0:3000`，端口占用时会明确报错。

云机器的 localhost 仅在云机器内部可达。在 Codex 环境设置的 HTTP Previews 中添加 3000 端口并应用到当前任务，随后使用平台提供的地址并追加 `/lab/card-tunnel`。

## 检查

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

已有 Chromium 的云机器可以复用系统浏览器。

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm test
```

测试会在必要时启动开发服务器。报告及截图写入已忽略的 `playwright-report/` 和 `test-results/`。

`npm run preview` 在 3000 端口预览构建产物，运行前停止占用该端口的开发服务。

## 内容与参数

- `src/data/chapters.ts` 管理标题、中英文内容、思考提示、可选时间标签与图片。
- `src/journeyConfig.ts` 管理卡片尺寸、纵深、透视、滚动速度、阅读区间和平滑程度。
- `docs/experiments/card-tunnel.md` 记录设计、技术机制、验收范围与迁移方法。

当前仓库从空仓库开始建立。实验基线为 `experiment/card-tunnel-base` 的空提交，开发分支为 `experiment/card-tunnel-v01`。
