import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import fg from "fast-glob";
import { analyzeHtml } from "./analyze.js";
import { toMarkdown } from "./report.js";
import type { AnalysisResult, ProjectReport } from "./types.js";

export interface ScanOptions {
  outDir?: string;
  inject?: boolean;
  write?: boolean;
}

export async function scanPath(target: string, options: ScanOptions = {}): Promise<ProjectReport> {
  const files = await findHtmlFiles(target);
  const analyses: AnalysisResult[] = [];

  for (const file of files) {
    const html = await readFile(file, "utf8");
    const analysis = analyzeHtml(file, html, { inject: options.inject });

    if (options.inject && options.write && analysis.updatedHtml) {
      await writeFile(file, analysis.updatedHtml, "utf8");
      const updatedAnalysis = analyzeHtml(file, analysis.updatedHtml);
      analyses.push(updatedAnalysis);
    } else {
      analyses.push(analysis);
    }
  }

  const report = buildReport(analyses);
  if (options.outDir) {
    await writeReports(report, options.outDir);
  }

  return report;
}

export function buildReport(files: AnalysisResult[]): ProjectReport {
  const findings = files.flatMap((file) => file.findings);
  return {
    files,
    totals: {
      files: files.length,
      forms: files.reduce((count, file) => count + file.forms.length, 0),
      errors: findings.filter((finding) => finding.severity === "error").length,
      warnings: findings.filter((finding) => finding.severity === "warning").length,
      info: findings.filter((finding) => finding.severity === "info").length
    }
  };
}

export async function writeReports(report: ProjectReport, outDir: string): Promise<void> {
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "webmcp-formkit.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
  await writeFile(path.join(outDir, "webmcp-formkit.md"), toMarkdown(report), "utf8");
}

async function findHtmlFiles(target: string): Promise<string[]> {
  const normalized = path.resolve(target);
  const stats = await import("node:fs/promises").then((fs) => fs.stat(normalized));

  if (stats.isFile()) {
    return [normalized];
  }

  return fg(["**/*.html", "**/*.htm"], {
    cwd: normalized,
    absolute: true,
    onlyFiles: true,
    ignore: ["node_modules/**", "dist/**", "coverage/**", "reports/**"]
  });
}
