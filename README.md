# Sales Tax & VAT Landed-Cost Oracle

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northstar-venture-studio-tax-oracle-e807a0bf/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northstar-venture-studio-tax-oracle-e807a0bf)

Landed-cost tax estimates for commerce and procurement agents, covering all 50 US states and DC plus 60 global VAT/GST jurisdictions.

- **`estimate_landed_tax`**: estimates US sales tax or VAT/GST for one destination. Returns the statutory base rate, the average combined rate for US states, an estimated tax range, estimated landed cost, category treatment, B2B reverse-charge or exemption notes, and dated sources.
- **`compare_jurisdiction_tax`**: compares 2 to 6 jurisdictions (US states, DC, countries, Canadian provinces) for the same subtotal and ranks them by estimated tax.

Every result carries an Ed25519-signed receipt (kid `tax-ed25519-2026-12`).

This repository is the free MIT integration pack: client configuration for Claude and Cursor, a LangChain / x402 example, curl examples, and a receipt verifier. The hosted server is the product; no API key is required for the free tier.

- Live service: https://tax.northstarventurestudio.com
- Apify Store: [northstarventurestudio/tax-oracle](https://apify.com/northstarventurestudio/tax-oracle)
- MCP endpoint (Streamable HTTP): `https://tax.northstarventurestudio.com/mcp`

## Tools and pricing

| Tool | Input | Direct API price | Apify price |
| --- | --- | --- | --- |
| `estimate_landed_tax` | `country` (ISO-2 or English name), `state_or_province` (required for US, optional for Canada), amount, optional category and buyer type | 10 free calls/day per IP, then $0.005 USDC | $0.006 |
| `compare_jurisdiction_tax` | `jurisdictions` (2 to 6), amount, optional category and buyer type | 10 free calls/day per IP, then $0.005 USDC | $0.010 |

The direct free tier is shared across both tools and counted per IP per UTC day (IPv6 bucketed by /64). Paid direct calls settle in USDC on Base via x402 v2. Apify calls are billed per successful event through Apify.

Use `subtotal_usd`, or `subtotal` plus an ISO 4217 `currency` (for example `EUR`). No currency conversion is performed; results are in the input currency. If no subtotal is supplied, the estimate uses 100 units of currency.

Optional `item_category`: `physical_goods` (default), `digital_saas`, `digital_goods`, `groceries`, `clothing`, `services`. Optional `buyer_type`: `consumer` (default) or `b2b_vat_registered`.

In comparisons, prefix US states with `US-` (for example `US-CA`) and Canadian provinces with `CA-` (for example `CA-ON`). A bare code that is also a country code (CA, CO, DE, ID, IN, MT) means the country. A jurisdiction can also be an object such as `{"country":"US","state_or_province":"TX"}`.

## Install the MCP server

### Claude Code

```bash
claude mcp add --transport http tax-oracle https://tax.northstarventurestudio.com/mcp
```

See [`integrations/claude-mcp`](integrations/claude-mcp/README.md).

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "tax-oracle": {
      "url": "https://tax.northstarventurestudio.com/mcp"
    }
  }
}
```

See [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md).

### VS Code (GitHub Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "tax-oracle": {
      "type": "http",
      "url": "https://tax.northstarventurestudio.com/mcp"
    }
  }
}
```

### Any MCP client

```bash
curl -s https://tax.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## HTTP and x402

```bash
# Free tier
curl -s -X POST https://tax.northstarventurestudio.com/v1/estimate_landed_tax \
  -H 'content-type: application/json' \
  -d '{"country":"US","state_or_province":"CA","subtotal_usd":250,"item_category":"physical_goods","buyer_type":"consumer"}'

curl -s -X POST https://tax.northstarventurestudio.com/v1/compare_jurisdiction_tax \
  -H 'content-type: application/json' \
  -d '{"jurisdictions":["US-OR","US-CA","DE","CA-ON"],"subtotal_usd":1000}'

