import * as fs from 'node:fs';
import * as path from 'node:path';
import * as process from 'node:process';

const botDir = process.env.MAKEFUN_BOT_DIR || '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const postJsonPath = path.join(botDir, 'POST.json');

let content: string;
try {
  content = fs.readFileSync(postJsonPath, 'utf8');
} catch (err: any) {
  process.stderr.write(`Error reading POST.json from ${postJsonPath}: ${err?.message || err}\n`);
  process.exit(1);
}

let data: any;
try {
  data = JSON.parse(content);
} catch (err: any) {
  process.stderr.write(`Error parsing POST.json as JSON: ${err?.message || err}\n`);
  process.exit(1);
}

if (
  typeof data !== 'object' ||
  data === null ||
  Array.isArray(data) ||
  Object.prototype.toString.call(data) !== '[object Object]'
) {
  process.stderr.write('Error: parsed POST.json is not a plain object.\n');
  process.exit(1);
}

const keys = Object.keys(data);
if (keys.length !== 1 || keys[0] !== 'url') {
  process.stderr.write('Error: POST.json must be an object with exactly one key "url".\n');
  process.exit(1);
}

const url = data.url;
if (typeof url !== 'string') {
  process.stderr.write('Error: "url" field in POST.json is not a string.\n');
  process.exit(1);
}

const placeholder = 'https://x.com/oncoms2/status/0';
if (url === placeholder) {
  process.stderr.write(`Error: URL is the placeholder value (${placeholder}).\n`);
  process.exit(1);
}

const xRegex = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
if (!xRegex.test(url)) {
  process.stderr.write(`Error: URL does not match required format ^https://x\\.com/[A-Za-z0-9_]+/status/[0-9]+$ (got: ${url})\n`);
  process.exit(1);
}

try {
  fs.mkdirSync(outputDir, { recursive: true });
  const destPath = path.join(outputDir, 'POST.json');
  fs.writeFileSync(destPath, content, 'utf8');
} catch (err: any) {
  process.stderr.write(`Error writing POST.json to output directory ${outputDir}: ${err?.message || err}\n`);
  process.exit(1);
}
