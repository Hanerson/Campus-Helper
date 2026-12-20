// 生成 campus_helper.sql 的种子数据，并输出 V12 积分流水迁移。
// 运行：node scripts/seed/generate-seed.mjs
//
// 说明：
// - 所有时间戳都写成相对数据库加载时刻的 SQL 表达式（DATE_SUB/DATE_ADD NOW()），
//   因此无论何时打包或部署，任务大厅都不会因为日期过期而被清空。
// - 数据在 docker 初始化阶段加载，此时 V7/V8 尚未执行，因此 task 不写 version，
//   user_profile 不写 composite_score。
// - points_ledger 由 V9 创建，晚于初始化脚本，所以积分流水单独写进 V12。
// - 生成器可重复运行：会先删除上一次生成的数据块，再按固定顺序重新生成。

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  admin,
  users,
  taskTemplates,
  taskVariants,
  reviewComments,
} from './data.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const SQL_PATH = join(ROOT, 'campus_helper.sql');
const V12_PATH = join(ROOT, 'backend', 'src', 'main', 'resources', 'db', 'migration', 'V12__seed_points_ledger.sql');

const PASSWORD_HASH = '$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.';
const DAY = 86400000;
const HOUR = 3600000;

// 仅作为相对时间的计算基准，最终输出的是相对 NOW() 的表达式。
const BASE_MS = Date.UTC(2026, 9, 30, 20, 0, 0);

// 固定种子 PRNG，保证每次生成的数据一致。
let seed = 20261030;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));
const pick = (list) => list[randInt(0, list.length - 1)];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = randInt(0, i);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function dayAt(offsetDays, hour, minute = 0) {
  const d = new Date(BASE_MS + offsetDays * DAY);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour, minute, 0);
}

class RawSql {
  constructor(sql) {
    this.sql = sql;
  }
}

const raw = (sql) => new RawSql(sql);

/**
 * 把基准毫秒数转换为相对数据库加载时刻的 SQL 表达式，保留分钟级相对间距。
 */
function sqlTime(ms) {
  if (ms === null || ms === undefined) return null;
  const diff = ms - BASE_MS;
  const minutes = Math.round(Math.abs(diff) / 60000);
  if (minutes === 0) return raw('NOW()');
  return raw(diff < 0
    ? `DATE_SUB(NOW(), INTERVAL ${minutes} MINUTE)`
    : `DATE_ADD(NOW(), INTERVAL ${minutes} MINUTE)`);
}

function sqlStr(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

function sqlVal(value) {
  if (value === null || value === undefined) return 'NULL';
  if (value instanceof RawSql) return value.sql;
  if (typeof value === 'number') return String(value);
  return sqlStr(value);
}

function insertBlock(table, columns, rows) {
  const head = `INSERT INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(', ')}) VALUES\n`;
  const body = rows.map((row) => `(${row.map(sqlVal).join(',')})`).join(',\n');
  return `${head}${body};\n`;
}

function campusOf(location) {
  if (location.includes('仙林')) return '仙林校区';
  if (location.includes('鼓楼')) return '鼓楼校区';
  if (location.includes('浦口')) return '浦口校区';
  throw new Error(`无法从地点判断校区: ${location}`);
}

// ---------------------------------------------------------------------------
// 去重与可重复生成
// ---------------------------------------------------------------------------

const GENERATED_BEGIN = '-- BEGIN GENERATED SEED DATA';
const GENERATED_END = '-- END GENERATED SEED DATA';

function stripGeneratedBlock(text) {
  return text.replace(
    new RegExp(`${GENERATED_BEGIN}[\\s\\S]*?${GENERATED_END}\\n?`, 'g'),
    '',
  );
}

/**
 * 删除旧 dump 的 INSERT 语句（可能跨多行）以及 LOCK / UNLOCK TABLES。
 * 只保留 CREATE TABLE、SET 和 /*!...*\/ 语句。
 */
function stripLegacyInserts(text) {
  const lines = text.split(/\r?\n/);
  const kept = [];
  let skippingInsert = false;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (skippingInsert) {
      if (trimmed.endsWith(';')) skippingInsert = false;
      continue;
    }
    if (trimmed.startsWith('INSERT INTO')) {
      if (!trimmed.endsWith(';')) skippingInsert = true;
      continue;
    }
    if (trimmed.startsWith('LOCK TABLES') || trimmed.startsWith('UNLOCK TABLES')) {
      continue;
    }
    kept.push(line);
  }

  return kept.join('\n');
}

