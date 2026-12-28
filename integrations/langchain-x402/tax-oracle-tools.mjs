// Sales Tax & VAT Landed-Cost Oracle — LangChain.js tools over the HTTP API, with x402 payment requirements surfaced.
// MIT. Node >= 18. Requires @langchain/core and zod (see package.json).
//
// These tools never pay automatically. While the free tier lasts, a call returns the signed result.
// After the free tier, the service answers HTTP 402; the tool returns the decoded x402 v2 payment
// requirements so the calling agent (or its wallet) can decide whether to pay.
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { pathToFileURL } from "node:url";

export const BASE_URL = process.env.TAX_ORACLE_BASE_URL || "https://tax.northstarventurestudio.com";

function decodePaymentRequired(header) {
  if (!header) return null;
  try {
    return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  } catch {
    try {
      return JSON.parse(header);
    } catch {
      return { raw: header };
    }
  }
}

export async function callTaxOracle(tool, input, { paymentSignature } = {}) {
  const headers = { "content-type": "application/json" };
  if (paymentSignature) headers["PAYMENT-SIGNATURE"] = paymentSignature;
  const res = await fetch(`${BASE_URL}/v1/${tool}`, { method: "POST", headers, body: JSON.stringify(input) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  if (res.status === 402) {
    return {
      status: 402,
      payment_required: true,
      payment: decodePaymentRequired(res.headers.get("payment-required")),
      body,
      note: "Free tier exhausted. Pay $0.005 USDC on Base via x402 and retry with a PAYMENT-SIGNATURE header.",
    };
  }
  return { status: res.status, ...body };
}

const amount = {
  subtotal_usd: z.number().min(0).max(100000000).optional().describe("Subtotal in USD."),
  subtotal: z.number().min(0).max(100000000).optional().describe("Subtotal in the given currency (alternative to subtotal_usd). No currency conversion is performed."),
  currency: z.string().optional().describe("ISO 4217 currency of subtotal, e.g. USD, EUR. Default USD."),
  item_category: z.enum(["physical_goods", "digital_saas", "digital_goods", "groceries", "clothing", "services"]).optional(),
  buyer_type: z.enum(["consumer", "b2b_vat_registered"]).optional(),
};

const estimateSchema = z.object({
  country: z.string().describe("ISO 3166-1 alpha-2 country code or English country name. Example: US, DE, CA."),
  state_or_province: z.string().optional().describe("US state (required when country is US) or Canadian province/territory."),
  ...amount,
});

const compareSchema = z.object({
  jurisdictions: z.array(z.union([
    z.string(),
    z.object({ country: z.string(), state_or_province: z.string().optional() }),
  ])).min(2).max(6).describe("2 to 6 jurisdictions, e.g. US-TX, DE, CA-ON."),
  ...amount,
});

export const estimateLandedTax = new DynamicStructuredTool({
  name: "estimate_landed_tax",
  description:
    "Use before a commerce or procurement agent commits to a purchase: estimate US sales tax or global VAT/GST and landed cost for a destination. Returns dated sources and an Ed25519-signed receipt.",
  schema: estimateSchema,
  func: async (input) => JSON.stringify(await callTaxOracle("estimate_landed_tax", input)),
});

export const compareJurisdictionTax = new DynamicStructuredTool({
  name: "compare_jurisdiction_tax",
  description:
    "Use when choosing between destinations, warehouses, or suppliers: compare 2 to 6 jurisdictions and rank them by estimated sales tax or VAT/GST. Returns dated sources and an Ed25519-signed receipt.",
  schema: compareSchema,
  func: async (input) => JSON.stringify(await callTaxOracle("compare_jurisdiction_tax", input)),
});

export const taxOracleTools = [estimateLandedTax, compareJurisdictionTax];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const estimate = await estimateLandedTax.invoke({ country: "US", state_or_province: "CA", subtotal_usd: 250, item_category: "physical_goods", buyer_type: "consumer" });
  const compare = await compareJurisdictionTax.invoke({ jurisdictions: ["US-OR", "US-CA", "DE", "CA-ON"], subtotal_usd: 1000 });
  console.log(estimate);
  console.log(compare);
}
