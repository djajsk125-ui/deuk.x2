import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const settings = JSON.parse(fs.readFileSync(path.join(root, 'config/settings.json'), 'utf8'));
const mode = process.argv.includes('--save') ? 'save' : process.argv.includes('--inspect') ? 'inspect' : process.argv.includes('--draft-list') ? 'draft-list' : process.argv.includes('--login') ? 'login' : null;
if (!mode) {
  console.error('Usage: node scripts/tistory-save.mjs --login | --inspect | --draft-list | --save');
  process.exit(2);
}
if (settings.platform !== 'tistory') throw new Error('platform must be tistory');
if (settings.publication.public || settings.publication.private || settings.publication.scheduled) {
  throw new Error('Safety stop: all publication modes must remain disabled.');
}
const profile = path.resolve(root, settings.browser.profileDirectory);
const context = await chromium.launchPersistentContext(profile, {
  headless: false,
  chromiumSandbox: settings.browser.chromiumSandbox !== false,
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  viewport: { width: 1440, height: 1000 }
});
const page = context.pages()[0] ?? await context.newPage();
await page.goto('https://www.tistory.com/', { waitUntil: 'domcontentloaded' });
if (mode === 'login') {
  console.log('로그인 대기 중: 열린 브라우저에서 본인이 직접 티스토리 로그인과 보안 확인을 완료하세요.');
  try {
    await page.waitForFunction(() => {
      const text = document.body?.innerText ?? '';
      const loginPage = /카카오계정으로 시작하기|로그인/.test(text);
      const startButton = [...document.querySelectorAll('button')].some((button) => button.innerText.trim() === '시작하기');
      return !loginPage && !startButton && location.hostname.endsWith('tistory.com');
    }, null, { timeout: 10 * 60 * 1000 });
    console.log(JSON.stringify({ status: 'login_detected', url: page.url(), title: await page.title() }));
  } catch {
    console.log(JSON.stringify({ status: 'needs_login', message: '10분 안에 로그인을 확인하지 못했습니다. 안전하게 종료합니다.' }));
    await context.close();
    process.exit(3);
  }
  await context.close();
  process.exit(0);
}
await page.waitForTimeout(1000);
const hasLoginControl = await page.getByRole('button', { name: '시작하기', exact: true }).count() > 0
  || await page.getByRole('link', { name: /카카오계정으로 시작하기/ }).count() > 0;
if (hasLoginControl) {
  console.log(JSON.stringify({ status: 'needs_login', message: '로그인 화면을 열었습니다. 브라우저에서 직접 로그인한 뒤 이 명령을 다시 실행하세요.' }));
  await context.close();
  process.exit(3);
}

if (mode === 'inspect') {
  const home = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    links: [...document.querySelectorAll('a')].map((a) => ({ text: (a.innerText || '').trim(), href: a.href }))
      .filter((a) => /manage|관리|글쓰기|쓰기/.test(a.text + a.href)).slice(0, 30),
  }));
  const editorHref = await page.locator('a').evaluateAll((links) =>
    links.find((a) => (a.innerText || '').trim() === '글쓰기')?.href ?? null);
  if (!editorHref || !new URL(editorHref).hostname.endsWith('.tistory.com') || !new URL(editorHref).pathname.includes('/manage/')) {
    console.log(JSON.stringify({ status: 'inspect', home, editor: null, reason: '실제 관리 화면의 글쓰기 링크를 찾지 못했습니다.' }, null, 2));
    await context.close();
    process.exit(4);
  }
  await page.goto(editorHref, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const editor = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    text: (document.body?.innerText ?? '').slice(0, 2200),
    fields: [...document.querySelectorAll('input,textarea,[contenteditable="true"],iframe')]
      .map((e) => ({ tag: e.tagName, id: e.id, name: e.getAttribute('name'), title: e.getAttribute('title'), placeholder: e.getAttribute('placeholder'), editable: e.getAttribute('contenteditable') }))
      ,
    editorLibraries: {
      tinymce: typeof window.tinymce,
      ids: window.tinymce ? window.tinymce.editors.map((entry) => entry.id) : []
    },
    tagInputContainer: (() => {
      const input = document.querySelector('#tagText');
      return input?.parentElement?.outerHTML.slice(0, 1200) ?? null;
    })(),
    buttons: [...document.querySelectorAll('button,[role="button"],input[type="button"],input[type="submit"]')]
      .map((e) => ({ text: (e.innerText || e.value || '').trim(), title: e.getAttribute('title'), aria: e.getAttribute('aria-label') }))
      .filter((e) => /임시저장|완료|미리보기|저장/.test(e.text + ' ' + e.aria))
  }));
  const frames = await Promise.all(page.frames().map(async (frame) => ({
    name: frame.name(),
    url: frame.url(),
    bodyText: await frame.locator('body').innerText().catch(() => ''),
    contentEditable: await frame.locator('body').getAttribute('contenteditable').catch(() => null)
  })));
  const draftCountControls = await page.locator('[aria-label^="임시저장 개수"]').count();
  console.log(JSON.stringify({ status: 'inspect', home, editor, frames, draftCountControls }, null, 2));
  await context.close();
  process.exit(0);
}