// ---------------------------------------------------------------------------
// 任务状态与人员分配
// ---------------------------------------------------------------------------

const allTaskData = [...taskTemplates, ...taskVariants].map((template) => ({
  ...template,
  campus: campusOf(template.location),
}));

if (allTaskData.length !== 50) {
  throw new Error(`需要 50 条任务，当前 ${allTaskData.length} 条`);
}

const DEMO_STU_ID = '241250013';
const idsByCampus = new Map();
for (const user of users) {
  if (!idsByCampus.has(user.campus)) idsByCampus.set(user.campus, []);
  idsByCampus.get(user.campus).push(user.stuId);
}

// 0 已发布 ×22，1 已接单 ×8，2 待确认 ×4，3 已完成 ×10，4 已评价 ×6。
const statuses = new Array(50);
statuses[0] = 0;
statuses[1] = 1;
statuses[2] = 2;
statuses[3] = 3;
statuses[4] = 4;
statuses[5] = 1;
statuses[6] = 2;
statuses[7] = 3;
statuses[8] = 4;

const remainingStatuses = [
  ...Array(21).fill(0),
  ...Array(6).fill(1),
  ...Array(2).fill(2),
  ...Array(8).fill(3),
  ...Array(4).fill(4),
];
shuffle(remainingStatuses);
for (let i = 9; i < 50; i += 1) {
  statuses[i] = remainingStatuses[i - 9];
}

const preTasks = allTaskData.map((data, index) => ({ ...data, index, status: statuses[index] }));

const indexesByStatus = new Map();
for (const task of preTasks) {
  if (!indexesByStatus.has(task.status)) indexesByStatus.set(task.status, []);
  indexesByStatus.get(task.status).push(task.index);
}

// 演示账号 241250013 位于仙林校区：在仙林任务中为其挑选 5 条发布任务（覆盖 0-4 状态），
// 以及 4 条接单任务（覆盖 1-4 状态）。任务本身的 id / 状态不移动，保证积分流水行集合不变。
const demoPublisherIndexes = new Set();
for (const status of [0, 1, 2, 3, 4]) {
  const index = (indexesByStatus.get(status) ?? []).find(
    (i) => preTasks[i].campus === '仙林校区' && !demoPublisherIndexes.has(i),
  );
  if (index === undefined) {
    throw new Error(`找不到可用于演示账号发布的仙林任务，status=${status}`);
  }
  demoPublisherIndexes.add(index);
}

const demoAccepterIndexes = new Set();
for (const status of [1, 2, 3, 4]) {
  const index = (indexesByStatus.get(status) ?? []).find(
    (i) => preTasks[i].campus === '仙林校区'
      && !demoPublisherIndexes.has(i)
      && !demoAccepterIndexes.has(i),
  );
  if (index === undefined) {
    throw new Error(`找不到可用于演示账号接单的仙林任务，status=${status}`);
  }
  demoAccepterIndexes.add(index);
}

// 约 1/6 的任务故意安排成跨校区接单：发布人仍在任务所在校区，接单人来自其他校区。
const eligibleCrossIndexes = preTasks
  .filter((task) => task.status >= 1
    && !demoPublisherIndexes.has(task.index)
    && !demoAccepterIndexes.has(task.index))
  .map((task) => task.index);
const crossStep = Math.max(1, Math.floor(eligibleCrossIndexes.length / 8));
const crossCampusIndexes = new Set(
  eligibleCrossIndexes.filter((_, i) => i % crossStep === 0).slice(0, 8),
);

function idsOn(campus) {
  return idsByCampus.get(campus) ?? [];
}

