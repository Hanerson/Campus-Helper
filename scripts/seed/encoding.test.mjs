import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

// Run with MYSQL_TEST_CONTAINER=campushelper-mysql-1 against a local MySQL.
test('seed import preserves Chinese even when the client starts in latin1', {
  skip: !process.env.MYSQL_TEST_CONTAINER,
}, () => {
  const database = `encoding_test_${process.pid}`;
  const seed = readFileSync(new URL('../../campus_helper.sql', import.meta.url), 'utf8');
  function mysql(sql) {
    const result = spawnSync('docker', ['exec', '-i', process.env.MYSQL_TEST_CONTAINER,
      'mysql', '-uroot', '-p123456', '--default-character-set=latin1', '-N', '-B'], {
      input: sql, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024,
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  try {
    const result = mysql(`CREATE DATABASE ${database} CHARACTER SET utf8mb4;
USE ${database};
${seed}
SELECT HEX(nickname) FROM user_profile WHERE stu_id='241250000';
SELECT HEX(title) FROM task WHERE id=1;`);
    assert.deepEqual(result.split(/\r?\n/), [
      Buffer.from('平台管理员').toString('hex').toUpperCase(),
      Buffer.from('帮忙从三组团菜鸟驿站取两个快递').toString('hex').toUpperCase(),
    ]);
  } finally {
    mysql(`DROP DATABASE IF EXISTS ${database};`);
  }
});
