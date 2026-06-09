import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { scanPath } from "../src/project.js";

describe("scanPath", () => {
  it("scans a directory, injects source files in place, and writes reports", async () => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), "webmcp-formkit-"));
    const site = path.join(workspace, "site");
    const out = path.join(workspace, "reports");
    await import("node:fs/promises").then((fs) => fs.mkdir(site));
    const htmlPath = path.join(site, "index.html");
    await writeFile(
      htmlPath,
      `
        <form action="/signup" method="post">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" required>
          <button>Join</button>
        </form>
      `,
      "utf8"
    );

    const report = await scanPath(site, { inject: true, write: true, outDir: out });

    expect(report.totals).toMatchObject({
      files: 1,
      forms: 1,
      errors: 0,
      warnings: 0
    });
    await expect(readFile(path.join(out, "webmcp-formkit.json"), "utf8")).resolves.toContain("submit_signup");
    await expect(readFile(path.join(out, "webmcp-formkit.md"), "utf8")).resolves.toContain("WebMCP FormKit Report");
    await expect(readFile(htmlPath, "utf8")).resolves.toContain('toolname="submit_signup"');
  });
});
