# UI Standard

跨项目复用的紧凑型中文业务界面规范。当前版本：**1.0.0**。参数以 `tokens/ui-standard.json` 为唯一来源；生成样式提交到仓库，消费项目固定版本并可离线构建。

## 规范范围

十档字号（11–20px，标准版）、大字版每档加 1px、四种语义字重、三档行高。单行控件最小高度为字号 × 2 + 4px；普通表格行最小高度为字号 × 2 + 6px。间距、颜色、圆角和状态色见 tokens 文件。

项目可以覆盖品牌色、默认字号/行高、字体、布局和业务组件；不得复制一份独立参数表。图标、图表、打印及第三方库对接允许有注释说明的局部例外。

## 目录

- `tokens/`：唯一参数源。
- `scripts/build.mjs`：从参数生成 CSS 和 WXSS tokens 与通用辅助类。
- `scripts/scan-styles.mjs`：盘点固定字号、行高、语义字重、颜色、控件高度及重复强制覆盖；默认报告模式。存量迁移可保存报告为基线，再用 `--baseline <report.json> --strict` 阻止新增违规。
- `scripts/init-project.mjs`：识别 Vue、React、Svelte 或微信小程序，复制本地适配并记录固定版本；未识别的纯后端项目跳过。
- `skills/unified-ui/SKILL.md`：个人可发现技能源。
- `styles/`：生成的分层样式。
- `docs/`：设计、集成及升级说明。
- `examples/`：独立展示页（阶段 2 完成）。

## 生成

使用 Node.js 20 或更新版本：

```sh
node scripts/build.mjs
node scripts/scan-styles.mjs <project-root>
node scripts/init-project.mjs <new-project-root>
```

重复运行会产生相同输出。每个项目把生成文件纳入版本控制，项目构建不依赖本机绝对路径。

## 版本记录

详见 [CHANGELOG.md](./CHANGELOG.md)。

## 安装与新项目接入

将 `skills/unified-ui/SKILL.md` 复制到 Codex 用户技能目录的 `unified-ui/SKILL.md`。新建含界面的项目自动识别技术栈，读取对应适配并固定版本；纯后端任务不初始化界面规范。已有项目先遵循项目约定并逐步迁移。技能文件在本库版本管理，恢复新电脑时从该目录安装。详见 [安装与恢复](./docs/installation.md) 和 [接入示例](./examples/integration.md)。