if (mode === 'draft-list') {
  const editorHref = await page.locator('a').evaluateAll((links) =>
    links.find((a) => (a.innerText || '').trim() === '글쓰기')?.href ?? null);
  if (!editorHref || !new URL(editorHref).hostname.endsWith('.tistory.com') || !new URL(editorHref).pathname.includes('/manage/')) {
    throw new Error('실제 관리 화면의 글쓰기 링크를 찾지 못했습니다.');
  }
  await page.goto(editorHref, { waitUntil: 'domcontentloaded' });
  await page.locator('[aria-label^="임시저장 개수"]').click();
  await page.waitForTimeout(700);
  const list = await page.evaluate(() => ({
    url: location.href,
    text: (document.body?.innerText ?? '').slice(-4500),
    titles: [...document.querySelectorAll('a,button,[role="button"],li,div')]
      .map((element) => (element.innerText || '').trim())
      .filter((value) => value && value.length < 160 && /자동화 테스트/.test(value))
      .slice(0, 30)
  }));
  console.log(JSON.stringify({ status: 'draft_list', list }, null, 2));
  await context.close();
  process.exit(0);
}

if (mode === 'save') {
  const historyFile = path.join(root, 'data', 'history.json');
  const inbox = path.join(root, 'drafts', 'inbox');
  const saved = path.join(root, 'drafts', 'saved');
  const logs = path.join(root, 'logs');
  const history = JSON.parse(fs.readFileSync(historyFile, 'utf8'));
  const names = fs.readdirSync(inbox).filter((name) => name.endsWith('.json')).sort();
  if (!names.length) throw new Error('임시저장할 신규 초안이 없습니다.');
  const runLog = (entry) => {
    fs.mkdirSync(logs, { recursive: true });
    fs.appendFileSync(path.join(logs, new Date().toISOString().slice(0, 10) + '.jsonl'), JSON.stringify({ at: new Date().toISOString(), timezone: 'Asia/Seoul', ...entry }) + '\n', 'utf8');
  };
  const editorHref = await page.locator('a').evaluateAll((links) =>
    links.find((a) => (a.innerText || '').trim() === '글쓰기')?.href ?? null);
  if (!editorHref || !new URL(editorHref).hostname.endsWith('.tistory.com') || !new URL(editorHref).pathname.includes('/manage/')) {
    throw new Error('실제 관리 화면의 글쓰기 링크를 찾지 못했습니다.');
  }
  await page.goto(editorHref, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  const control = page.locator('[aria-label^="임시저장 개수"]');
  await control.click();
  await page.waitForTimeout(400);
  const initialListText = await page.locator('body').innerText();
  const initialCountLabel = await control.getAttribute('aria-label');
  for (const name of names) {
    const draft = JSON.parse(fs.readFileSync(path.join(inbox, name), 'utf8'));
    const existing = history.items.find((item) => item.topicKey === draft.topicKey);
    if (existing) throw new Error('중복 주제 차단: ' + draft.topicKey);
    if (initialListText.includes(draft.title)) throw new Error('동일 제목의 티스토리 임시저장 글이 이미 있습니다: ' + draft.title);
  }
  await page.goto(editorHref, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  const savedResults = [];
  for (const name of names) {
    const sourcePath = path.join(inbox, name);
    const draft = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
    const title = page.locator('#post-title-inp');
    await title.waitFor({ state: 'visible' });
    if (await title.inputValue() !== '') throw new Error('새 글 화면에 제목이 이미 있어 기존 편집 상태 보호를 위해 중단합니다.');
    const body = page.frameLocator('#editor-tistory_ifr').locator('body#tinymce');
    if ((await body.innerText().catch(() => '')).trim() !== '') throw new Error('새 글 화면의 본문이 비어 있지 않아 기존 편집 상태 보호를 위해 중단합니다.');
    const htmlApplied = await page.evaluate((html) => {
      const editor = window.tinymce?.get('editor-tistory');
      if (!editor) return false;
      editor.setContent(html);
      editor.fire('input');
      editor.fire('change');
      editor.save();
      return true;
    }, draft.html);
    if (!htmlApplied) throw new Error('관찰한 TinyMCE 편집기를 찾지 못했습니다.');
    await title.fill(draft.title);
    const tagField = page.locator('#tagText');
    for (const tag of draft.tags) {
      await tagField.fill(tag);
      await tagField.press('Enter');
    }
    const staged = await page.evaluate(() => {
      const html = window.tinymce?.get('editor-tistory')?.getContent() ?? '';
      const parsed = document.createElement('div');
      parsed.innerHTML = html;
      const tagInput = document.querySelector('#tagText');
      return {
        title: document.querySelector('#post-title-inp')?.value ?? '',
        hasHeading: !!parsed.querySelector('h2'),
        hasBold: !!parsed.querySelector('strong,b'),
        hasOfficialLink: [...parsed.querySelectorAll('a')].some((a) => a.href === 'https://www.tistory.com/'),
        tagFieldValue: tagInput?.value ?? '',
        tagContainerText: (document.querySelector('.editor_tag')?.innerText ?? '').replace(/\s+/g, ' ').trim()
      };
    });
    const tagsVisible = draft.tags.every((tag) => staged.tagContainerText.includes(tag));
    if (staged.title !== draft.title || !staged.hasHeading || !staged.hasBold || !staged.hasOfficialLink || staged.tagFieldValue !== '' || !tagsVisible) {
      throw new Error('입력 검증 실패: ' + JSON.stringify({ ...staged, tagsVisible }));
    }
    const saveButton = page.getByRole('button', { name: '임시저장', exact: true });
    if (await saveButton.count() !== 1 || !(await saveButton.isEnabled())) throw new Error('유일한 임시저장 버튼을 확인하지 못했습니다.');
    await saveButton.click();
    await page.waitForTimeout(900);
    await page.goto(editorHref, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const afterControl = page.locator('[aria-label^="임시저장 개수"]');
    await afterControl.click();
    await page.waitForTimeout(400);
    const listText = await page.locator('body').innerText();
    if (!listText.includes(draft.title)) throw new Error('저장 목록에서 제목을 찾지 못했습니다: ' + draft.title);
    const titleEntry = page.getByText(draft.title, { exact: true }).first();
    await titleEntry.click();
    await page.waitForTimeout(700);
    const reloaded = await page.evaluate(() => {
      const editor = window.tinymce?.get('editor-tistory');
      const html = editor?.getContent() ?? '';
      const container = document.createElement('div');
      container.innerHTML = html;
      return {
        title: document.querySelector('#post-title-inp')?.value ?? '',
        text: (container.innerText ?? '').replace(/\s+/g, ' ').trim(),
        links: [...container.querySelectorAll('a')].map((link) => link.href),
        html
      };
    });
    const expectedParagraphs = [...draft.html.matchAll(/<(?:p|h[1-6])\b[^>]*>([\s\S]*?)<\/(?:p|h[1-6])>/gi)]
      .map((match) => match[1].replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (reloaded.title !== draft.title || !expectedParagraphs.every((part) => reloaded.text.includes(part)) || !reloaded.links.includes('https://www.tistory.com/')) {
      throw new Error('재접속 후 저장 본문·링크 비교에 실패했습니다: ' + draft.title);
    }
    const result = { title: draft.title, topicKey: draft.topicKey, status: 'saved_verified', beforeCount: initialCountLabel, afterCount: await afterControl.getAttribute('aria-label') };
    history.items.push({ title: draft.title, topicKey: draft.topicKey, status: result.status, savedAt: new Date().toISOString(), sources: draft.sources });
    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2) + '\n', 'utf8');
    fs.mkdirSync(saved, { recursive: true });
    fs.renameSync(sourcePath, path.join(saved, name));
    runLog(result);
    savedResults.push(result);
    if (names.length > savedResults.length) await page.goto(editorHref, { waitUntil: 'domcontentloaded' });
  }
  console.log(JSON.stringify({ status: 'saved_verified', count: savedResults.length, results: savedResults }, null, 2));
  await context.close();
  process.exit(0);
}

throw new Error('Unsupported mode.');

