/**
 * DaNie AI — Gemini API proxy for Cloudflare Workers.
 * Keep GEMINI_API_KEY in Worker Secrets. Never expose it in frontend code.
 */
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS, GET","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json; charset=utf-8"};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:cors});}
const SYSTEM_PROMPT="Du bist DaNie AI, ein hilfreicher, freundlicher KI-Assistent. Antworte standardmäßig auf Deutsch. Sei klar, ehrlich und altersgerecht.";
function cleanMessages(input){return input.slice(-30).filter(m=>["user","assistant"].includes(m.role)&&typeof m.content==="string").map(m=>({role:m.role,content:m.content.slice(0,12000)}));}
async function callGemini(messages,env){
  if(!env.GEMINI_API_KEY)return json({error:"GEMINI_API_KEY ist als Cloudflare-Worker-Secret noch nicht eingerichtet."},503);
  const contents=messages.map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]}));
  const model=env.GEMINI_MODEL||"gemini-2.5-flash";
  const endpoint="https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent";
  const upstream=await fetch(endpoint,{method:"POST",headers:{"x-goog-api-key":env.GEMINI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM_PROMPT}]},contents,generationConfig:{maxOutputTokens:1200,temperature:0.7}})});
  const result=await upstream.json().catch(()=>({}));
  if(!upstream.ok)return json({error:result.error?.message||"Die Gemini API hat die Anfrage abgelehnt."},upstream.status);
  const reply=(result.candidates?.[0]?.content?.parts||[]).filter(p=>typeof p.text==="string").map(p=>p.text).join("\n");
  return reply?json({reply}):json({error:"Gemini hat keinen Text zurückgegeben. Möglicherweise wurde die Anfrage durch Sicherheitsregeln blockiert."},502);
}
export default {async fetch(request,env){
  if(request.method==="OPTIONS")return new Response(null,{headers:cors});
  if(request.method==="GET")return json({ok:true,service:"DaNie AI Worker",provider:"gemini",model:env.GEMINI_MODEL||"gemini-2.5-flash"});
  if(request.method!=="POST")return json({error:"Method not allowed"},405);
  try{const body=await request.json();if(!Array.isArray(body.messages)||!body.messages.length)return json({error:"Keine Chatnachrichten erhalten."},400);const messages=cleanMessages(body.messages);if(!messages.length)return json({error:"Keine gültigen Chatnachrichten."},400);return await callGemini(messages,env);}
  catch(error){return json({error:"Serverfehler beim Verarbeiten der Chat-Anfrage."},500);}
}};