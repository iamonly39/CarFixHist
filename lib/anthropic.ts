import Anthropic from "@anthropic-ai/sdk";
import type { ExtractedInvoice } from "./types";

const SYSTEM_PROMPT = `You are a vehicle service invoice parser. Extract structured data from automotive repair invoices.

Return ONLY valid JSON with this exact structure:
{
  "vehicleYear": number,
  "vehicleMake": string,
  "vehicleModel": string,
  "vin": string,
  "mileage": number,
  "date": "YYYY-MM-DD",
  "dealer": string,
  "invoiceNo": string,
  "lineItems": [
    {
      "description": string,
      "category": "routine_maintenance" | "repair" | "diagnostic" | "inspection" | "recall" | "discount",
      "labor": number,
      "parts": number,
      "total": number
    }
  ],
  "laborTotal": number,
  "partsTotal": number,
  "taxTotal": number,
  "grandTotal": number
}

Category rules:
- routine_maintenance: oil changes, tire rotation, fluid services, filters, scheduled maintenance
- repair: replacing broken/worn parts (brakes, sensors, pumps, etc.)
- diagnostic: code scans, inspections to diagnose a problem
- inspection: multipoint inspection, safety checks
- recall: manufacturer recall work
- discount: discounts or credits

Use 0 for missing numbers. Return only JSON, no markdown.`;

let anthropic: Anthropic | null = null;

function client() {
  if (anthropic) return anthropic;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("Missing ANTHROPIC_API_KEY env var");
  anthropic = new Anthropic({ apiKey });
  return anthropic;
}

export async function extractInvoiceFromPDF(
  base64Data: string
): Promise<ExtractedInvoice> {
  const response = await client().messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: { type: "base64", media_type: "application/pdf", data: base64Data },
          },
          { type: "text", text: "Extract all invoice data from this document." },
        ],
      },
    ],
  });

  const block = response.content.find((b) => b.type === "text");
  const text = block && block.type === "text" ? block.text : "";
  const clean = text.replace(/```json|```/g, "").trim();

  let parsed: ExtractedInvoice;
  try {
    parsed = JSON.parse(clean);
  } catch {
    throw new Error("Claude returned non-JSON output while parsing the invoice");
  }
  return parsed;
}
