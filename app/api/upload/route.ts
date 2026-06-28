import { NextRequest, NextResponse } from "next/server";
import { extractInvoiceFromPDF } from "@/lib/anthropic";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "File must be a PDF" }, { status: 400 });
  }

  try {
    const buffer = await file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const extracted = await extractInvoiceFromPDF(base64);
    return NextResponse.json(extracted);
  } catch (err: any) {
    return NextResponse.json(
      { error: "Could not parse invoice. " + err.message },
      { status: 500 }
    );
  }
}
