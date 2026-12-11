import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const historyPath = path.join(root, 'data', 'history.json');
const inbox = path.join(root, 'drafts', 'inbox');
const history = JSON.parse(fs.readFileSync(historyPath, 'utf8'));
const files = fs.readdirSync(inbox).filter((name) => name.endsWith('.json')).sort();
const seen = new Set(history.items.map((item) => item.topicKey));
const drafts = [];
const errors = [];

for (const name of files) {
  try {
    const draft = JSON.parse(fs.readFileSync(path.join(inbox, name), 'utf8'));
    for (const key of ['title', 'html', 'topicKey', 'checkedAt', 'sources', 'tags']) {
      if (!draft[key]) throw new Error(`필수 항목 누락: ${key}`);
    }
    if (!Array.isArray(draft.sources) || !draft.sources.some((source) => source.url && source.official)) {
      throw new Error('공식 출처 URL을 하나 이상 포함해야 합니다.');
    }
    if (!Array.isArray(draft.tags)) throw new Error('tags는 배열이어야 합니다.');
    if (seen.has(draft.topicKey)) throw new Error(`기존 작성/저장 주제와 중복: ${draft.topicKey}`);
    if (/<script\b|javascript:/i.test(draft.html)) throw new Error('안전하지 않은 HTML이 포함되어 있습니다.');
    seen.add(draft.topicKey);
    const digest = crypto.createHash('sha256').update(draft.title + '\n' + draft.html).digest('hex');
    drafts.push({ file: name, ...draft, digest });
  } catch (error) {
    errors.push({ file: name, message: error.message });
  }
}

console.log(JSON.stringify({ valid: errors.length === 0, count: drafts.length, drafts: drafts.map(({ file, title, topicKey }) => ({ file, title, topicKey })), errors }, null, 2));
if (errors.length) process.exitCode = 2;

