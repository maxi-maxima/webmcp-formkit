# Contributing

Thanks for improving WebMCP FormKit.

## Local Setup

```bash
npm install
npm run check
```

## Development Rules

- Keep the tool local-first.
- Do not add model calls for metadata inference.
- Prefer conservative attributes over clever guesses.
- Add tests for parser, report, and CLI behavior when changing output.

## Pull Requests

Please include:

- the problem being fixed
- before/after examples
- verification output from `npm run check`
