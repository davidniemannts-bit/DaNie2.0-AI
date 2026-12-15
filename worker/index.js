/**
 * DaNie AI — OpenAI Responses API proxy for Cloudflare Workers
 * Configure OPENAI_API_KEY as a Worker secret. Never put it in frontend files.
 */
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};
function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: cors });
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    if (request.method !== "POST") return json({error:"Method not allowed"},405);
    if (!env.OPENAI_API_KEY) return json({error:"OPENAI_API_KEY ist auf dem Worker nicht eingerichtet."},503);
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) return json({error:"Keine Chatnachrichten erhalten."},400);
      const messages = body.messages.slice(-30)
        .filter(m => ["user","assistant"].includes(m.role) && typeof m.content === "string")
        .map(m => ({role:m.role, content:m.content.slice(0,12000)}));
      if (!messages.length) return json({error:"Keine gültigen Chatnachrichten."},400);
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{"Authorization":`Bearer ${env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"gpt-5.5",
          instructions:"Du bist DaNie AI, ein hilfreicher, freundlicher KI-Assistent. Antworte standardmäßig auf Deutsch. Sei klar, ehrlich und altersgerecht.",
          input:messages,
          max_output_tokens:1200
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        return json({error:result.error?.message || "Die OpenAI API hat die Anfrage abgelehnt."},upstream.status);
      }
      const reply = (result.output || []).flatMap(item => item.content || [])
        .filter(part => part.type === "output_text")
        .map(part => part.text).join("\n");
      if (!reply) return json({error:"OpenAI hat keinen Text zurückgegeben."},502);
      return json({reply});
    } catch (error) {
      return json({error:"Serverfehler beim Verarbeiten der Chat-Anfrage."},500);
    }
  }
};
