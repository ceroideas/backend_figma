import { describe, it, expect, vi } from 'vitest';
import { importJson } from '../import/importJson';

function createMockFile(content: string, name = 'test.json'): File {
  return new File([content], name, { type: 'application/json' });
}

describe('importJson', () => {
  it('parses a valid JSON array of objects', async () => {
    const file = createMockFile(JSON.stringify([
      { name: 'Alice', value: 100 },
      { name: 'Bob', value: 200 },
    ]));
    const rows = await importJson(file);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ name: 'Alice', value: 100 });
    expect(rows[1]).toEqual({ name: 'Bob', value: 200 });
  });

  it('converts non-string/non-number values to strings', async () => {
    const file = createMockFile(JSON.stringify([
      { flag: true, data: null },
    ]));
    const rows = await importJson(file);
    expect(rows[0]).toEqual({ flag: 'true', data: '' });
  });

  it('rejects when JSON is not an array', async () => {
    const file = createMockFile(JSON.stringify({ key: 'value' }));
    await expect(importJson(file)).rejects.toThrow('JSON must be an array of objects');
  });

  it('rejects with descriptive SyntaxError message', async () => {
    const file = createMockFile('{ invalid json }', 'bad.json');
    await expect(importJson(file)).rejects.toThrow(/Invalid JSON in "bad.json"/);
  });
});
