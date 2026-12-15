/**
 * DaNie AI — secure AI provider proxy for Cloudflare Workers.
 * Default provider: OpenAI. To use Claude, set AI_PROVIDER=claude
 * and configure ANTHROPIC_API_KEY as a Worker secret.
 * Never put provider API keys in frontend files or GitHub.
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
const SYSTEM_PROMPT = "Du bist DaNie AI, ein hilfreicher, freundlicher KI-Assistent. Antworte standardmäßig auf Deutsch. Sei klar, ehrlich und altersgerecht.";
function cleanMessages(input) {
  return input.slice(-30)
    .filter(m => ["user","assistant"].includes(m.role) && typeof m.content === "string")
    .map(m => ({role:m.role, content:m.content.slice(0,12000)}));
}
async function callOpenAI(messages, env) {
  if (!env.OPENAI_API_KEY) return json({error:"OPENAI_API_KEY ist auf dem Worker nicht eingerichtet."},503);
  const upstream = await fetch("https://api.openai.com/v1/responses", {
    method:"POST",
    headers:{"Authorization":`Bearer ${env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
    body:JSON.stringify({
      model:env.OPENAI_MODEL || "gpt-5.5",
      instructions:SYSTEM_PROMPT,
      input:messages,
      max_output_tokens:1200
    })
  });
  const result = await upstream.json();
  if (!upstream.ok) return json({error:result.error?.message || "Die OpenAI API hat die Anfrage abgelehnt."},upstream.status);
  const reply = (result.output || []).flatMap(item => item.content || [])
    .filter(part => part.type === "output_text").map(part => part.text).join("\n");
  return reply ? json({reply}) : json({error:"OpenAI hat keinen Text zurückgegeben."},502);
}
async function callClaude(messages, env) {
  if (!env.ANTHROPIC_API_KEY) return json({error:"ANTHROPIC_API_KEY ist auf dem Worker nicht eingerichtet."},503);
  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST",
    headers:{
      "x-api-key":env.ANTHROPIC_API_KEY,
      "anthropic-version":"2023-06-01",
      "content-type":"application/json"
    },
    body:JSON.stringify({
      model:env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      system:SYSTEM_PROMPT,
      messages,
      max_tokens:1200
    })
  });
  const result = await upstream.json();
  if (!upstream.ok) return json({error:result.error?.message || "Die Claude API hat die Anfrage abgelehnt."},upstream.status);
  const reply = (result.content || []).filter(part => part.type === "text").map(part => part.text).join("\n");
  return reply ? json({reply}) : json({error:"Claude hat keinen Text zurückgegeben."},502);
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null,{headers:cors});
    if (request.method === "GET") return json({ok:true,service:"DaNie AI Worker",providers:["claude","openai"]});
    if (request.method !== "POST") return json({error:"Method not allowed"},405);
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) return json({error:"Keine Chatnachrichten erhalten."},400);
      const messages = cleanMessages(body.messages);
      if (!messages.length) return json({error:"Keine gültigen Chatnachrichten."},400);
      const provider = String(body.provider || env.AI_PROVIDER || "openai").toLowerCase();
      if (provider === "claude") return await callClaude(messages,env);
      if (provider === "openai") return await callOpenAI(messages,env);
      return json({error:"Unbekannter AI_PROVIDER. Erlaubt sind openai oder claude."},400);
    } catch (error) {
      return json({error:"Serverfehler beim Verarbeiten der Chat-Anfrage."},500);
    }
  }
};
