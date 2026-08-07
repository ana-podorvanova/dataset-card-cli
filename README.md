# dataset-card-cli

A small TypeScript CLI that reads JSONL records and writes a markdown dataset card. I built it while learning how to summarize label counts without pulling in a data frame library.

## What it does

- reads one JSON object per line
- counts how often each field appears
- finds `label`, `labels`, `category`, or `class` as the label field
- counts string labels and string items inside label arrays
- writes a card with summary, label distribution, field coverage, and a reproduce command

## Usage

```sh
node --experimental-strip-types src/cli.ts data.jsonl --out CARD.md
```

The output path defaults to `CARD.md` when `--out` is omitted.

Example input:

```jsonl
{"text":"first","label":"positive"}
{"text":"second","labels":["positive","short"]}
```

The card includes a label table and a field coverage table. Labels are counted per item, so an array with two labels adds one count to each label.

## Notes and limits

- blank lines are skipped; malformed JSON stops the run with the line number
- only string labels are counted
- records without a detected label are reported in the summary
- large files are loaded into memory because this is a learning project

## Tests

```sh
npm test
```

The tests cover JSONL parsing, label arrays, field counts, sorting, and the markdown output.
