# 网页与小程序接入示例

在固定版本的 UI Standard 仓库目录运行 `node scripts/init-project.mjs <project-root>`。命令复制适配样式和偏好模块，并记录版本。可在同一项目重复运行，已有不同内容会报错并保留原文件。

## Web 和 H5

在项目入口按顺序引入基础文件，再按组件库选择适配。例如用 Vant 的 Vue 项目可以这样引入。路径以示例入口位于项目根目录为准。

```js
import './.ui-standard/tokens.css';
import './.ui-standard/web.css';
import './.ui-standard/vant.css';
import { applyPreference, loadPreference, savePreference } from './.ui-standard/preferences.mjs';

const accountId = 'demo-account';
const initial = loadPreference(localStorage, accountId);
applyPreference(document.documentElement, initial.value);

function setDisplayPreference(next) {
  const result = savePreference(localStorage, accountId, next);
  applyPreference(document.documentElement, result.value);
  return result.storageError;
}
```

页面根容器使用 `ui-standard` 类。需要设置大字版和宽松行高时，传入 `{ size: 'large', lineHeight: 'relaxed' }`。返回值为 `true` 时提示用户本机未记住设置。Element Plus 项目改为引入 `element-plus.css`。根据组件挂载位置，给浮层挂载容器同步应用适配样式。展示页可在本仓库的 [examples/index.html](./index.html) 查看。

## 微信小程序

```css
/* app.wxss */
@import "./.ui-standard/tokens.wxss";
@import "./.ui-standard/miniprogram.wxss";
```

页面内容容器使用 `ui-standard` 类。将当前字号偏移和行高写在容器的动态样式上，并让隔离的自定义组件及底栏接收相同设置。标准版的字号偏移是 `0px`，大字版是 `1px`，行高可取 `1.2`、`1.3`、`1.5`。小程序构建工具支持时，可编译共享偏好模块并使用 `wx.getStorageSync`、`wx.setStorageSync` 适配读写。浏览器专用的 `applyPreference` 由小程序的页面状态和样式绑定替代。

[安装与恢复](../docs/installation.md) · [升级与回退](../docs/integration.md)
