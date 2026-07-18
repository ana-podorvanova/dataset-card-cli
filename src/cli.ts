import { readFile, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { collectStats, parseJsonl } from "./stats.ts";
import { renderCard } from "./card.ts";

interface CliOptions {
  input: string;
  out: string;
  help: boolean;
}

const USAGE = `Usage: dcard <data.jsonl> --out CARD.md

Read JSONL records, count fields and labels, then write a markdown card.`;

export function parseArgs(argv: string[]): CliOptions {
  let input = "";
  let out = "CARD.md";
  let help = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--out") {
      const value = argv[index + 1];
      if (value === undefined) throw new Error("--out needs a file path");
      out = value;
      index += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    } else if (input === "") {
      input = arg;
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }
  if (!help && input === "") throw new Error("missing JSONL input file");
  return { input, out, help };
}

export async function run(argv: string[]): Promise<number> {
  const options = parseArgs(argv);
  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  const text = await readFile(options.input, "utf8");
  const records = parseJsonl(text);
  const stats = collectStats(records);
  const card = renderCard(stats, basename(options.input));
  await writeFile(resolve(options.out), card, "utf8");
  console.log(`wrote ${options.out} for ${stats.total} records`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`dcard: ${message}`);
      process.exitCode = 1;
    });
}
