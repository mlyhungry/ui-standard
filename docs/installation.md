# 安装与恢复

将 [UI Standard 仓库](https://github.com/mlyhungry/ui-standard) 克隆到本机，检出项目约定的版本或提交。本仓库是参数、样式、技能和工具的维护源。

## 安装技能

将 `skills/unified-ui/SKILL.md` 复制到 `%USERPROFILE%\.agents\skills\unified-ui\SKILL.md`。Codex 会按技能 frontmatter 的描述自动发现。升级时从固定版本库重新复制并检查用户级技能目录。

## 合并个人规范

不要覆盖已有个人 `AGENTS.md` 或 `standards/ui.md`。将 `docs/templates/AGENTS-ui.md` 合并到现有文件的专项索引与 UI 章节，保留其他规则。更新前创建副本；如需回退，恢复副本或撤销对应段落。

## 新建项目

有界面的项目运行 `node scripts/init-project.mjs <project-root>`。脚本识别 Vue、React、Svelte、小程序，复制生成适配，并在项目 `docs/ui-standard.md` 记录固定版本。无法识别前端栈时跳过，不改动纯后端项目。脚本不添加 npm 依赖，不访问网络。

## 迁移已有项目

先读取项目协作规范，再运行 `node scripts/scan-styles.mjs <project-root>` 生成初始盘点。按实际文字角色迁移，解释打印、图表、图标及第三方控件例外。严格模式仅在盘点、修正并确认例外后启用。
