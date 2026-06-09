import type { ProjectReport } from "./types.js";

export function toMarkdown(report: ProjectReport): string {
  const lines: string[] = [
    "# WebMCP FormKit Report",
    "",
    "| Files | Forms | Errors | Warnings | Info |",
    "| ---: | ---: | ---: | ---: | ---: |",
    `| ${report.totals.files} | ${report.totals.forms} | ${report.totals.errors} | ${report.totals.warnings} | ${report.totals.info} |`,
    "",
    "## Tools",
    ""
  ];

  for (const file of report.files) {
    for (const form of file.forms) {
      lines.push(`### ${form.name}`);
      lines.push("");
      lines.push(`- File: \`${file.file}\``);
      lines.push(`- Selector: \`${form.selector}\``);
      lines.push(`- Description: ${form.description}`);
      if (form.action) {
        lines.push(`- Action: \`${form.action}\``);
      }
      if (form.method) {
        lines.push(`- Method: \`${form.method}\``);
      }
      lines.push("");
      lines.push("| Field | Type | Required | Description |");
      lines.push("| --- | --- | --- | --- |");
      for (const field of form.fields) {
        lines.push(
          `| \`${field.name}\` | ${field.type} | ${field.required ? "yes" : "no"} | ${field.description || ""} |`
        );
      }
      lines.push("");
    }
  }

  lines.push("## Findings");
  lines.push("");

  const findings = report.files.flatMap((file) => file.findings);
  if (findings.length === 0) {
    lines.push("No findings.");
    lines.push("");
    return lines.join("\n");
  }

  lines.push("| Severity | Code | File | Selector | Message |");
  lines.push("| --- | --- | --- | --- | --- |");
  for (const finding of findings) {
    lines.push(
      `| ${finding.severity} | \`${finding.code}\` | \`${finding.file}\` | ${finding.selector ? `\`${finding.selector}\`` : ""} | ${finding.message} |`
    );
  }
  lines.push("");

  return lines.join("\n");
}
