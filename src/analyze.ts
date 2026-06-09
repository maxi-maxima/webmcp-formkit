import { HTMLElement, NodeType, parse } from "node-html-parser";
import type { AnalysisResult, AnalyzeOptions, FieldDescription, Finding, FormTool } from "./types.js";

export function analyzeHtml(file: string, html: string, options: AnalyzeOptions = {}): AnalysisResult {
  const root = parse(html, {
    blockTextElements: {
      script: true,
      noscript: true,
      style: true,
      pre: true
    }
  });
  const forms = root.querySelectorAll("form");
  const findings: Finding[] = [];
  const tools: FormTool[] = [];

  forms.forEach((form, formIndex) => {
    const selector = `form:nth-of-type(${formIndex + 1})`;
    const fields = collectFields(form);
    const submitText = firstText(form.querySelector("button[type=submit]")) || firstText(form.querySelector("button"));
    const existingName = form.getAttribute("toolname");
    const toolName = existingName || inferToolName(form, submitText);
    const toolDescription = form.getAttribute("tooldescription") || inferToolDescription(form, submitText);
    const action = form.getAttribute("action") || undefined;
    const method = form.getAttribute("method") || undefined;

    if (!existingName) {
      findings.push({
        severity: "warning",
        code: "missing-toolname",
        message: "Form is missing toolname.",
        file,
        selector
      });
    }

    if (!form.getAttribute("tooldescription")) {
      findings.push({
        severity: "warning",
        code: "missing-tooldescription",
        message: "Form is missing tooldescription.",
        file,
        selector
      });
    }

    if (fields.length === 0) {
      findings.push({
        severity: "error",
        code: "field-missing-name",
        message: "Form has no named fields that an agent can submit.",
        file,
        selector
      });
    }

    const unnamedControls = form
      .querySelectorAll("input, textarea, select")
      .filter((control) => !control.getAttribute("name") && control.getAttribute("type") !== "submit");

    for (const control of unnamedControls) {
      findings.push({
        severity: "error",
        code: "field-missing-name",
        message: `Field is missing a name attribute: ${summarizeControl(control)}.`,
        file,
        selector
      });
    }

    const tool: FormTool = {
      index: formIndex + 1,
      selector,
      action,
      method,
      name: toolName,
      description: toolDescription,
      fields
    };
    tools.push(tool);

    if (options.inject) {
      form.setAttribute("toolname", tool.name);
      form.setAttribute("tooldescription", tool.description);
      for (const field of fields) {
        const control = findControlByName(form, field.name);
        if (control && !control.getAttribute("toolparamdescription")) {
          control.setAttribute("toolparamdescription", field.description || field.label || field.name);
        }
      }
    }
  });

  return {
    file,
    forms: tools,
    findings,
    updatedHtml: options.inject ? root.toString() : undefined
  };
}

function collectFields(form: HTMLElement): FieldDescription[] {
  return form
    .querySelectorAll("input, textarea, select")
    .filter((control) => {
      const type = (control.getAttribute("type") || control.tagName.toLowerCase()).toLowerCase();
      return Boolean(control.getAttribute("name")) && !["submit", "button", "reset", "hidden"].includes(type);
    })
    .map((control) => {
      const name = control.getAttribute("name") || "";
      const type = inferFieldType(control);
      const label = findLabel(form, control);
      const description = control.getAttribute("toolparamdescription") || control.getAttribute("aria-label") || label || humanize(name);

      return {
        name,
        type,
        label,
        required: control.hasAttribute("required"),
        description
      };
    });
}

function inferFieldType(control: HTMLElement): string {
  const tag = control.tagName.toLowerCase();
  if (tag === "textarea" || tag === "select") {
    return tag;
  }
  return (control.getAttribute("type") || "text").toLowerCase();
}

function inferToolName(form: HTMLElement, submitText?: string): string {
  const id = form.getAttribute("id");
  if (id) {
    return slug(id);
  }

  const action = form.getAttribute("action");
  if (action) {
    const lastPart = action
      .split(/[/?#]/)
      .filter(Boolean)
      .at(-1);
    if (lastPart) {
      return `submit_${slug(lastPart)}`;
    }
  }

  if (submitText) {
    return slug(submitText);
  }

  const aria = form.getAttribute("aria-label");
  return aria ? slug(aria) : "submit_form";
}

function inferToolDescription(form: HTMLElement, submitText?: string): string {
  const aria = form.getAttribute("aria-label");
  if (aria) {
    return `${sentenceCase(aria)} form`;
  }

  const id = form.getAttribute("id");
  if (id) {
    return `${sentenceCase(id)} form`;
  }

  const action = form.getAttribute("action");
  if (action) {
    const lastPart = action
      .split(/[/?#]/)
      .filter(Boolean)
      .at(-1);
    if (lastPart) {
      return `Submit ${humanize(lastPart)} form`;
    }
  }

  if (submitText) {
    return `${sentenceCase(submitText)} form`;
  }

  return "Submit form";
}

function findControlByName(form: HTMLElement, name: string): HTMLElement | undefined {
  const escapedName = name.replaceAll('"', '\\"');
  return form.querySelector(`[name="${escapedName}"]`) || undefined;
}

function findLabel(form: HTMLElement, control: HTMLElement): string | undefined {
  const id = control.getAttribute("id");
  if (id) {
    const label = form.querySelector(`label[for="${id.replaceAll('"', '\\"')}"]`);
    const labelText = firstText(label);
    if (labelText) {
      return labelText;
    }
  }

  let parent = control.parentNode;
  while (parent && parent.nodeType === NodeType.ELEMENT_NODE) {
    const element = parent as HTMLElement;
    if (element.tagName.toLowerCase() === "label") {
      const labelText = firstText(element);
      if (labelText) {
        return labelText;
      }
    }
    parent = parent.parentNode;
  }

  const aria = control.getAttribute("aria-label");
  if (aria) {
    return aria.trim();
  }

  const placeholder = control.getAttribute("placeholder");
  return placeholder?.trim() || undefined;
}

function firstText(element?: HTMLElement | null): string | undefined {
  const text = element?.textContent.replace(/\s+/g, " ").trim();
  return text || undefined;
}

function slug(value: string): string {
  const normalized = value
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return normalized || "form_tool";
}

function humanize(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function sentenceCase(value: string): string {
  const human = humanize(value);
  return human ? `${human.slice(0, 1).toUpperCase()}${human.slice(1)}` : "Submit";
}

function summarizeControl(control: HTMLElement): string {
  const tag = control.tagName.toLowerCase();
  const type = control.getAttribute("type");
  const id = control.getAttribute("id");
  const parts = [tag];
  if (type) {
    parts.push(`type=${type}`);
  }
  if (id) {
    parts.push(`id=${id}`);
  }
  return parts.join(" ");
}
