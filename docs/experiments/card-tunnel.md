# Career Journey · Card Tunnel V0.1

## 实验目标

用三维纵深、镜头推进与可逆滚动表达成长过程。提供 Immersive Journey 与 Classic Timeline 两种模式，以同一份内容比较空间体验和阅读效率。

六章分别为 The Beginning / 起点、Exploration / 探索、Building / 实践、Product Thinking / 产品思考、AI & Agents / AI 与智能体、What's Next / 未来方向。文字仅用于叙事验证。具体职业定位与经历需要本人确认后替换。

## 仓库检查

开发前本地工作区和 GitHub 远程均为空，远程没有 main 或其他分支。没有 README.md、AGENTS.md、HANDOFF.md、INSPIRATION_HANDOFF.md、既有路由、测试或页面。因此使用 React、TypeScript 和 Vite 建立最小应用，并新增本文档与 README。

实验入口为 `/lab/card-tunnel`，根路径兼容访问。其他路径展示返回实验入口的提示页。正式站迁移时需要通过已有路由挂载。

## 参考与素材来源

用户指定的参考为 MotionSites Card Tunnel。2026-12-03 请求该链接时，云环境网络代理在 CONNECT 阶段返回 HTTP 403。实际视觉、动画、源码及公开提示词均未取得。本实验根据需求中的空间目标独立实现，参考网站只记录为创意来源。[参考网址](https://motionsites.ai/?prompt=card-tunnel)

六幅几何构图均由本项目的 CSS 形状、渐变与阴影构建，分别使用门洞、轨道球体、台阶、圆环、协作球体与开放门框表达章节主题。没有引用参考站的源码、品牌素材或图片。

字体为 DM Sans 与 Instrument Serif，通过 Fontsource npm 包随构建本地分发，无需向外部字体 CDN 发请求。字体遵循各包内的 SIL Open Font License。可在 `node_modules/@fontsource/*/LICENSE` 查看授权。

## 技术方案

React 组织页面、模式与章节状态，TypeScript 定义内容接口。CSS `perspective`、`transform-style: preserve-3d` 与 `translate3d` 构建空间。原生 `scroll` 事件只读取目标进度，`requestAnimationFrame` 更新卡片变换。

六张卡片和少量空间框架的场景适合 DOM 与 CSS 3D。内容仍是语义化 HTML，便于键盘访问、屏幕阅读器和时间线复用。运行时依赖仅包含 React、React DOM 与本地字体。

## 动画与交互

1. 页面真实高度为视口高度乘以 `1 + (章节数 - 1) × scrollScreensPerChapter / cameraSpeed`。
2. 原生页面滚动位置连续映射到 `0 … 章节数 - 1` 的目标进度。没有取消 wheel/touch 默认事件，也没有替换浏览器滚动。
3. 平滑系数使用 `1 - exp(-deltaTime / smoothingMs)`，使不同刷新率下的响应接近一致。静止后停止申请帧。
4. `cameraPosition` 在每章附近保留低速阅读区间，中段使用 smoothstep 连接。它保持连续且单调，因此反向滚动沿相同路径回退。
5. 第 i 张卡片的 Z 位置为 `-(i - camera) × cardSpacing`。奇偶章节左右交错，远处卡片上下错位。近处卡片经过焦点区域后放大、淡出，在穿过透视奇点前隐藏。
6. 距离控制远处透明度，旋转和地面网格强化消失点。鼠标视差只对场景整体产生几像素的位移。
7. 底部章节按钮通过原生 `scrollTo` 跳转到对应阅读区，标记当前章节，并展示总进度。跳转过程中场景仍连续插值。
8. “跳过动画”切换为完整时间线，并把键盘焦点交给时间线标题。模式切换回到起点，便于两种方案从相同位置比较。

## 无障碍与响应式

- 宽度不超过 760px、高度不超过 560px，或启用 `prefers-reduced-motion` 时，使用完整二维时间线。三维切换按钮禁用，并显示原因提示。
- 媒体偏好变化会即时生效，移除三维组件时清理帧任务和监听器。
- 保留 PageDown、Home、End 等浏览器原生键盘滚动。所有按钮与链接有可见焦点样式。
- 当前章节使用轻量 `aria-live` 提示，远处卡片从无障碍树中隐藏。时间线可一次访问全部六章。
- 图片可使用独立 `alt` 文本，CSS 装饰图形从无障碍树中隐藏。
- 移动端采用原生触摸滚动，320px 宽度下已检查横向溢出。

## 集中参数

在 `src/journeyConfig.ts` 中调整以下参数。

| 参数                     | 默认值       | 作用                                             |
| ------------------------ | ------------ | ------------------------------------------------ |
| cardWidth / cardHeight   | 358 / 458 px | 卡片尺寸，修改后检查长文案溢出                   |
| cardSpacing              | 840 px       | 相邻章节的 Z 轴间距                              |
| spaceDepth               | 4800 px      | 远处透明度衰减的深度范围                         |
| perspective              | 1100 px      | 透视距离，较小值强化近大远小                     |
| scrollScreensPerChapter  | 1.8          | 每章对应的原生滚动屏数                           |
| cameraSpeed              | 1            | 增大时缩短到达下一章需要的滚动距离               |
| smoothingMs              | 115 ms       | 镜头跟随的时间常数                               |
| rotationDeg              | 7°           | 左右卡片的水平旋转角度                           |
| farOpacity / nearOpacity | 0.15 / 1     | 远近透明度边界                                   |
| parallaxPx               | 10 px        | 鼠标从一侧移到另一侧的整体位移范围               |
| readingWindow            | 0.24         | 每个章节两侧的低速阅读区间，保持在 0 到 0.5 之间 |

所有尺寸和时间参数应为正值，opacity 保持在 0 到 1 之间。响应式 CSS 会在较小桌面缩小场景，在大屏稍微放大。更换长内容时同时复核卡片高度与移动端阅读。

## 运行与预览

```sh
npm ci
npm run dev
```

在运行服务的电脑上打开 `http://localhost:3000/lab/card-tunnel`。

云端服务已使用 `0.0.0.0:3000`。当前环境只有 SSH 入口，尚未配置 HTTP 预览端口。可以在 Codex 的 Edit Environment → HTTP Previews 中添加端口 3000，应用到当前任务后，用平台返回的地址访问 `/lab/card-tunnel`。云机器内部的 localhost 地址不可直接作为外部预览链接。

生产构建使用 `npm run build`。使用 `npm run preview` 可在同一端口验证产物。将来接入正式托管时，为独立路径配置 SPA 回退。

## 验证范围

使用 Node.js 24.22.3、npm 11.19.1 和系统 Chromium 完成当前实例验证。

- 依赖安装、TypeScript、ESLint、生产构建。
- Playwright 覆盖桌面首帧、连续前进及回退、全部六章跳转、最终 100% 进度。
- 检查时间线共享内容、跳过按钮的焦点迁移、模式切换。
- 检查键盘滚动、章节按钮 Enter 操作和动态减少动画偏好。
- 390 × 844 移动模拟器的真实触摸事件滚动、最后一章可达性。
- 1024 × 650 小屏桌面全部六章焦点卡片的边界、320px 宽度的横向溢出、响应式往返切换。
- 桌面主流程捕获 console error 与 pageerror，并要求为空。
- 独立路径、根路径和未知路径的返回链接。

截图保存为 `test-results/screenshots/desktop-start.png`、`desktop-middle.png`、`desktop-final.png`、`desktop-timeline.png`、`mobile-timeline.png` 和 `laptop.png`。这些是本地验收产物，已由 Git 忽略。

首轮发现 favicon 请求 404，已补充图标并重新测试。另两项失败来自测试定位器未包含中英文标题间的空格，已校正。截图复核发现垂直错位在焦点前后会突变，导致部分章节进入底部提示区，已改为按距离连续收敛。扩展的六章边界回归检查能在修复前捕获此问题。最终结果以 PR 与交付报告中的实际执行结果为准。

## 已完成与已知限制

V0.1 已具备空间隧道、阅读区间、可逆滚动、章节导航、进度、视差、双模式、移动时间线、减少动画支持、内容数据与参数分离，以及浏览器回归测试。

目前只验证了 Chromium 与触摸模拟环境，Safari、Firefox 和真实手机尚未验证。透明远景卡片在部分交叠处可见后方内容。替换长文案需要检查固定卡片高度。模式切换会回到起点。还没有真实经历或用户可用性研究，因此尚不能判断三维模式是否优于时间线。

## 版本管理

空仓库不存在 PR 目标分支，因此创建了只含空提交的 `experiment/card-tunnel-base`，实验功能位于 `experiment/card-tunnel-v01`。PR 使用实验基线作为目标。main 的建立与正式站整合由后续工作决定。具体提交和 PR 链接见最终交付。

## 下一版本的三个方向

1. 用本人确认的经历、项目与图片替换示例，通过 A/B 体验观察内容回忆、阅读完成率与晕动反馈。
2. 在 Safari、Firefox 与真实移动设备上检查 3D 合成、字体与滚动表现，并改善远景卡片重叠和低性能设备的表现。
3. 保留模式切换时的章节位置，增加章节深链接与可选的详细阅读视图，再逐步接入正式站路由。

## 迁移至正式站

复制 `Chapter` 数据接口、章节数据、`journeyConfig` 和 `components` 中的 Tunnel、Timeline、ChapterCard。将 Tunnel 挂载到独立路由，并由页面容器管理模式和进度。当前 Tunnel 从自身位置计算滚动进度，宿主的章节导航需要把容器的文档起始偏移加入跳转位置。

保留媒体偏好订阅、监听器清理和语义标签。将 `styles.css` 的全局 body、字体和按钮规则合并进正式站设计系统，将实验样式限定在路由容器内。保持共享数据作为两种展示模式的唯一内容来源。若使用正式站路由器，请移除 App 中的轻量路径判断，沿用既有导航机制。