function idsOff(campus) {
  return [...idsByCampus.entries()]
    .filter(([name]) => name !== campus)
    .flatMap(([, ids]) => ids)
    .filter((id) => id !== DEMO_STU_ID);
}

const tasks = preTasks.map((data) => {
  const status = data.status;
  let publisherStuId;
  let accepterStuId = null;

  if (demoPublisherIndexes.has(data.index)) {
    publisherStuId = DEMO_STU_ID;
  } else {
    publisherStuId = pick(idsOn(data.campus).filter((id) => id !== DEMO_STU_ID));
  }

  if (status >= 1) {
    if (demoAccepterIndexes.has(data.index)) {
      accepterStuId = DEMO_STU_ID;
    } else if (crossCampusIndexes.has(data.index)) {
      accepterStuId = pick(idsOff(data.campus));
    } else {
      accepterStuId = pick(idsOn(data.campus).filter((id) => id !== publisherStuId));
    }
  }

  let createdAt;
  let acceptedAt = null;
  let completedAt = null;
  let deliveredAt = null;
  let endAt;
  let startAt = null;

  if (status >= 3) {
    createdAt = dayAt(-randInt(5, 13), randInt(8, 21), randInt(0, 59));
    acceptedAt = createdAt + randInt(2, 24) * HOUR;
    endAt = dayAt(-randInt(1, 3), randInt(17, 22), randInt(0, 59));
    completedAt = Math.min(acceptedAt + randInt(2, 24) * HOUR, endAt - HOUR);
    deliveredAt = completedAt;
    startAt = acceptedAt;
  } else if (status >= 1) {
    createdAt = dayAt(-randInt(1, 10), randInt(8, 21), randInt(0, 59));
    acceptedAt = Math.min(createdAt + randInt(2, 24) * HOUR, BASE_MS - 2 * HOUR);
    endAt = dayAt(randInt(2, 10), randInt(17, 22), randInt(0, 59));
    startAt = acceptedAt;
    if (status === 2) {
      deliveredAt = BASE_MS - randInt(1, 6) * HOUR;
    }
  } else {
    createdAt = dayAt(-randInt(0, 13), randInt(8, 21), randInt(0, 59));
    endAt = dayAt(randInt(2, 10), randInt(17, 22), randInt(0, 59));
  }

  // 以加载时刻为 NOW()：任何发布时间都必须落在过去，避免出现“未来发布”的任务。
  createdAt = Math.min(createdAt, BASE_MS - 5 * 60000);

  return {
    ...data,
    id: data.index + 1,
    status,
    publisherStuId,
    accepterStuId,
    createdAt,
    acceptedAt,
    completedAt,
    deliveredAt,
    endAt,
    startAt,
    updatedAt: completedAt ?? deliveredAt ?? acceptedAt ?? createdAt,
  };
});

// 所有发布时间和更新时间都必须落在加载时刻之前，避免出现“未来发布”的数据。
const PAST_LIMIT = BASE_MS - 5 * 60000;
for (const task of tasks) {
  if (task.createdAt > PAST_LIMIT) {
    throw new Error(`任务 ${task.id} 的 created_at 在未来: ${task.createdAt}`);
  }
  if (task.updatedAt > PAST_LIMIT) {
    throw new Error(`任务 ${task.id} 的 updated_at 在未来: ${task.updatedAt}`);
  }
}

// ---------------------------------------------------------------------------
// 评价：已评价任务双方互评；部分已完成任务只有发布人单方评价。
// 文案按任务和分数段选取，且全量不重复。
// ---------------------------------------------------------------------------

const usedComments = new Set();

function commentForRating(task, rating) {
  const band = rating >= 9 ? 'warm' : rating >= 7 ? 'positive' : rating >= 5 ? 'neutral' : 'negative';
  const candidates = reviewComments[task.id - 1]?.[band] ?? [];
  const comment = candidates.find((item) => !usedComments.has(item));
  if (!comment) {
    throw new Error(`任务 ${task.id} 缺少分数段 ${band} 的可用评价文案（rating=${rating}）`);
  }
  usedComments.add(comment);
  return comment;
}

const ratings = [];
const publisherRatingCycle = [9, 10, 8, 7, 10, 6, 9, 4, 10, 8];
const accepterRatingCycle = [10, 9, 8, 7, 9, 10, 8, 9];

function makeRating(task, role, rating, at) {
  const isPublisher = role === 'publisher';
  return {
    taskId: task.id,
    raterStuId: isPublisher ? task.publisherStuId : task.accepterStuId,
    rateeStuId: isPublisher ? task.accepterStuId : task.publisherStuId,
    role,
    rating,
    comment: commentForRating(task, rating),
    createdAt: at,
  };
}

let completedSeen = 0;
for (const task of tasks) {
  if (task.status === 4) {
    const publisherRating = publisherRatingCycle[task.id % publisherRatingCycle.length];
    const accepterRating = accepterRatingCycle[task.id % accepterRatingCycle.length];
    const publisherAt = Math.min(task.completedAt + randInt(3, 16) * HOUR, BASE_MS - HOUR);
    const accepterAt = Math.min(publisherAt + randInt(1, 8) * HOUR, BASE_MS - HOUR);
    ratings.push(makeRating(task, 'publisher', publisherRating, publisherAt));
    ratings.push(makeRating(task, 'accepter', accepterRating, accepterAt));
    task.updatedAt = accepterAt;
  } else if (task.status === 3) {
    completedSeen += 1;
    // 前四条已完成任务保留“发布人已评价、接单人未评价”的状态。
    if (completedSeen <= 4) {
      const publisherRating = publisherRatingCycle[task.id % publisherRatingCycle.length];
      const publisherAt = Math.min(task.completedAt + randInt(3, 16) * HOUR, BASE_MS - HOUR);
      ratings.push(makeRating(task, 'publisher', publisherRating, publisherAt));
      task.updatedAt = publisherAt;
    }
  }
}

// ---------------------------------------------------------------------------
// 积分：与 ScorePolicy 完全一致。
// ---------------------------------------------------------------------------

function rewardOf(task) {
  const value = Number.parseInt(String(task.price).replace(/[￥¥]/g, '').trim(), 10);
  return Number.isNaN(value) ? 0 : value;
}

function onConfirm(task) {
  return 100 + Math.floor((rewardOf(task) * 3) / 10) + (task.urgent === 1 ? 30 : 0);
}

function onRatedAsAccepter(task, rating) {
  const base = rewardOf(task) * 5 + (task.urgent === 1 ? 30 : 0);
  return Math.floor(base * (rating - 5) * 0.1);
}

function onRatedAsPublisher(rating) {
  return rating >= 7 ? 30 : 0;
}

const ledger = [];
for (const task of tasks) {
  if (task.status >= 3) {
    ledger.push({
      stuId: task.accepterStuId,
      taskId: task.id,
      reason: 'TASK_COMPLETED',
      amount: onConfirm(task),
      createdAt: task.completedAt,
    });
  }
}
for (const rating of ratings) {
  if (rating.role === 'publisher') {
    const task = tasks.find((t) => t.id === rating.taskId);
    ledger.push({
      stuId: rating.rateeStuId,
      taskId: rating.taskId,
      reason: 'RATING_ACCEPTER',
      amount: onRatedAsAccepter(task, rating.rating),
      createdAt: rating.createdAt,
    });
  } else {
    ledger.push({
      stuId: rating.rateeStuId,
      taskId: rating.taskId,
      reason: 'RATING_PUBLISHER',
      amount: onRatedAsPublisher(rating.rating),
      createdAt: rating.createdAt,
    });
  }
}
ledger.sort((a, b) => a.taskId - b.taskId || a.reason.localeCompare(b.reason));

// ---------------------------------------------------------------------------
// 通知
// ---------------------------------------------------------------------------

const notifications = [];
function notify(receiverStuId, senderStuId, type, title, content, relatedId, createdAt, isRead) {
  notifications.push({ receiverStuId, senderStuId, type, title, content, relatedId, isRead, createdAt });
}

