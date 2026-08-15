import React,{useEffect,useRef,useState} from "react";
import {Menu,Plus,Send,Trash2,X} from "lucide-react";

const SUGGESTIONS=[
"Explain photosynthesis like I'm 12",
"Quiz me on the French Revolution",
"Solve 2x + 5 = 17 step by step",
"Explain how neural networks learn"
];
const HELLO={id:"hello-msg",role:"assistant",content:"Hello! I'm Learnex AI. Ask me a question in Bengali or English and I'll help you learn step by step."};
const id=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`;
const makeChat=(title="New session")=>({id:id(),title,messages:[HELLO]});

async function getReply(history){
 const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({history})});
 let d={}; try{d=await r.json()}catch{}
 if(!r.ok)throw new Error(d?.error||"AI request failed.");
 return d.reply||"I couldn't generate a response just now.";
}

function Mark({size=30}){return <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
<circle cx="38" cy="60" r="24" stroke="#232A2E" strokeWidth="11"/><circle cx="50" cy="37" r="24" stroke="#2FA79E" strokeWidth="11"/><circle cx="62" cy="60" r="24" stroke="#31388F" strokeWidth="11"/></svg>}

export default function LearnexAI(){
 const [chats,setChats]=useState(()=>[makeChat()]);
 const [active,setActive]=useState(null);
 const [input,setInput]=useState("");
 const [typing,setTyping]=useState(false);
 const [open,setOpen]=useState(true);
 const scroll=useRef(null);
 useEffect(()=>setActive(a=>a||chats[0]?.id||null),[chats]);
 const chat=chats.find(c=>c.id===active)||chats[0];
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight},[chat?.messages,typing]);

 const update=(id,fn)=>setChats(p=>p.map(c=>c.id===id?fn(c):c));
 async function send(text){
  const content=(text??input).trim(); if(!content||typing||!chat)return;
  const cid=chat.id, user={id:id(),role:"user",content};
  const prior=chat.messages.filter(m=>m.id!=="hello-msg");
  update(cid,c=>({...c,title:c.messages.filter(m=>m.role==="user").length?c.title:content.slice(0,40),messages:[...c.messages,user]}));
  setInput("");setTyping(true);
  try{const reply=await getReply([...prior,user]);update(cid,c=>({...c,messages:[...c.messages,{id:id(),role:"assistant",content:reply}]}))}
  catch(e){update(cid,c=>({...c,messages:[...c.messages,{id:id(),role:"assistant",content:e.message||"Something went wrong reaching Learnex AI. Please try again."}]}))}
  finally{setTyping(false)}
 }
 function newChat(){const c=makeChat();setChats(p=>[c,...p]);setActive(c.id);setInput("")}
 function del(cid,e){e.stopPropagation();setChats(p=>{const n=p.filter(c=>c.id!==cid);if(!n.length){const c=makeChat();setActive(c.id);return[c]}if(cid===active)setActive(n[0].id);return n})}

 const C={bg:"#F6F7F5",side:"#EEF1EF",border:"#DEE3E0",text:"#1C2422",muted:"#6B7A77",faint:"#8FA09C",active:"#DCEAE7",teal:"#2FA79E"};
 return <div style={{fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",background:C.bg,color:C.text,height:"100dvh",display:"flex",overflow:"hidden"}}>
  <aside style={{width:open?264:0,minWidth:open?264:0,background:C.side,borderRight:`1px solid ${C.border}`,overflow:"hidden",transition:"width .2s ease,min-width .2s ease",display:"flex",flexDirection:"column"}}>
   <div style={{padding:"18px 16px 12px"}}><div style={{display:"flex",alignItems:"center",gap:9,marginBottom:18}}><Mark size={28}/><strong style={{fontSize:19}}>Learnex AI</strong></div>
   <button onClick={newChat} style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"10px 12px",borderRadius:10,border:`1px solid ${C.border}`,background:"#fff",cursor:"pointer"}}><Plus size={16}/>New session</button></div>
   <div style={{flex:1,overflowY:"auto",padding:"4px 10px"}}><div style={{fontSize:11,color:C.faint,padding:8,fontWeight:700}}>RECENT</div>
    {chats.map(c=><div key={c.id} onClick={()=>setActive(c.id)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"9px 10px",borderRadius:8,marginBottom:2,cursor:"pointer",background:c.id===active?C.active:"transparent",color:c.id===active?C.text:C.muted,fontSize:13.5}}><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.title}</span><Trash2 size={14} style={{opacity:.55}} onClick={e=>del(c.id,e)}/></div>)}
   </div><div style={{padding:14,borderTop:`1px solid ${C.border}`,fontSize:12,color:C.faint}}>Live educational AI</div>
  </aside>
  <main style={{flex:1,minWidth:0,display:"flex",flexDirection:"column"}}>
   <header style={{padding:"12px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:12}}><button onClick={()=>setOpen(v=>!v)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",padding:4}}>{open?<X size={18}/>:<Menu size={18}/>}</button><span style={{fontSize:13.5,color:C.muted,fontWeight:600}}>{chat?.title||"Learnex AI"}</span></header>
   <section ref={scroll} style={{flex:1,overflowY:"auto",padding:"24px 0"}}><div style={{maxWidth:720,margin:"0 auto",padding:"0 20px"}}>
    {chat?.messages.map(m=><div key={m.id} style={{display:"flex",marginBottom:22,gap:12,flexDirection:m.role==="user"?"row-reverse":"row"}}><div style={{width:28,height:28,borderRadius:8,flexShrink:0,background:m.role==="user"?"#D5DDDA":"#fff",border:m.role==="user"?"none":`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center"}}>{m.role==="user"?"Y":<Mark size={16}/>}</div><div style={{background:m.role==="user"?C.active:"#fff",border:m.role==="user"?"none":`1px solid ${C.border}`,borderRadius:14,padding:"11px 15px",fontSize:14.5,lineHeight:1.55,whiteSpace:"pre-wrap",maxWidth:"80%"}}>{m.content}</div></div>)}
    {typing&&<div style={{display:"flex",gap:12,marginBottom:22}}><div style={{width:28,height:28,borderRadius:8,background:"#fff",border:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center"}}><Mark size={16}/></div><div style={{background:"#fff",border:`1px solid ${C.border}`,borderRadius:14,padding:"13px 16px",color:C.teal}}>•••</div></div>}
    {chat?.messages.filter(m=>m.role==="user").length===0&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,maxWidth:560,marginLeft:40}}>{SUGGESTIONS.map(s=><button key={s} onClick={()=>send(s)} style={{textAlign:"left",padding:"12px 14px",borderRadius:10,border:`1px solid ${C.border}`,background:"#fff",color:C.text,fontSize:13.5,cursor:"pointer"}}>{s}</button>)}</div>}
   </div></section>
   <footer style={{padding:"14px 20px 20px"}}><div style={{maxWidth:720,margin:"0 auto",display:"flex",alignItems:"flex-end",gap:8,background:"#fff",border:`1px solid ${C.border}`,borderRadius:14,padding:"8px 8px 8px 16px"}}><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Message Learnex AI..." rows={1} style={{flex:1,background:"transparent",border:"none",fontSize:14.5,fontFamily:"inherit",resize:"none",padding:"8px 0"}}/><button onClick={()=>send()} disabled={!input.trim()||typing} style={{width:34,height:34,borderRadius:9,border:"none",background:input.trim()&&!typing?C.teal:"#E4E9E6",color:"#fff",cursor:input.trim()&&!typing?"pointer":"default",display:"flex",alignItems:"center",justifyContent:"center"}}><Send size={15}/></button></div><div style={{textAlign:"center",fontSize:11.5,color:C.faint,marginTop:10}}>Learnex AI can make mistakes. Check important information.</div></footer>
  </main>
 </div>
}
