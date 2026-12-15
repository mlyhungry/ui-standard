import { readdir, readFile } from 'node:fs/promises';
import { resolve, extname, relative } from 'node:path';

const args = process.argv.slice(2);
const baselineIndex = args.indexOf('--baseline');
const baselinePath = baselineIndex >= 0 ? resolve(args[baselineIndex + 1]) : null;
const rootArgument = args.find((arg, index) => !arg.startsWith('--') && !(baselineIndex >= 0 && index === baselineIndex + 1));
const root = resolve(rootArgument || process.cwd());
const strict = args.includes('--strict');
const include = new Set(['.css','.scss','.vue','.wxss']);
const ignored = new Set(['node_modules','.git','dist','build','.cloudbase-deploy','cloudfunctions','database']);
const files=[];
async function walk(dir){for(const ent of await readdir(dir,{withFileTypes:true})){if(ent.isDirectory()){if(!ignored.has(ent.name)&&!ent.name.startsWith('.'))await walk(resolve(dir,ent.name));}else if(include.has(extname(ent.name)))files.push(resolve(dir,ent.name));}}
await walk(root);
const patterns=[
  ['fixed-font-size',/\bfont-size\s*:\s*\d+(?:\.\d+)?px\b/g],
  ['fixed-line-height',/\bline-height\s*:\s*(?:\d+(?:\.\d+)?px|\d+(?:\.\d+)?)\b/g],
  ['contextual-weight',/\bfont-weight\s*:\s*(?:500|650)\b/g],
  ['hardcoded-color',/\b(?:color|background(?:-color)?|border(?:-[\w-]+)?-color)\s*:\s*#[\da-f]{3,8}\b/gi],
  ['fixed-control-height',/\b(?:min-height|height)\s*:\s*(?:2[4-9]|3\d|4[0-8])px\b/g],
  ['important-override',/!important\b/g],
];
const totals=Object.fromEntries(patterns.map(([name])=>[name,0]));
const violations=[];
for(const file of files){const source=await readFile(file,'utf8');const lines=source.split(/\r?\n/);for(const [kind,re] of patterns){for(let i=0;i<lines.length;i++){if(lines[i].includes('ui-standard-exempt')||lines[i-1]?.includes('ui-standard-exempt'))continue;for(const match of lines[i].matchAll(re)){totals[kind]++;violations.push({file:relative(root,file).replaceAll('\\','/'),line:i+1,kind,value:match[0],excerpt:lines[i].trim().slice(0,200)});}}}
  const selectors=new Map();for(const match of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)){if(!match[2].includes('!important'))continue;const selector=match[1].trim().split(',').map((part)=>part.trim()).join(', ');if(selectors.has(selector)){const line=source.slice(0,match.index).split(/\r?\n/).length;totals['duplicate-important-selector']=(totals['duplicate-important-selector']||0)+1;violations.push({file:relative(root,file).replaceAll('\\','/'),line,kind:'duplicate-important-selector',value:selector,excerpt:match[2].trim().slice(0,200)});}else selectors.set(selector,true);}}
let newViolations = violations;
if (baselinePath) {
  const baseline = JSON.parse(await readFile(baselinePath, 'utf8'));
  if (!Array.isArray(baseline.violations)) throw new Error('Baseline must contain a violations array.');
  const key = (item) => JSON.stringify([item.file, item.kind, item.value, item.excerpt]);
  const allowances = new Map();
  for (const item of baseline.violations) allowances.set(key(item), (allowances.get(key(item)) || 0) + 1);
  newViolations = violations.filter((item) => {
    const fingerprint = key(item);
    const available = allowances.get(fingerprint) || 0;
    if (!available) return true;
    allowances.set(fingerprint, available - 1);
    return false;
  });
}
const report={root,scannedFiles:files.length,totals,violations,...(baselinePath ? {baseline:baselinePath,newViolations} : {})};
console.log(JSON.stringify(report,null,2));
if(strict&&(baselinePath ? newViolations.length : violations.length))process.exitCode=1;
