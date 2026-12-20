export interface ParsedTemplateTaskRow {
  title: string;
  description: string;
  dueAt: string | null;
  deliverable: string;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseTaskTemplateCsv(csvText: string): ParsedTemplateTaskRow[] {
  const cleaned = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return [];
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headerCells = parseCsvLine(lines[0]).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]/g, ''),
  );

  const findIndex = (candidates: string[]) =>
    headerCells.findIndex((h) => candidates.includes(h));

  const titleIdx = findIndex(['title', 'tieude', 'tencv', 'tencongviec']);
  const descIdx = findIndex(['description', 'mota', 'yeucau']);
  const dueIdx = findIndex(['dueat', 'hanchot', 'deadline']);
  const delivIdx = findIndex(['deliverable', 'daura', 'sanpham']);

  const rows: ParsedTemplateTaskRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    const title = (titleIdx >= 0 ? cols[titleIdx] : cols[0])?.trim() ?? '';
    if (!title) continue;
    const description = (descIdx >= 0 ? cols[descIdx] : cols[1])?.trim() ?? '';
    const rawDue = (dueIdx >= 0 ? cols[dueIdx] : cols[2])?.trim() ?? '';
    const deliverable = (delivIdx >= 0 ? cols[delivIdx] : cols[3])?.trim() ?? '';

    let dueAt: string | null = null;
    if (rawDue) {
      const parsedDate = new Date(rawDue);
      if (!Number.isNaN(parsedDate.getTime())) {
        dueAt = parsedDate.toISOString();
      }
    }

    rows.push({
      title,
      description,
      dueAt,
      deliverable,
    });
  }
  return rows;
}
