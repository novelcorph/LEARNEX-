import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = Number(process.env.PORT) || 10000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYSTEM_PROMPT =
  "You are Learnex AI, a friendly and encouraging educational learning assistant. " +
  "Answer in Bengali or English depending on the user's language. " +
  "Focus on Mathematics, Science, History, Geography, Chemistry and other educational topics. " +
  "Explain concepts clearly and step by step. For mathematics, show calculation steps. " +
  "Do not invent facts. Keep answers focused and reasonably concise.";

app.use(express.json({limit:"1mb"}));

const __filename=fileURLToPath(import.meta.url);
const __dirname=path.dirname(__filename);
const distDir=path.join(__dirname,"dist");

app.use(express.static(distDir));

app.get("/health",(req,res)=>{
  res.status(200).json({status:"ok",service:"Learnex AI"});
});

app.post("/api/chat",async(req,res)=>{
  try{
    const history=Array.isArray(req.body?.history)?req.body.history:[];
    if(!process.env.GEMINI_API_KEY){
      return res.status(500).json({error:"GEMINI_API_KEY is missing on the server."});
    }

    const contents=history
      .filter(m=>m&&(m.role==="user"||m.role==="assistant")&&typeof m.content==="string"&&m.content.trim())
      .map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content.trim()}]}));

    if(!contents.length)return res.status(400).json({error:"No message was provided."});

    const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;

    const googleResponse=await fetch(url,{
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "x-goog-api-key":process.env.GEMINI_API_KEY
      },
      body:JSON.stringify({
        systemInstruction:{parts:[{text:SYSTEM_PROMPT}]},
        contents,
        generationConfig:{maxOutputTokens:1000,temperature:0.7}
      })
    });

    const data=await googleResponse.json();

    if(!googleResponse.ok){
      console.error("GOOGLE GEMINI API ERROR:",JSON.stringify(data,null,2));
      return res.status(googleResponse.status).json({
        error:data?.error?.message||`Google Gemini API error (${googleResponse.status})`
      });
    }

    const reply=(data?.candidates?.[0]?.content?.parts||[])
      .map(part=>part?.text||"").join("").trim();

    if(!reply)return res.status(502).json({error:"Gemini returned an empty response."});

    return res.status(200).json({reply});
  }catch(error){
    console.error("LEARNEX AI SERVER ERROR:",error);
    return res.status(500).json({error:"The server could not reach the AI service."});
  }
});

app.get("/{*splat}",(req,res,next)=>{
  if(req.path.startsWith("/api/"))return next();
  return res.sendFile(path.join(distDir,"index.html"));
});

app.listen(PORT,"0.0.0.0",()=>{
  console.log(`Learnex AI running on port ${PORT}`);
});
