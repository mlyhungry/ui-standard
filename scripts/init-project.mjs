import { access, copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const library=resolve(fileURLToPath(new URL('..',import.meta.url)));
const project=resolve(process.argv[2]||'.');
const manifestPath=resolve(project,'package.json');
let manifest={};try{manifest=JSON.parse(await readFile(manifestPath,'utf8'));}catch{}
let tech='';const deps={...manifest.dependencies,...manifest.devDependencies};
if(deps.vue)tech='vue';else if(deps.react)tech='react';else if(deps.svelte)tech='svelte';else {try{await access(resolve(project,'app.json'));tech='miniprogram';}catch{}}
if(!tech){console.log('未识别前端技术栈，跳过界面规范初始化。');process.exit(0);}
const dest=resolve(project,'.ui-standard');await mkdir(dest,{recursive:true});
for(const file of [tech==='miniprogram'?'tokens.wxss':'tokens.css','web.css',...(tech==='vue'?['element-plus.css']:[]),...(tech==='miniprogram'?['miniprogram.wxss']:[])])await copyFile(resolve(library,'styles',file),resolve(dest,file));
const doc=`# UI Standard 接入\n\n固定版本：${JSON.parse(await readFile(resolve(library,'tokens/ui-standard.json'),'utf8')).version}\n\n识别技术栈：${tech}\n\n生成样式位于项目内的 .ui-standard/，构建不依赖个人路径。网页按框架入口引入 tokens.css 和 web.css${tech==='vue'?'、element-plus.css':''}。小程序在 app.wxss 引入 tokens.css 的 WXSS 等价生成文件与 miniprogram.wxss。品牌、默认字号、行高和业务特例由项目配置。\n\n升级与回退按所固定版本的变更说明处理。纯后端项目跳过本接入。\n`;
await mkdir(resolve(project,'docs'),{recursive:true});await writeFile(resolve(project,'docs/ui-standard.md'),doc,{flag:'wx'});
console.log(`已为 ${tech} 固定接入 UI Standard ${JSON.parse(await readFile(resolve(library,'tokens/ui-standard.json'),'utf8')).version}。`);
