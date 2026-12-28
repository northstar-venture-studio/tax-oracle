# Cursor MCP setup

Endpoint (Streamable HTTP, no API key for the free tier): `https://tax.northstarventurestudio.com/mcp`

## Add the server

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). A copy is in [`mcp.snippet.json`](mcp.snippet.json).

```json
{
  "mcpServers": {
    "tax-oracle": {
      "url": "https://tax.northstarventurestudio.com/mcp"
    }
  }
}
```

Then open Cursor Settings, MCP, and confirm `tax-oracle` shows its two tools.

## Optional rule

Copy [`tax.mdc`](tax.mdc) to `.cursor/rules/tax.mdc` so the agent estimates sales tax or VAT/GST before it commits to a purchase.

## Tools

- `estimate_landed_tax` — `country`, `state_or_province` (required for US), `subtotal_usd` or `subtotal` + `currency`, optional `item_category`, `buyer_type`
- `compare_jurisdiction_tax` — `jurisdictions` (2 to 6), `subtotal_usd` or `subtotal` + `currency`, optional `item_category`, `buyer_type`

Free tier: 10 calls/day per IP across both tools, then $0.005 USDC per call via x402 on Base.