for (const task of tasks) {
  if (task.status >= 1) {
    notify(
      task.publisherStuId, task.accepterStuId, 'TASK_ACCEPTED', '你的任务被接单了',
      `${task.accepterStuId} 接下了「${task.title}」，可以和对方联系了。`,
      task.id, task.acceptedAt + randInt(0, 3) * 60000, task.id % 2,
    );
  }
  if (task.status === 2) {
    notify(
      task.publisherStuId, task.accepterStuId, 'TASK_DELIVERED', '接单方已标记完成',
      `「${task.title}」等待你确认完成。`,
      task.id, task.deliveredAt, task.id % 3 === 0 ? 0 : 1,
    );
  }
  if (task.status >= 3) {
    notify(
      task.publisherStuId, task.accepterStuId, 'TASK_DELIVERED', '接单方已标记完成',
      `「${task.title}」等待你确认完成。`,
      task.id, task.completedAt - randInt(1, 40) * 60000, 1,
    );
    notify(
      task.accepterStuId, null, 'TASK_COMPLETED', '任务已确认完成',
      `「${task.title}」已完成，你获得 ${onConfirm(task)} 积分。别忘了互相评价。`,
      task.id, task.completedAt, task.id % 2,
    );
  }
}
for (const rating of ratings) {
  notify(
    rating.rateeStuId, rating.raterStuId, 'RATING_RECEIVED', '收到新的评价',
    `${rating.raterStuId} 给了你评价\n评分: ${rating.rating}/10\n评价内容: ${rating.comment}`,
    rating.taskId, rating.createdAt, rating.taskId % 2,
  );
}
notifications.sort((a, b) => a.createdAt - b.createdAt);

// ---------------------------------------------------------------------------
// user_profile 预期积分，用于日志核对。
// ---------------------------------------------------------------------------

const expectedProfiles = new Map();
for (const row of ledger) {
  const current = expectedProfiles.get(row.stuId) ?? { total: 0, done: 0 };
  current.total += row.amount;
  if (row.reason === 'TASK_COMPLETED') current.done += 1;
  expectedProfiles.set(row.stuId, current);
}

// ---------------------------------------------------------------------------
// 生成 campus_helper.sql
// ---------------------------------------------------------------------------

const original = readFileSync(SQL_PATH, 'utf8');

const schemaOnly = stripLegacyInserts(stripGeneratedBlock(original))
  // 清理旧版生成器的注释头，避免重复追加。
  .replace(/-- =+\r?\n-- 以下数据由 scripts\/seed\/generate-seed\.mjs[\s\S]*?-- =+\r?\n?/, '')
  // 数据时间改为相对加载时刻，不再保留写死的导出日期。
  .replace(/-- Dump completed on [^\r\n]*/g, '-- Seed data is generated relative to the moment this file is loaded.')
  .split(/\r?\n/)
  .join('\n')
  .replace(/\n+$/, '');

const userRows = [
  ...users,
  admin,
].map((user, index) => [
  index + 1,
  user.stuId,
  `${user.stuId}@smail.nju.edu.cn`,
  PASSWORD_HASH,
  user.stuId === admin.stuId ? 'admin' : 'user',
]);

const profileRows = [...users, admin].map((user) => [
  user.stuId,
  user.name,
  null,
  user.campus,
  user.dept,
  user.bio,
  null,
  0,
  0,
]);

// 任务图片使用 frontend/public/images/campus 下的本地照片，按分类挑选，保证详情页图库不为空。
const IMAGE_POOL = {
  delivery: ['/images/campus/nju-campus-courtyard.jpg', '/images/campus/nju-gate-emblem.png'],
  study: ['/images/campus/nju-xianlin-building.jpg', '/images/campus/nju-rock-garden.jpg'],
  teamUp: ['/images/campus/nju-campus-courtyard.jpg', '/images/campus/nju-rock-garden.jpg'],
  other: [
    '/images/campus/nju-gate-emblem.png',
    '/images/campus/nju-eaves-autumn.png',
    '/images/campus/nju-1919-stone.png',
  ],
};

