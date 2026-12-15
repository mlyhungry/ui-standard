# 引入、升级与恢复

从固定版本运行 `node scripts/init-project.mjs <project-root>`，将适配文件和偏好模块纳入项目版本控制。网页依次引入 `tokens.css`、`web.css` 及对应组件库适配。小程序在 `app.wxss` 依次引入 `tokens.wxss`、`miniprogram.wxss`。品牌和端侧默认值在项目入口配置。具体写法见 [接入示例](../examples/integration.md)。

升级时先阅读版本记录，更新库文件，检查生成差异并跑项目端构建。回退时恢复上一个固定版本的生成 CSS 与偏好模块。首次接入无需网络或个人绝对路径。

存量项目迁移完成后，可保存一次非严格扫描结果作为基线，再运行 `node scripts/scan-styles.mjs <project-root> --baseline <report.json> --strict`。门禁按文件、违规类型、值和代码片段匹配已有项，只报告新增项；新增后应修复或通过代码评审更新基线。

偏好模块按稳定账号标识分键，不含租户标识；切换租户后继续使用。`loadPreference`、`savePreference` 接受适配器；浏览器可传 `localStorage`，小程序可包一层同步存储适配。读取/写入异常会返回默认或当前有效值和 `storageError`，界面应提示本地记忆失败。删除应用存储中的 `ui-standard:preferences:v1:*` 可重置。
