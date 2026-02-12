
import { OpenAI } from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const { headers, sampleRows } = await request.json();

    if (!headers || !Array.isArray(headers)) {
        return NextResponse.json({ error: "Invalid headers" }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey || apiKey.includes("YOUR_")) {
        return NextResponse.json({ error: "OpenRouter API Key not configured" }, { status: 500 });
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: "https://openrouter.ai/api/v1",
    });

    const targetColumns = [
        "WORKINGTIME",
        "Duruş Süresi(Dk)",
        "Net Üretim Süresi (Dk)",
        "Üretilen Net Miktar",
        "Hatalı Üretim Miktarı",
        "TOPLAMURTIM",
        "Parça Üretim Süresi (Dk.)",
        "Toplam Cyctime (Dk)",
        "Tarih",
        "Hat"
    ];

    const prompt = `
  You are an expert data analyst. 
  I have an Excel file with the following headers: ${JSON.stringify(headers)}.
  Here is a sample of the data: ${JSON.stringify(sampleRows.slice(0, 2))}.

  I need to map these columns to my standard schema:
  ${JSON.stringify(targetColumns)}

  Rules:
  1. Return ONLY a valid JSON object where keys are my standard schema columns and values are the matching headers from the Excel file.
  2. If a column has no match, do NOT include it in the JSON.
  3. Mappings should be semantic (e.g., "Production Qty" -> "Üretilen Net Miktar").
  4. Response must be purely JSON, no markdown formatting.
  `;

    try {
        const completion = await openai.chat.completions.create({
            model: "meta-llama/llama-3.2-3b-instruct:free",
            messages: [{ role: "user", content: prompt }],
        });

        const content = completion.choices[0].message.content;

        // Attempt to parse JSON from response (handling potential markdown code blocks)
        const jsonStr = content?.replace(/```json/g, "").replace(/```/g, "").trim();
        const mapping = JSON.parse(jsonStr || "{}");

        return NextResponse.json({ mapping });
    } catch (error: any) {
        console.error("AI Mapping Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
