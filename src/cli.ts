#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Command } from "commander";
import pc from "picocolors";
import { scanPath } from "./project.js";

const program = new Command();

program
  .name("webmcp-formkit")
  .description("Turn ordinary HTML forms into declarative WebMCP tool surfaces.")
  .version("0.1.0");

program
  .command("scan")
  .argument("<path>", "HTML file or directory to scan")
  .option("--out <dir>", "write JSON and Markdown reports", "reports/webmcp-formkit")
  .option("--json", "print JSON to stdout")
  .action(async (target: string, options: { out: string; json?: boolean }) => {
    const report = await scanPath(target, { outDir: options.out });
    if (options.json) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    printSummary(report);
    console.log(`Reports: ${options.out}`);
  });

program
  .command("inject")
  .argument("<path>", "HTML file or directory to update in place")
  .option("--out <dir>", "write reports", "reports/webmcp-formkit")
  .action(async (target: string, options: { out: string }) => {
    const report = await scanPath(target, { inject: true, write: true, outDir: options.out });
    printSummary(report);
    console.log(`Updated source files in place.`);
    console.log(`Reports: ${options.out}`);
  });

program.command("demo").option("--out <dir>", "demo output directory", "reports/demo").action(async (options: { out: string }) => {
  const siteDir = path.join(options.out, "site");
  await mkdir(siteDir, { recursive: true });
  const htmlPath = path.join(siteDir, "index.html");
  await writeFile(
    htmlPath,
    `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>WebMCP FormKit Demo</title></head>
  <body>
    <h1>Demo signup</h1>
    <form action="/signup" method="post">
      <label for="email">Email</label>
      <input id="email" name="email" type="email" required>
      <label for="plan">Plan</label>
      <select id="plan" name="plan" required>
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </select>
      <button type="submit">Join waitlist</button>
    </form>
  </body>
</html>
`,
    "utf8"
  );

  const report = await scanPath(siteDir, {
    inject: true,
    write: true,
    outDir: options.out
  });
  printSummary(report);
  console.log(`Demo site: ${siteDir}`);
  console.log(`Reports: ${options.out}`);
});

program.parse();

function printSummary(report: Awaited<ReturnType<typeof scanPath>>): void {
  const status = report.totals.errors > 0 ? pc.red("FAIL") : report.totals.warnings > 0 ? pc.yellow("WARN") : pc.green("PASS");
  console.log(`WebMCP FormKit ${status}`);
  console.log(`Files: ${report.totals.files}`);
  console.log(`Forms: ${report.totals.forms}`);
  console.log(`Errors: ${report.totals.errors}`);
  console.log(`Warnings: ${report.totals.warnings}`);
}
