import { CURRENT_SAVE_VERSION, type SaveValidationResult, type WorldWebSaveData } from './types';
import { saveManager } from './saveManager';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatSaveFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `worldweb-save-v${CURRENT_SAVE_VERSION}-${y}${m}${d}-${hh}${mm}.json`;
}

/**
 * Exports the latest WorldWebSaveData snapshot as a pretty-printed (2-space indent) `.json` download.
 */
export function exportSaveToFile(): { filename: string; data: WorldWebSaveData } {
  const data = saveManager.saveNow();
  const filename = formatSaveFilename(new Date());
  const content = JSON.stringify(data, null, 2);

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { filename, data };
}

/**
 * Reads a user-selected `.json` file, validates & migrates it safely, and hydrates all stores.
 * Never overwrites current state or crashes when the file is corrupted or invalid.
 */
export async function importSaveFromFile(file: File): Promise<SaveValidationResult> {
  if (file.size === 0) {
    return {
      ok: false,
      error: 'File Save trống (0 byte). Vui lòng chọn file .json hợp lệ.',
    };
  }

  let text: string;
  try {
    text = await file.text();
  } catch {
    return {
      ok: false,
      error: 'Không thể đọc nội dung tệp đã chọn. Vui lòng thử lại.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error: 'File không đúng định dạng JSON (lỗi cú pháp). Dữ liệu hiện tại được giữ nguyên.',
    };
  }

  return saveManager.importSaveObject(parsed);
}
