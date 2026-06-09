# WebMCP FormKit Design

## Problem

Chrome's emerging agentic browsing checks make ordinary web forms more important: agents need a stable, declarative way to understand what a form does and what each parameter means. Most small product sites already have useful forms, but almost none have WebMCP attributes.

## Scope

`webmcp-formkit` is a local CLI for static HTML and built output folders. It scans forms, infers safe WebMCP metadata, writes reports, and can inject declarative attributes into copied HTML.

The first release deliberately avoids browser rendering checks and live MCP server behavior. Those are already covered by nearby projects in this repo family.

## Commands

- `scan <path>`: analyze HTML files and write JSON/Markdown reports.
- `inject <path>`: copy or update HTML with inferred WebMCP form attributes.
- `demo`: generate a tiny broken-and-fixed demo workspace.

## Data Flow

HTML files are parsed into form tools. Each form receives a candidate tool name, description, and field list. Findings are emitted for missing form metadata, unnamed fields, weak labels, and already complete forms.

## Verification

The release gate is `npm run check`, a demo generation run, and `npm pack --dry-run --ignore-scripts`.
