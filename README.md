# Orahako MIUIX 主题仓库

HyperOS（MIUIX）已合并为单一插件包，在保留默认外壳独立主题能力的同时提供完整 HyperOS 外壳与统一设置页：

- `community.shell.miuix` — HyperOS (MIUIX)：单插件同时注册多预设独立主题（澎湃蓝、小米橙、松石青、星云紫、绯红、琥珀金、樱花粉）与完整 HyperOS 外壳（支持主题联动 `supportsThemes: true`、壁纸莫奈取色、自定义配色、材质、导航与动效）。
- `@miuix/core` — 纯 TypeScript/CSS 设计令牌：53 个语义色、14 级文字样式、OKLCH 动态取色、Folme 弹簧参数、连续曲率（squircle）圆角。

## 设计要点

- 浅色/深色各 53 个语义令牌，保留 MIUIX `Colors.kt` 的背景与强调色；调整前景文字保证对比度，深色使用 OLED 纯黑表面。
- 独立主题注册 `:root` / `.dark` 令牌和基础组件皮肤，默认外壳或其他支持主题的外壳无需 MIUIX 外壳 DOM 即可生效；深浅色跟随宿主外观设置。
- 外壳渲染 `html[data-orahako-shell="miuix"]` 并声明 `supportsThemes: true`：强调色默认设为「跟随主题」（`host`），通过 `preserveHostPrimary` 继承当前宿主主题主色；也可在 MIUIX 设置页切换为「预设」（同步更新宿主主题）、「壁纸取色」或「自定义」；卸载时全部清理。
- 圆角通过 `@supports (corner-shape: squircle)` + `corner-shape: superellipse(1.6)` 渐进增强，不支持时回退普通 `border-radius`。
- 提供 Folme 参数换算：`folmeSpring(dampingRatio, stiffness)` 与 `folmeSpringByResponse(dampingRatio, response)`；顶栏与移动导航使用 Motion 驱动的 MIUIX 物理弹簧，外壳页面转场仍使用 CSS 近似效果。

## 安装

1. `pnpm install`
2. `pnpm build` 生成单一 ZIP 产物：
   - `artifacts/community.shell.miuix-1.0.3.zip` — 融合外壳与多预设主题一体包。
3. 在 Orahako「插件市场 → 本地安装」选择 `artifacts/community.shell.miuix-1.0.3.zip`。
4. 使用默认外壳 + MIUIX 主题：保持默认外壳，直接在「设置 → 外观 → 主题」选择任意 `MIUIX · xxx` 预设，或在「设置 → 外观」点击「启用 HyperOS (MIUIX) 外壳」。
5. 使用融合外壳：切换到 HyperOS (MIUIX) 外壳后，既可在宿主「设置 → 外观 → 主题」继续应用默认主题/MIUIX 预设/第三方主题，也可点击「打开 MIUIX 设置」统一调整壁纸、强调色模式、材质、导航与动效。

> 如曾安装过旧版独立主题包 `community.theme.miuix`，请先将其卸载，避免主题列表出现重复的 `MIUIX · xxx` 条目；已有 `community.shell.miuix` 可直接覆盖升级，保留壁纸与偏好。

构建插件：`pnpm build`（或 `pnpm build:shell`）。

## 开发

```bash
pnpm typecheck   # tsc --noEmit
pnpm test        # vitest（core / shell & merged themes）
pnpm build       # 打包单一融合插件
pnpm check       # 以上三步
```

目录：

```
packages/miuix-core/       设计令牌、动态取色、皮肤 CSS、动效与图标
plugins/shell-miuix/       MIUIX 一体化插件（外壳、主题注册、设置页、store、背景媒体）
scripts/                   插件发现与打包
```

## 融合外壳设置页

- 使用融合外壳时，「设置 → 外观 → 打开 MIUIX 设置」是统一调整入口；未启用 MIUIX 外壳时，「设置 → 外观」提供一键启用入口。
- 强调色支持「跟随主题 / 预设 / 壁纸取色 / 自定义」四种模式：跟随主题可在 HyperOS 外壳中直接应用默认或第三方宿主主题色；在预设模式点击色块也会同步更新宿主主题。
- 同一页面包含深浅色模式、壁纸上传/移除与遮罩、强调色、卡片材质与透明度、表面着色、导航标签、侧栏、大标题、圆角/模糊和动效。
- 设置即时生效；恢复默认保留壁纸。
