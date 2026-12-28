# curl examples

Base URL: `https://tax.northstarventurestudio.com`

## Health and discovery

```bash
curl -s https://tax.northstarventurestudio.com/health
curl -s https://tax.northstarventurestudio.com/llms.txt
curl -s https://tax.northstarventurestudio.com/v1/jurisdictions
curl -s https://tax.northstarventurestudio.com/.well-known/tax-jwks.json
```

## Estimate landed tax

```bash
curl -s -X POST https://tax.northstarventurestudio.com/v1/estimate_landed_tax \
  -H 'content-type: application/json' \
  -d '{"country":"US","state_or_province":"CA","subtotal_usd":250,"item_category":"physical_goods","buyer_type":"consumer"}'

# VAT in another currency
curl -s -X POST https://tax.northstarventurestudio.com/v1/estimate_landed_tax \
  -H 'content-type: application/json' \
  -d '{"country":"DE","subtotal":100,"currency":"EUR","buyer_type":"b2b_vat_registered"}'
```

Use `subtotal_usd`, or `subtotal` plus an ISO 4217 `currency` (for example `EUR`). No currency conversion is performed; results are in the input currency. If no subtotal is supplied, the estimate uses 100 units of currency.

Optional `item_category`: `physical_goods` (default), `digital_saas`, `digital_goods`, `groceries`, `clothing`, `services`. Optional `buyer_type`: `consumer` (default) or `b2b_vat_registered`.

In comparisons, prefix US states with `US-` (for example `US-CA`) and Canadian provinces with `CA-` (for example `CA-ON`). A bare code that is also a country code (CA, CO, DE, ID, IN, MT) means the country. A jurisdiction can also be an object such as `{"country":"US","state_or_province":"TX"}`.

## Compare jurisdictions

```bash
curl -s -X POST https://tax.northstarventurestudio.com/v1/compare_jurisdiction_tax \
  -H 'content-type: application/json' \
  -d '{"jurisdictions":["US-OR","US-CA","DE","CA-ON"],"subtotal_usd":1000}'
```

## MCP over JSON-RPC

```bash
curl -s https://tax.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'

curl -s https://tax.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"estimate_landed_tax","arguments":{"country":"US","state_or_province":"CA","subtotal_usd":250,"item_category":"physical_goods","buyer_type":"consumer"}}}'
```

## Paid calls (x402 v2)

The tools share 10 free calls/day per IP, then cost $0.005 USDC per call on Base. Show the payment requirements without paying:

```bash
curl -s -i -X POST https://tax.northstarventurestudio.com/v1/estimate_landed_tax \
  -H 'content-type: application/json' \
  -d '{"country":"US","state_or_province":"CA","subtotal_usd":250,"item_category":"physical_goods","buyer_type":"consumer"}'
```

Once the free tier is used, the response is HTTP 402 with a `PAYMENT-REQUIRED` header. A paying client retries with a `PAYMENT-SIGNATURE` header, and a settled response includes `PAYMENT-RESPONSE`.
