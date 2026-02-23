import { describe, it, expect, vi } from 'vitest';

// Mock xlsx module since it's a heavy dependency
vi.mock('xlsx', () => ({
  read: vi.fn(),
  utils: {
    sheet_to_json: vi.fn(),
  },
}));

import { importXls } from '../import/importXls';
import * as XLSX from 'xlsx';

function createMockFile(name = 'test.xlsx'): File {
  const buffer = new ArrayBuffer(8);
  return new File([buffer], name, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

describe('importXls', () => {
  it('parses a valid xlsx file', async () => {
    const mockData = [{ col1: 'A', col2: 1 }, { col1: 'B', col2: 2 }];
    vi.mocked(XLSX.read).mockReturnValue({
      SheetNames: ['Sheet1'],
      Sheets: { Sheet1: {} },
    } as unknown as XLSX.WorkBook);
    vi.mocked(XLSX.utils.sheet_to_json).mockReturnValue(mockData);

    const file = createMockFile();
    const rows = await importXls(file);
    expect(rows).toEqual(mockData);
  });

  it('rejects when workbook has no sheets', async () => {
    vi.mocked(XLSX.read).mockReturnValue({
      SheetNames: [],
      Sheets: {},
    } as unknown as XLSX.WorkBook);

    const file = createMockFile();
    await expect(importXls(file)).rejects.toThrow('Workbook contains no sheets');
  });
});
