import assert from 'node:assert/strict';
import test from 'node:test';
import { repairText } from './repair-encoding.mjs';

const wronglyImported = (text) => new TextDecoder('windows-1252').decode(Buffer.from(text));

test('recovers MySQL latin1 mojibake including CP1252 punctuation', () => {
  assert.equal(repairText(wronglyImported('平台管理员，仙林校区。🙂')), '平台管理员，仙林校区。🙂');
});

test('recovers embedded task titles while preserving normal Chinese', () => {
  assert.equal(repairText(`「${wronglyImported('帮忙修复一份打不开的 Excel 表格')}」等待你确认完成。`),
    '「帮忙修复一份打不开的 Excel 表格」等待你确认完成。');
});

test('preserves healthy Chinese, ASCII, accents and null; is idempotent', () => {
  for (const value of [null, '', '正常中文🙂', 'clear description', 'café naïve © £', '241250000']) {
    assert.equal(repairText(value), value);
  }
  const repaired = repairText(wronglyImported('软件学院'));
  assert.equal(repairText(repaired), '软件学院');
});
