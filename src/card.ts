import type { DatasetStats } from "./stats.ts";
import { sortedEntries } from "./stats.ts";

function escapeCell(value: string): string {
  return value.replaceAll("|", "\\|");
}

function share(count: number, total: number): string {
  if (total === 0) return "0.0%";
  return `${((count / total) * 100).toFixed(1)}%`;
}

export function renderCard(stats: DatasetStats, sourceName: string): string {
  const lines: string[] = [];
  lines.push(`# Dataset Card: ${sourceName}`, "");
  lines.push("Generated from local JSONL records.", "");
  lines.push("## Summary", "");
  lines.push(`- Records: ${stats.total}`);
  lines.push(`- Fields: ${Object.keys(stats.fields).length}`);
  lines.push(`- Label field: ${stats.labelField === null ? "not detected" : `\`${stats.labelField}\``}`);
  lines.push(`- Records without a label: ${stats.missingLabels}`, "");

  lines.push("## Label distribution", "");
  const labelEntries = sortedEntries(stats.labels);
  if (labelEntries.length === 0) {
    lines.push("No string labels were found.", "");
  } else {
    lines.push("| Label | Count | Share |");
    lines.push("| --- | ---: | ---: |");
    for (const [label, count] of labelEntries) {
      lines.push(`| ${escapeCell(label)} | ${count} | ${share(count, stats.total)} |`);
    }
    lines.push("");
  }

  lines.push("## Fields", "");
  lines.push("| Field | Present in | Coverage |");
  lines.push("| --- | ---: | ---: |");
  for (const [field, count] of sortedEntries(stats.fields)) {
    lines.push(`| ${escapeCell(field)} | ${count} | ${share(count, stats.total)} |`);
  }
  lines.push("");
  lines.push("## Reproduce", "");
  lines.push("```sh");
  lines.push(`dcard ${sourceName} --out CARD.md`);
  lines.push("```");
  return lines.join("\n") + "\n";
}
