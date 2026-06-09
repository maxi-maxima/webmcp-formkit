import { describe, expect, it } from "vitest";
import { analyzeHtml } from "../src/analyze.js";

describe("analyzeHtml", () => {
  it("infers a WebMCP tool name, description, and parameter descriptions from a plain form", () => {
    const html = `
      <form action="/contact" method="post">
        <label for="email">Email address</label>
        <input id="email" name="email" type="email" required>
        <label>
          Message
          <textarea name="message" required></textarea>
        </label>
        <button>Send message</button>
      </form>
    `;

    const result = analyzeHtml("contact.html", html);

    expect(result.forms).toHaveLength(1);
    expect(result.forms[0]).toMatchObject({
      name: "submit_contact",
      description: "Submit contact form",
      fields: [
        {
          name: "email",
          type: "email",
          label: "Email address",
          required: true,
          description: "Email address"
        },
        {
          name: "message",
          type: "textarea",
          label: "Message",
          required: true,
          description: "Message"
        }
      ]
    });
    expect(result.findings.some((finding) => finding.code === "missing-toolname")).toBe(true);
  });

  it("injects declarative WebMCP attributes without replacing existing form semantics", () => {
    const html = `
      <form id="search" action="/search" method="get">
        <label for="q">Search query</label>
        <input id="q" name="q" type="search">
      </form>
    `;

    const result = analyzeHtml("search.html", html, { inject: true });

    expect(result.updatedHtml).toContain('toolname="search"');
    expect(result.updatedHtml).toContain('tooldescription="Search form"');
    expect(result.updatedHtml).toContain('toolparamdescription="Search query"');
    expect(result.updatedHtml).toContain('action="/search"');
    expect(result.updatedHtml).toContain('method="get"');
  });

  it("reports forms that cannot become useful tools because fields have no names", () => {
    const html = `
      <form aria-label="Newsletter">
        <input type="email" placeholder="Email">
        <button>Join</button>
      </form>
    `;

    const result = analyzeHtml("bad.html", html);

    expect(result.findings).toContainEqual(
      expect.objectContaining({
        severity: "error",
        code: "field-missing-name",
        selector: "form:nth-of-type(1)"
      })
    );
  });
});
