// import { NextResponse } from "next/server";

// const GROQ_API_URL = process.env.GROQ_API_URL || "https://api.groq.com/v1/complete";
// const GROQ_API_KEY = process.env.GROQ_API_KEY;

// function extractReplyFromGroqResponse(resBody: any): string {
//   if (!resBody) return "";
//   if (typeof resBody === "string") return resBody;
//   if (resBody.reply && typeof resBody.reply === "string") return resBody.reply;
//   if (resBody.output_text && typeof resBody.output_text === "string") return resBody.output_text;
//   if (resBody.text && typeof resBody.text === "string") return resBody.text;
//   if (resBody.choices && Array.isArray(resBody.choices) && resBody.choices[0]) {
//     const c = resBody.choices[0];
//     if (typeof c === "string") return c;
//     if (c.message && c.message.content) return c.message.content;
//     if (c.text) return c.text;
//   }
//   if (resBody.outputs && Array.isArray(resBody.outputs) && resBody.outputs[0]) {
//     const o = resBody.outputs[0];
//     if (o.content && typeof o.content === "string") return o.content;
//     if (o.text && typeof o.text === "string") return o.text;
//     if (o?.data?.text && typeof o.data.text === "string") return o.data.text;
//   }
//   try { return JSON.stringify(resBody); } catch { return String(resBody); }
// }

// export async function POST(req: Request) {
//   try {
//     if (!GROQ_API_KEY) {
//       return NextResponse.json({ error: "Missing GROQ_API_KEY in environment." }, { status: 500 });
//     }

//     const body = await req.json().catch(() => ({}));
//     const message = typeof body?.message === "string" ? body.message : JSON.stringify(body);

//     const payload = {
//       model: "llama-3.3-70b-versatile",
//       input: message,
//       max_output_tokens: 512,
//       temperature: 0.2,
//       top_p: 0.95,
//     };

//     const res = await fetch(GROQ_API_URL, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${GROQ_API_KEY}`,
//       },
//       body: JSON.stringify(payload),
//     });

//     const text = await res.text();
//     const contentType = res.headers.get("content-type") || "";

//     if (!res.ok) {
//       let details = text;
//       try { const parsed = JSON.parse(text); details = parsed?.error || parsed?.message || JSON.stringify(parsed); } catch {}
//       return NextResponse.json({ error: "Upstream error", status: res.status, details }, { status: 502 });
//     }

//     let parsedBody: any = null;
//     if (contentType.includes("application/json")) {
//       try { parsedBody = JSON.parse(text); } catch { parsedBody = null; }
//     }

//     const reply = extractReplyFromGroqResponse(parsedBody) || text || "";

//     if (!reply) return NextResponse.json({ error: "No reply from model", raw: text }, { status: 502 });

//     return NextResponse.json({ reply });
//   } catch (err: any) {
//     return NextResponse.json({ error: "Server error", details: err?.message || String(err) }, { status: 500 });
//   }
// }
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const apiKey = process.env.GROQ_API_KEY;
    
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a helpful AI study buddy. Keep answers short and friendly." },
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    });

    const data = await response.json();
    const reply = data.choices[0]?.message?.content || "Sorry, no reply";
    
    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ reply: "Error. Try again." });
  }
}
