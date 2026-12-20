// Existing local databases: node scripts/seed/repair-encoding.mjs [--apply]
// Defaults to preview; --apply saves a rollback SQL file before changing data.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// MySQL's latin1 uses Windows-1252, including U+0081/U+008D/U+008F/U+0090/U+009D.
const latin1 = new TextDecoder('windows-1252');
const byteOf = new Map(Array.from({ length: 256 }, (_, byte) => [
  latin1.decode(Uint8Array.of(byte)), byte,
]));
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export function repairText(value) {
  if (typeof value !== 'string') return value;
  const chars = [...value];
  let result = '';
  for (let i = 0; i < chars.length;) {
    const first = byteOf.get(chars[i]);
    const length = first >= 0xc2 && first <= 0xdf ? 2
      : first >= 0xe0 && first <= 0xef ? 3
        : first >= 0xf0 && first <= 0xf4 ? 4 : 0;
    const bytes = chars.slice(i, i + length).map((char) => byteOf.get(char));
    if (length && bytes.length === length && bytes.slice(1).every((byte) => byte >= 0x80 && byte <= 0xbf)) {
      try {
        // Decode only complete, valid UTF-8 sequences; normal Chinese stays untouched.
        result += utf8.decode(Uint8Array.from(bytes));
        i += length;
        continue;
      } catch { /* Invalid sequences are preserved verbatim. */ }
    }
    result += chars[i++];
  }
  return result;
}

const tables = {
  user_profile: ['stu_id', 'nickname', 'campus', 'department', 'bio', 'contact_wex'],
  task: ['id', 'title', 'description', 'location', 'price', 'category', 'contact_info', 'requirement_detail'],
  task_rating: ['id', 'comment'],
  notification: ['id', 'title', 'content'],
};

function main() {
  const container = process.env.MYSQL_CONTAINER || 'campushelper-mysql-1';
  const database = process.env.MYSQL_DATABASE || 'campus_helper';
  const password = process.env.MYSQL_PASSWORD || '123456';
  function mysql(sql) {
    const result = spawnSync('docker', ['exec', '-i', '-e', `MYSQL_PWD=${password}`, container,
      'mysql', '-uroot', '--default-character-set=utf8mb4', '-N', '-B', '--raw', database], {
      input: sql, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    });
    if (result.status !== 0) throw new Error(result.stderr || String(result.error));
    return result.stdout.trim();
  }
  const hex = (value) => `CONVERT(0x${Buffer.from(String(value)).toString('hex')} USING utf8mb4)`;
  const updates = [];
  const rollback = [];
  const originals = [];
  for (const [table, [key, ...columns]] of Object.entries(tables)) {
    const fields = [key, ...columns].map((column) => `'${column}', \`${column}\``).join(',');
    const output = mysql(`SELECT JSON_OBJECT(${fields}) FROM \`${table}\`;`);
    let count = 0;
    for (const line of output.split('\n').filter(Boolean)) {
      const row = JSON.parse(line);
      const changes = columns.filter((column) => repairText(row[column]) !== row[column]);
      if (!changes.length) continue;
      originals.push({ table, row });
      count += changes.length;
      for (const column of changes) {
        const before = hex(row[column]);
        const after = hex(repairText(row[column]));
        const where = `\`${key}\`=${hex(row[key])}`;
        updates.push(`UPDATE \`${table}\` SET \`${column}\`=${after} WHERE ${where} AND BINARY \`${column}\`=BINARY ${before};`);
        rollback.push(`UPDATE \`${table}\` SET \`${column}\`=${before} WHERE ${where} AND BINARY \`${column}\`=BINARY ${after};`);
      }
    }
    console.log(`${table}: ${count} affected fields`);
  }
  if (!updates.length || !process.argv.includes('--apply')) {
    console.log(updates.length ? 'Preview only. Use --apply to back up and repair.' : 'No repair needed.');
    return;
  }
  const backupDir = resolve('backups');
  mkdirSync(backupDir, { recursive: true });
  const backup = resolve(backupDir, `encoding-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  writeFileSync(`${backup}.json.bak`, JSON.stringify(originals, null, 2), { flag: 'wx' });
  writeFileSync(`${backup}.sql.bak`, `SET NAMES utf8mb4;\nSTART TRANSACTION;\n${rollback.join('\n')}\nCOMMIT;\n`, { flag: 'wx' });
  mysql(`SET NAMES utf8mb4;\nSTART TRANSACTION;\n${updates.join('\n')}\nCOMMIT;`);
  console.log(`Repair submitted for ${updates.length} fields. Rollback: ${backup}.sql.bak`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