# After the free tier: HTTP 402 with a PAYMENT-REQUIRED header (x402 v2).
# Retry with a PAYMENT-SIGNATURE header; a settled response includes PAYMENT-RESPONSE.
```

More curl examples: [`integrations/curl`](integrations/curl/README.md). A LangChain tool that reads the x402 payment requirements: [`integrations/langchain-x402`](integrations/langchain-x402/README.md).

## Integration kits

| Kit | Path | What it does |
| --- | --- | --- |
| Claude MCP | [`integrations/claude-mcp`](integrations/claude-mcp/README.md) | Adds the remote MCP server to Claude Code and Claude Desktop. |
| Cursor MCP | [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md) | Adds the remote MCP server to Cursor, with a rule that tells the agent when to call it. |
| LangChain / x402 | [`integrations/langchain-x402`](integrations/langchain-x402/README.md) | LangChain.js tools over the HTTP API that surface x402 payment requirements instead of paying automatically. |
| curl | [`integrations/curl`](integrations/curl/README.md) | Plain HTTP and MCP JSON-RPC examples. |
| Receipt verifier | [`integrations/verify-receipt`](integrations/verify-receipt/README.md) | Verifies Ed25519 receipts against the public JWKS. |

## Verify a receipt

```bash
curl -s -X POST https://tax.northstarventurestudio.com/v1/estimate_landed_tax \
  -H 'content-type: application/json' \
  -d '{"country":"US","state_or_province":"CA","subtotal_usd":250,"item_category":"physical_goods","buyer_type":"consumer"}' > result.json

node integrations/verify-receipt/verify-receipt.mjs result.json https://tax.northstarventurestudio.com/.well-known/tax-jwks.json
```

Exit code 0 means the signature is valid for kid `tax-ed25519-2026-12`.

## Discovery

- Agent discovery: [`/llms.txt`](https://tax.northstarventurestudio.com/llms.txt), [`/.well-known/mcp.json`](https://tax.northstarventurestudio.com/.well-known/mcp.json), [`/.well-known/agent.json`](https://tax.northstarventurestudio.com/.well-known/agent.json), [`/.well-known/agent-card.json`](https://tax.northstarventurestudio.com/.well-known/agent-card.json), [`/openapi.json`](https://tax.northstarventurestudio.com/openapi.json)
- Supported jurisdictions: [`/v1/jurisdictions`](https://tax.northstarventurestudio.com/v1/jurisdictions)
- Health: [`/health`](https://tax.northstarventurestudio.com/health)
- Receipt public key: [`/.well-known/tax-jwks.json`](https://tax.northstarventurestudio.com/.well-known/tax-jwks.json)
- MCP Registry manifest: [`server.json`](server.json), name `io.github.northstar-venture-studio/tax-oracle`

## Data

- US rates: Tax Foundation, State and Local Sales Tax Rates, Midyear 2026 (as of July 1, 2026). "Average combined" is the population-weighted statewide average of state + local rates, not a ZIP-level rate. Responses say so.
- US category treatment for groceries, clothing, SaaS and digital goods: 2026 state taxability tables (Net Amount), groceries cross-checked against the Federation of Tax Administrators food-exemption table (January 2023 baseline, selected rows updated October 28, 2026).
- VAT/GST: Tax Foundation, VAT Rates in Europe 2026 (as of January 2026); Canada Revenue Agency GST/HST (Nova Scotia 14% since April 1, 2025) plus provincial components; VATCalc 2026 VAT & GST rates for other countries.
- Brazil has no single standard VAT rate recorded; the oracle returns no estimate rather than inventing one.
- Upcoming changes noted in responses: California and Colorado SaaS become taxable January 1, 2027; Vietnam's temporary 8% reduction is reported to end December 31, 2026.
- Estimates are informational, not tax advice. Customs duties are not included.

## License

The integration pack in this repository is MIT licensed. See [LICENSE](LICENSE).
