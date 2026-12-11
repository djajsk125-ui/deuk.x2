import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const settings = readJson('config/settings.json');
const history = readJson('data/history.json');
const inactive = new Set(['deleted_by_user_request', 'superseded_deleted_by_user']);
const activeItems = history.items.filter((item) => !inactive.has(item.status));
const counts = Object.fromEntries(
  [...new Set(history.items.map((item) => item.status))]
    .sort()
    .map((status) => [status, history.items.filter((item) => item.status === status).length]),
);

const logDirectory = path.join(root, 'logs');
const recentLogs = fs.existsSync(logDirectory)
  ? fs.readdirSync(logDirectory)
      .filter((name) => name.endsWith('.jsonl'))
      .map((name) => ({ name, mtime: fs.statSync(path.join(logDirectory, name)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 3)
      .map(({ name }) => {
        const lines = fs.readFileSync(path.join(logDirectory, name), 'utf8').split(/\r?\n/).filter(Boolean);
        const entries = lines.slice(-3).map((line) => {
          try {
            const value = JSON.parse(line);
            return Object.fromEntries(
              ['at', 'action', 'title', 'topicKey', 'status', 'count', 'characterCount', 'temporaryDraftCount', 'reason']
                .filter((key) => value[key] !== undefined)
                .map((key) => [key, value[key]]),
            );
          } catch {
            return { parseError: true };
          }
        });
        return { file: name, entries };
      })
  : [];

const summary = {
  settings: {
    projectName: settings.projectName,
    timezone: settings.timezone,
    platform: settings.platform,
    dailyTarget: settings.dailyTarget,
    finalAction: settings.finalAction,
    coupangEnabled: settings.affiliate?.coupangEnabled ?? false,
    publication: settings.publication,
    maxRetries: settings.limits?.maxRetries,
  },
  history: {
    itemCount: history.items.length,
    activeCount: activeItems.length,
    statusCounts: counts,
    activeTopics: activeItems.map(({ topicKey, title, status }) => ({ topicKey, title, status })),
    lastMaintenance: history.lastMaintenance ?? null,
    pendingTemplateRefresh: history.pendingTemplateRefresh
      ? {
          status: history.pendingTemplateRefresh.status,
          count: history.pendingTemplateRefresh.count,
          existingRemoteDraftsRemainUnchanged: history.pendingTemplateRefresh.existingRemoteDraftsRemainUnchanged,
        }
      : null,
  },
  recentLogs,
  fullHistoryNeededWhen: 'A title/topic conflict, deletion question, or status mismatch requires checking the full history and corresponding log.',
};

console.log(JSON.stringify(summary));