const CATEGORY_IMAGE_POOL = {
  代取快递: IMAGE_POOL.delivery,
  代买代办: IMAGE_POOL.delivery,
  打印复印: IMAGE_POOL.study,
  学习互助: IMAGE_POOL.study,
  技术求助: IMAGE_POOL.study,
  寻找队友: IMAGE_POOL.teamUp,
  其他事务: IMAGE_POOL.other,
};

/**
 * 根据任务 id 做确定性选择：同一份种子数据每次生成完全一致。
 * 每项任务取 1-2 张图片，且图片不会超出所属分类的图片池。
 */
function imagesForTask(task) {
  const pool = CATEGORY_IMAGE_POOL[task.category];
  if (!pool) {
    throw new Error(`任务分类 ${task.category} 缺少图片池`);
  }
  const count = 1 + (task.id % 2);
  const start = task.id % pool.length;
  const chosen = [];
  for (let i = 0; i < count; i += 1) {
    chosen.push(pool[(start + i) % pool.length]);
  }
  return JSON.stringify(chosen);
}

const taskRows = tasks.map((task) => [
  task.id,
  task.title,
  task.desc,
  task.location,
  String(task.price),
  task.urgent,
  task.publisherStuId,
  task.accepterStuId,
  task.status,
  task.category,
  `微信：nju_${task.publisherStuId.slice(-4)}`,
  task.detail,
  imagesForTask(task),
  sqlTime(task.startAt),
  sqlTime(task.endAt),
  sqlTime(task.createdAt),
  sqlTime(task.updatedAt),
]);

const acceptanceRows = tasks
  .filter((task) => task.status >= 1)
  .map((task) => {
    const acceptanceStatus = task.status - 1; // 1→0, 2→1, 3→2, 4→3
    const completed = task.status >= 3 ? sqlTime(task.completedAt) : null;
    return [
      task.id,
      task.accepterStuId,
      acceptanceStatus,
      sqlTime(task.acceptedAt),
      completed,
      sqlTime(task.acceptedAt),
      completed ?? sqlTime(task.deliveredAt ?? task.acceptedAt),
    ];
  });

const ratingRows = ratings.map((rating) => [
  rating.taskId,
  rating.raterStuId,
  rating.rateeStuId,
  rating.role,
  rating.rating,
  rating.comment,
  sqlTime(rating.createdAt),
]);

const notificationRows = notifications.map((n) => [
  n.receiverStuId,
  n.senderStuId,
  n.type,
  n.title,
  n.content,
  n.relatedId,
  n.isRead,
  sqlTime(n.createdAt),
]);

const generatedBlock = [
  GENERATED_BEGIN,
  '-- 以下数据由 scripts/seed/generate-seed.mjs 生成，请勿手工修改。',
  '-- 25 位用户（24 位学生 + 1 位管理员）、50 条任务及配套的接单、评价、通知。',
  '-- 所有时间戳均相对数据库加载时刻生成，部署日期不会影响任务大厅。',
  '-- 本文件在 V7/V8 之前加载，因此 INSERT 中不含 task.version 和 user_profile.composite_score。',
  // dump 的尾部已经恢复了旧字符集，追加的数据必须重新声明 UTF-8。
  'SET NAMES utf8mb4;',
  '',
  insertBlock('user', ['id', 'stuID', 'email', 'password', 'role'], userRows),
  insertBlock('user_profile', [
    'stu_id', 'nickname', 'avatar_url', 'campus', 'department', 'bio', 'contact_wex', 'score', 'tasks_completed',
  ], profileRows),
  insertBlock('task', [
    'id', 'title', 'description', 'location', 'price', 'is_urgent', 'publisher_stuID', 'accepter_stuID',
    'completion_status', 'category', 'contact_info', 'requirement_detail', 'images', 'start_time', 'end_time',
    'created_at', 'updated_at',
  ], taskRows),
  insertBlock('task_acceptance', [
    'task_id', 'accepter_stu_id', 'status', 'accepted_at', 'completed_at', 'created_at', 'updated_at',
  ], acceptanceRows),
  insertBlock('task_rating', [
    'task_id', 'rater_stu_id', 'ratee_stu_id', 'rater_role', 'rating', 'comment', 'created_at',
  ], ratingRows),
  insertBlock('notification', [
    'receiver_stu_id', 'sender_stu_id', 'type', 'title', 'content', 'related_id', 'is_read', 'created_at',
  ], notificationRows),
  'SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT;',
  'SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS;',
  'SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION;',
  GENERATED_END,
].join('\n');

writeFileSync(SQL_PATH, `${schemaOnly}\n\n${generatedBlock}\n`, 'utf8');

// ---------------------------------------------------------------------------
// 生成 V12 积分流水迁移
// ---------------------------------------------------------------------------

// 用 EXISTS 过滤掉不存在的学号：旧数据库直接升级时不会因 user 外键失败。
const ledgerSelects = ledger.map((row) => (
  `  SELECT ${sqlStr(row.stuId)} AS stu_id, ${row.taskId} AS task_id, ` +
  `${sqlStr(row.reason)} AS reason, ${row.amount} AS amount, ${sqlVal(sqlTime(row.createdAt))} AS created_at`
)).join('\n  UNION ALL\n');

const v12 = `-- V12: 根据种子任务补齐积分流水，并回算用户资料分数。
-- 积分规则必须与 com.campushelper.domain.task.ScorePolicy 保持一致。
-- 只写入 dump 中真实存在的用户，避免旧数据库升级时触发 points_ledger 的用户外键。
INSERT INTO points_ledger (stu_id, task_id, reason, amount, created_at)
SELECT v.stu_id, v.task_id, v.reason, v.amount, v.created_at
FROM (
${ledgerSelects}
) v
WHERE EXISTS (SELECT 1 FROM user u WHERE u.stuID = v.stu_id);

UPDATE user_profile p
JOIN (
    SELECT stu_id,
           SUM(amount) AS total,
           SUM(reason = 'TASK_COMPLETED') AS done
    FROM points_ledger
    GROUP BY stu_id
) l ON l.stu_id = p.stu_id
SET p.score = GREATEST(l.total, 0),
    p.tasks_completed = l.done;
`;

writeFileSync(V12_PATH, v12, 'utf8');

// ---------------------------------------------------------------------------
// 控制台摘要
// ---------------------------------------------------------------------------

const statusCounts = [0, 0, 0, 0, 0];
for (const status of statuses) statusCounts[status] += 1;
const campusCounts = new Map();
for (const task of tasks) {
  campusCounts.set(task.campus, (campusCounts.get(task.campus) ?? 0) + 1);
}

let publisherMismatch = 0;
let accepterMismatch = 0;
const userCampus = new Map(users.map((u) => [u.stuId, u.campus]));
for (const task of tasks) {
  if (userCampus.get(task.publisherStuId) !== task.campus) publisherMismatch += 1;
  if (task.accepterStuId && userCampus.get(task.accepterStuId) !== task.campus) accepterMismatch += 1;
}

console.log('已生成种子数据');
console.log(`用户: ${userRows.length}（学生 ${users.length}，管理员 1）`);
console.log(`任务: ${taskRows.length}，状态分布 PUBLISHED/ACCEPTED/PENDING/COMPLETED/RATED = ${statusCounts.join('/')}`);
console.log(`校区分布: ${[...campusCounts.entries()].map(([c, n]) => `${c}=${n}`).join(', ')}`);
console.log(`跨校区发布: ${publisherMismatch}，跨校区接单: ${accepterMismatch}`);
console.log(`接单记录: ${acceptanceRows.length}`);
console.log(`评价记录: ${ratingRows.length}（唯一文案 ${usedComments.size} 条）`);
console.log(`积分流水: ${ledger.length}`);
console.log(`通知: ${notificationRows.length}`);
console.log('积分核对（学号 -> 总分 / 完成任务数）:');
for (const [stuId, value] of [...expectedProfiles.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`  ${stuId}: ${Math.max(value.total, 0)} / ${value.done}`);
}
