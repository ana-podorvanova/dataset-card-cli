export interface DatasetStats {
  total: number;
  fields: Record<string, number>;
  labelField: string | null;
  labels: Record<string, number>;
  missingLabels: number;
}

const LABEL_KEYS = ["label", "labels", "category", "class"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseJsonl(text: string): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (line === "") continue;
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      throw new Error(`invalid JSON on line ${index + 1}`);
    }
    if (!isRecord(value)) {
      throw new Error(`line ${index + 1} is not a JSON object`);
    }
    records.push(value);
  }
  return records;
}

function addLabel(labels: Record<string, number>, value: unknown): boolean {
  if (typeof value === "string") {
    labels[value] = (labels[value] ?? 0) + 1;
    return true;
  }
  if (Array.isArray(value)) {
    let counted = false;
    for (const item of value) {
      if (typeof item === "string") {
        labels[item] = (labels[item] ?? 0) + 1;
        counted = true;
      }
    }
    return counted;
  }
  return false;
}

export function collectStats(records: Record<string, unknown>[]): DatasetStats {
  const fields: Record<string, number> = {};
  const labels: Record<string, number> = {};
  let missingLabels = 0;
  let labelField: string | null = null;

  for (const key of LABEL_KEYS) {
    if (records.some((record) => key in record)) {
      labelField = key;
      break;
    }
  }

  for (const record of records) {
    for (const key of Object.keys(record)) {
      fields[key] = (fields[key] ?? 0) + 1;
    }
    if (labelField === null) {
      missingLabels += 1;
      continue;
    }
    const counted = addLabel(labels, record[labelField]);
    if (!counted) missingLabels += 1;
  }

  return { total: records.length, fields, labelField, labels, missingLabels };
}

export function sortedEntries(values: Record<string, number>): [string, number][] {
  return Object.entries(values).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
