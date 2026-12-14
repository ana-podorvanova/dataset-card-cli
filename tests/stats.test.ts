import test from "node:test";
import assert from "node:assert/strict";
import { collectStats, parseJsonl, sortedEntries } from "../src/stats.ts";
import { renderCard } from "../src/card.ts";

const sample = [
  '{"text":"a","label":"positive"}',
  '{"text":"b","label":"negative"}',
  '{"text":"c","labels":["positive","short"]}',
  '{"text":"d"}',
].join("\n");

test("parseJsonl skips blank lines and returns objects", () => {
  const records = parseJsonl(`${sample}\n\n`);
  assert.equal(records.length, 4);
  assert.equal(records[0].text, "a");
});

test("parseJsonl reports the line number for bad JSON", () => {
  assert.throws(() => parseJsonl('{"ok":true}\nnot json\n'), /line 2/);
});

test("collectStats counts fields and string labels", () => {
  const stats = collectStats(parseJsonl(sample));
  assert.equal(stats.total, 4);
  assert.equal(stats.labelField, "label");
  assert.equal(stats.fields.text, 4);
  assert.equal(stats.labels.positive, 1);
  assert.equal(stats.missingLabels, 2);
});

test("collectStats handles label arrays", () => {
  const records = parseJsonl('{"labels":["a","b"]}\n{"labels":["b"]}\n');
  const stats = collectStats(records);
  assert.deepEqual(stats.labels, { a: 1, b: 2 });
});

test("collectStats handles empty input", () => {
  const stats = collectStats([]);
  assert.equal(stats.total, 0);
  assert.equal(stats.labelField, null);
  assert.deepEqual(stats.labels, {});
  assert.equal(stats.missingLabels, 0);
});

test("sortedEntries orders by count then name", () => {
  assert.deepEqual(sortedEntries({ b: 1, a: 1, c: 3 }), [["c", 3], ["a", 1], ["b", 1]]);
});

test("renderCard includes summary and label table", () => {
  const card = renderCard(collectStats(parseJsonl(sample)), "sample.jsonl");
  assert.match(card, /# Dataset Card: sample\.jsonl/);
  assert.match(card, /Records: 4/);
  assert.match(card, /\| positive \| 1 \|/);
  assert.match(card, /dcard sample\.jsonl --out CARD\.md/);
});
