# Claude MCP setup

Sales Tax & VAT Landed-Cost Oracle is a remote Streamable HTTP MCP server. No API key is needed for the free tier (10 calls/day per IP across both tools, then $0.005 USDC per call via x402 on Base).

Endpoint: `https://tax.northstarventurestudio.com/mcp`

## Claude Code

```bash
claude mcp add --transport http tax-oracle https://tax.northstarventurestudio.com/mcp
claude mcp list
```

## Claude Desktop

Add to `claude_desktop_config.json` (Settings, Developer, Edit Config). Claude Desktop connects to remote servers through `mcp-remote`:

```json
{
  "mcpServers": {
    "tax-oracle": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://tax.northstarventurestudio.com/mcp"]
    }
  }
}
```

Restart Claude Desktop after saving.

## Tools

- `estimate_landed_tax` — `{"country":"US","state_or_province":"CA","subtotal_usd":250,"item_category":"physical_goods","buyer_type":"consumer"}`
- `compare_jurisdiction_tax` — `{"jurisdictions":["US-OR","US-CA","DE","CA-ON"],"subtotal_usd":1000}`

Ask, for example: "Before I check out, estimate the sales tax on a $250 order shipped to California."

Each result includes an Ed25519-signed receipt. Verify it with [`../verify-receipt`](../verify-receipt/README.md).
