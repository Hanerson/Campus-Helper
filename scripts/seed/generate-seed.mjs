// 生成 campus_helper.sql 的种子数据，并输出 V12 积分流水迁移。
// 运行：node scripts/seed/generate-seed.mjs
//
// 说明：
// - 数据在 docker 初始化阶段加载，此时 V7/V8 尚未执行，因此 task 不写 version，
//   user_profile 不写 composite_score。
// - points_ledger 由 V9 创建，晚于初始化脚本，所以积分流水单独写进 V12。
// - 所有日期以 2026-10-30 20:00（南京时间）为基准，保证反复生成结果一致。

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  admin,
  users,
  taskTemplates,
  taskVariants,
  ratingCommentsPublisher,
  ratingCommentsAccepter,
} from './data.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const SQL_PATH = join(ROOT, 'campus_helper.sql');
const V12_PATH = join(ROOT, 'backend', 'src', 'main', 'resources', 'db', 'migration', 'V12__seed_points_ledger.sql');

const PASSWORD_HASH = '$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.';
const DAY = 86400000;
const HOUR = 3600000;

// 2026-10-30 20:00:00，直接当作要写入 SQL 的本地墙钟时间使用。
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

function fmt(ms) {
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ` +
    `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

function sqlStr(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

function sqlVal(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  return sqlStr(value);
}

function insertBlock(table, columns, rows) {
  const head = `INSERT INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(', ')}) VALUES\n`;
  const body = rows.map((row) => `(${row.map(sqlVal).join(',')})`).join(',\n');
  return `${head}${body};\n`;
}

// ---------------------------------------------------------------------------
// 任务状态与人员分配
// ---------------------------------------------------------------------------

const allTaskData = [...taskTemplates, ...taskVariants].map((template, index) => ({ ...template, index }));

if (allTaskData.length !== 50) {
  throw new Error(`需要 50 条任务，当前 ${allTaskData.length} 条`);
}

const DEMO_STU_ID = '241250013';
const studentIds = users.map((u) => u.stuId);
const nonDemoIds = studentIds.filter((id) => id !== DEMO_STU_ID);

// 0 已发布 ×22，1 已接单 ×8，2 待确认 ×4，3 已完成 ×10，4 已评价 ×6。
const statuses = new Array(50);
// 前 9 条固定给演示账号 241250013，覆盖各种身份与状态。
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

const tasks = allTaskData.map((data, i) => {
  const status = statuses[i];
  const isDemoPublisher = i <= 4;
  const publisherStuId = isDemoPublisher ? DEMO_STU_ID : pick(nonDemoIds);
  let accepterStuId = null;
  if (status >= 1) {
    accepterStuId = i >= 5 && i <= 8
      ? DEMO_STU_ID
      : pick(studentIds.filter((id) => id !== publisherStuId));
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

  return {
    ...data,
    id: i + 1,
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

// ---------------------------------------------------------------------------
// 评价：已评价任务双方互评；部分已完成任务只有发布人单方评价。
// ---------------------------------------------------------------------------

const ratings = [];
const publisherRatingCycle = [9, 10, 8, 7, 10, 6, 9, 4, 10, 8];
const accepterRatingCycle = [10, 9, 8, 7, 9, 10, 8, 9];

function makeRating(task, role, rating, comment, at) {
  const isPublisher = role === 'publisher';
  return {
    taskId: task.id,
    raterStuId: isPublisher ? task.publisherStuId : task.accepterStuId,
    rateeStuId: isPublisher ? task.accepterStuId : task.publisherStuId,
    role,
    rating,
    comment,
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
    ratings.push(makeRating(
      task, 'publisher', publisherRating,
      ratingCommentsPublisher[task.id % ratingCommentsPublisher.length], publisherAt,
    ));
    ratings.push(makeRating(
      task, 'accepter', accepterRating,
      ratingCommentsAccepter[task.id % ratingCommentsAccepter.length], accepterAt,
    ));
    task.updatedAt = accepterAt;
  } else if (task.status === 3) {
    completedSeen += 1;
    // 前四条已完成任务保留“发布人已评价、接单人未评价”的状态。
    if (completedSeen <= 4) {
      const publisherRating = publisherRatingCycle[task.id % publisherRatingCycle.length];
      const publisherAt = Math.min(task.completedAt + randInt(3, 16) * HOUR, BASE_MS - HOUR);
      ratings.push(makeRating(
        task, 'publisher', publisherRating,
        ratingCommentsPublisher[task.id % ratingCommentsPublisher.length], publisherAt,
      ));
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
const schemaOnly = original
  .split(/\r?\n/)
  .filter((line) => {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('INSERT INTO')) return false;
    if (trimmed.startsWith('LOCK TABLES')) return false;
    if (trimmed.startsWith('UNLOCK TABLES')) return false;
    return true;
  })
  .join('\n')
  .replace(/\n+$/, '\n');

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
  null,
  task.detail,
  null,
  task.startAt ? fmt(task.startAt) : null,
  fmt(task.endAt),
  fmt(task.createdAt),
  fmt(task.updatedAt),
]);

const acceptanceRows = tasks
  .filter((task) => task.status >= 1)
  .map((task) => {
    const acceptanceStatus = task.status - 1; // 1→0, 2→1, 3→2, 4→3
    const completed = task.status >= 3 ? fmt(task.completedAt) : null;
    return [
      task.id,
      task.accepterStuId,
      acceptanceStatus,
      fmt(task.acceptedAt),
      completed,
      fmt(task.acceptedAt),
      completed ?? (task.deliveredAt ? fmt(task.deliveredAt) : fmt(task.acceptedAt)),
    ];
  });

const ratingRows = ratings.map((rating) => [
  rating.taskId,
  rating.raterStuId,
  rating.rateeStuId,
  rating.role,
  rating.rating,
  rating.comment,
  fmt(rating.createdAt),
]);

const notificationRows = notifications.map((n) => [
  n.receiverStuId,
  n.senderStuId,
  n.type,
  n.title,
  n.content,
  n.relatedId,
  n.isRead,
  fmt(n.createdAt),
]);

const generatedSql = [
  '-- ============================================================',
  '-- 以下数据由 scripts/seed/generate-seed.mjs 生成，请勿手工修改。',
  '-- 25 位用户（24 位学生 + 1 位管理员）、50 条任务及配套的接单、评价、通知。',
  '-- 注意：本文件在 V7/V8 之前加载，因此不能出现 task.version 和 user_profile.composite_score。',
  '-- ============================================================',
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
].join('\n');

writeFileSync(SQL_PATH, `${schemaOnly}\n${generatedSql}`, 'utf8');

// ---------------------------------------------------------------------------
// 生成 V12 积分流水迁移
// ---------------------------------------------------------------------------

const ledgerRows = ledger.map((row) => [
  row.stuId, row.taskId, row.reason, row.amount, fmt(row.createdAt),
]);

const v12 = `-- V12: 根据种子任务补齐积分流水，并回算用户资料分数。
-- 积分规则必须与 com.campushelper.domain.task.ScorePolicy 保持一致。
${insertBlock('points_ledger', ['stu_id', 'task_id', 'reason', 'amount', 'created_at'], ledgerRows)}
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

console.log('已生成种子数据');
console.log(`用户: ${userRows.length}（学生 ${users.length}，管理员 1）`);
console.log(`任务: ${taskRows.length}，状态分布 PUBLISHED/ACCEPTED/PENDING/COMPLETED/RATED = ${statusCounts.join('/')}`);
console.log(`接单记录: ${acceptanceRows.length}`);
console.log(`评价记录: ${ratingRows.length}`);
console.log(`积分流水: ${ledger.length}`);
console.log(`通知: ${notificationRows.length}`);
console.log('积分核对（学号 -> 总分 / 完成任务数）:');
for (const [stuId, value] of [...expectedProfiles.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`  ${stuId}: ${Math.max(value.total, 0)} / ${value.done}`);
}
