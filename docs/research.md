# Research Notes

This project was selected after checking the user's existing local public-launch projects and avoiding overlap with:

- `mcp-fire-drill`: MCP / agent security drills
- `context-cal`: agent context budget auditing
- `screenlint`: rendered UI checking
- `mcp-flightcheck`: MCP server contract checks

The strongest current signal is Chrome's emerging Agentic Browsing surface:

- Chrome for Developers describes WebMCP as a proposed web standard for exposing structured tools to AI agents through JavaScript and annotated HTML forms.
- Lighthouse's Agentic Browsing category evaluates deterministic signals for machine interaction rather than a normal 0-100 weighted score.
- The Forms missing declarative WebMCP audit specifically checks for forms missing `toolname` and `tooldescription`, and recommends adding `toolparamdescription` to inputs.
- The `llms.txt` audit shows that Chrome is experimenting with machine-readable web affordances beyond human-facing UI.

The narrow opportunity is therefore not another agent configuration checker. It is a practical migration tool for product teams that already have forms and want a low-risk way to make them agent-readable.

Sources:

- https://developer.chrome.com/docs/ai/webmcp
- https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring
- https://developer.chrome.com/docs/lighthouse/agentic-browsing/forms-missing-declarative-webmcp
- https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt
