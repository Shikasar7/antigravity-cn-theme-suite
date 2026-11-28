/**
 * 构建 dist/runtime.js（供离线 preview.html 直接加载测试，与 CDP 实时注入完全同源）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRuntimeScript } from '../src/runtime-bundle.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(path.join(distDir, 'runtime.js'), buildRuntimeScript(cfg), 'utf8');
console.log('[构建完成]', path.join(distDir, 'runtime.js'));
