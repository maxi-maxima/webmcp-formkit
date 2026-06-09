import { describe, expect, it } from "vitest";
import { toMarkdown } from "../src/report.js";
import type { ProjectReport } from "../src/types.js";

describe("toMarkdown", () => {
  it("renders totals, discovered tools, and findings", () => {
    const report: ProjectReport = {
      totals: {
        files: 1,
        forms: 1,
        errors: 0,
        warnings: 1,
        info: 0
      },
      files: [
        {
          file: "index.html",
          forms: [
            {
              index: 1,
              selector: "form:nth-of-type(1)",
              action: "/signup",
              method: "post",
              name: "submit_signup",
              description: "Submit signup form",
              fields: [
                {
                  name: "email",
                  type: "email",
                  label: "Email",
                  required: true,
                  description: "Email"
                }
              ]
            }
          ],
          findings: [
            {
              severity: "warning",
              code: "missing-tooldescription",
              message: "Form is missing tooldescription.",
              file: "index.html",
              selector: "form:nth-of-type(1)"
            }
          ]
        }
      ]
    };

    const markdown = toMarkdown(report);

    expect(markdown).toContain("# WebMCP FormKit Report");
    expect(markdown).toContain("| Files | Forms | Errors | Warnings | Info |");
    expect(markdown).toContain("submit_signup");
    expect(markdown).toContain("missing-tooldescription");
  });
});
