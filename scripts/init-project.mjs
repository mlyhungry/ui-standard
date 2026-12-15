import { constants } from 'node:fs';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const library = fileURLToPath(new URL('..', import.meta.url));
const project = resolve(process.argv[2] ?? '.');
const version = JSON.parse(await readFile(resolve(library, 'tokens/ui-standard.json'), 'utf8')).version;

async function readOptional(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function readJson(path) {
  const content = await readOptional(path);
  if (content === null) return null;
  try {
    return JSON.parse(content.toString('utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`配置文件不是有效的 JSON：${path}`, { cause: error });
  }
}

if (!(await stat(project)).isDirectory()) throw new Error('请提供项目根目录。');

const manifest = await readJson(resolve(project, 'package.json'));
const dependencies = { ...manifest?.dependencies, ...manifest?.devDependencies };
const app = await readJson(resolve(project, 'app.json'));
const technology = Array.isArray(app?.pages) ? 'miniprogram'
  : ['vue', 'react', 'svelte'].find((name) => dependencies[name]);
if (!technology) {
  console.log('未识别前端技术栈，跳过界面规范初始化。');
  process.exit(0);
}

const styleNames = technology === 'miniprogram' ? ['tokens.wxss', 'miniprogram.wxss'] : ['tokens.css', 'web.css'];
if (technology === 'vue' && dependencies['element-plus']) styleNames.push('element-plus.css');
if (technology === 'vue' && dependencies.vant) styleNames.push('vant.css');

const dest = resolve(project, '.ui-standard');
const assets = [...styleNames.map((name) => [resolve(library, 'styles', name), name]),
  [resolve(library, 'scripts/preferences.mjs'), 'preferences.mjs']];
const missingAssets = [];
for (const [source, name] of assets) {
  const target = resolve(dest, name);
  const existing = await readOptional(target);
  if (existing === null) missingAssets.push([source, target]);
  else if (!existing.equals(await readFile(source))) {
    throw new Error(`已存在不同内容的适配文件：.ui-standard/${name}。请按升级说明核对差异后更新。`);
  }
}

const docPath = resolve(project, 'docs/ui-standard.md');
const existingDoc = await readOptional(docPath);
const docPrefix = `# UI Standard 接入\n\n固定版本：${version}\n`;
if (existingDoc && !existingDoc.toString('utf8').split(/\r?\n/).includes(`固定版本：${version}`)) {
  throw new Error('docs/ui-standard.md 已存在且版本不同，请先按升级说明核对。');
}
const files = styleNames.map((name) => `\`.ui-standard/${name}\``).join('、');
const imports = technology === 'miniprogram'
  ? `依次在 app.wxss 引入 ${files}。`
  : `依次在网页入口引入 ${files}，页面或根容器使用 \`.ui-standard\`。`;
const doc = `${docPrefix}\n识别技术栈：${technology}\n\n${imports}\n\n偏好模块在 \`.ui-standard/preferences.mjs\`。构建只依赖项目内文件。按项目配置品牌、默认字号、行高及业务例外。\n\n升级与回退参照固定版本的变更及接入说明。\n`;

await mkdir(dest, { recursive: true });
for (const [source, target] of missingAssets) await copyFile(source, target, constants.COPYFILE_EXCL);
if (!existingDoc) {
  await mkdir(resolve(project, 'docs'), { recursive: true });
  await writeFile(docPath, doc, { flag: 'wx' });
}
console.log(`已为 ${technology} 核对并补齐 UI Standard ${version} 固定资产。`);
