/**
 * CART3R AI SHORTS — single-file app
 * Node.js 20+, Express, Render.
 *
 * Routes and the complete mobile/PWA frontend are served from this file.
 * Replicate model input schemas vary; adjust REPLICATE_MODEL_INPUT below
 * if your selected model expects different fields.
 */
"use strict";

const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#090b12"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icon.svg">
<link rel="stylesheet" href="/styles.css"><title>CART3R AI SHORTS</title></head>
<body><main class="shell">
<header><div class="logo">C</div><div><small>CREATOR STUDIO</small><h1>CART3R <span>AI SHORTS</span></h1></div><div class="online">● ONLINE</div></header>
<section class="hero"><small>YOUR SHORT-FORM CONTENT ENGINE</small><h2>Turn an idea into<br><em>a Short.</em></h2><p>Find a topic, build a script, and generate vertical video.</p></section>
<section class="panel"><div class="sectiontop"><div><small>01 / TOPIC GENERATOR</small><h3>What are we making?</h3></div><b class="pill">9:16 FORMAT</b></div>
<label for="topic">VIDEO TOPIC</label><textarea id="topic" rows="3" maxlength="180" placeholder="Example: 5 mysteries scientists still can't explain"></textarea>
<div class="actions"><button id="random" class="secondary">Random topic</button><button id="make" class="primary">Create script →</button></div><p id="message" class="message">Ready when you are.</p></section>
<section id="scriptPanel" class="panel hidden"><small>02 / YOUR SCRIPT</small><h3 id="scriptTitle">Video script</h3><div id="script" class="script"></div><button id="generate" class="primary wide">Generate AI video →</button><p class="fine">AI video generation may incur charges from your provider.</p></section>
<section id="videoPanel" class="panel hidden"><small>03 / VIDEO OUTPUT</small><h3>Your generation</h3><p id="videoStatus" class="message">Starting…</p><video id="player" controls playsinline class="hidden"></video><a id="download" class="primary wide hidden" href="#" download>Download video</a></section>
<footer><span>CART3R SYSTEMS</span><span>BUILT FOR THE NEXT FRAME</span></footer></main><script src="/app.js" defer></script></body></html>`;

const css = `:root{color-scheme:dark;--bg:#090b12;--panel:#141a28;--line:#283247;--muted:#9aa5b8;--white:#f5f7fb;--green:#a5f36b}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#1c2944,transparent 38%),var(--bg);color:var(--white);font-family:system-ui,-apple-system,sans-serif}.shell{max-width:760px;margin:auto;padding:24px 16px calc(30px + env(safe-area-inset-bottom))}header{display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--line);padding-bottom:18px}.logo{width:42px;height:42px;border-radius:12px;background:var(--green);color:#10150b;display:grid;place-items:center;font-size:25px;font-weight:900}small{color:var(--green);font-size:10px;letter-spacing:1.8px;font-weight:800}h1{font-size:15px;margin:4px 0;letter-spacing:1px}h1 span{color:var(--muted)}.online{margin-left:auto;font-size:10px;color:var(--muted)}.online:first-letter{color:var(--green)}.hero{padding:46px 2px 28px}.hero h2{font-size:clamp(42px,10vw,68px);line-height:.98;letter-spacing:-3px;margin:12px 0}.hero em{font-style:normal;color:var(--green)}.hero p,.message,.fine{color:var(--muted);font-size:13px}.panel{background:linear-gradient(145deg,#171e2d,#101520);border:1px solid var(--line);border-radius:18px;padding:20px;margin-bottom:16px}.sectiontop{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}h3{font-size:21px;margin:6px 0 16px}.pill{font-size:9px;color:var(--muted);border:1px solid var(--line);border-radius:30px;padding:7px 9px}label{display:block;font-size:10px;color:var(--muted);font-weight:800;letter-spacing:1.3px;margin-bottom:8px}textarea{width:100%;background:#0b1019;border:1px solid #30394b;border-radius:12px;padding:14px;color:white;font:inherit;resize:vertical}textarea:focus{outline:1px solid var(--green)}.actions{display:flex;gap:10px;margin-top:12px}button,.wide{border:0;border-radius:11px;padding:14px 16px;min-height:48px;font-weight:800;font-size:13px;cursor:pointer;text-align:center;text-decoration:none}.primary{background:var(--green);color:#10150b;flex:1}.secondary{background:#283247;color:white}.wide{display:block;width:100%}button:disabled{opacity:.55}.script{display:grid;gap:10px;margin:15px 0}.part{background:#0b1019;border:1px solid var(--line);border-radius:10px;padding:12px}.part b{display:block;color:var(--green);font-size:10px;letter-spacing:1px;margin-bottom:6px}.part p{margin:0;font-size:14px;line-height:1.5}video{width:100%;margin:12px 0;border-radius:12px;background:#000}.fine{font-size:10px}.hidden{display:none!important}footer{display:flex;justify-content:space-between;color:#657087;font-size:9px;letter-spacing:1px;padding:18px 2px}@media(max-width:420px){.panel{padding:16px}.actions{flex-direction:column}}`;
const js = `"use strict";
const $=id=>document.getElementById(id);let topic="";
const ideas=["5 unbelievable facts about the ocean","The strangest unsolved mysteries in history","What would happen if Earth stopped spinning?","Animals with abilities that seem impossible","The most expensive mistakes ever made"];
function status(t){$("message").textContent=t}
function renderScript(s){$("scriptTitle").textContent=s.title;$("script").replaceChildren(...[["HOOK",s.hook],...(s.scenes||[]).map((x,i)=>["SCENE "+(i+1),x]),["CLOSING",s.closing]].map(([a,b])=>{let d=document.createElement("div"),h=document.createElement("b"),p=document.createElement("p");d.className="part";h.textContent=a;p.textContent=b;d.append(h,p);return d}));$("scriptPanel").classList.remove("hidden")}
$("random").onclick=()=>{$("topic").value=ideas[Math.floor(Math.random()*ideas.length)];status("Topic selected. Tap Create script.")};
$("make").onclick=async()=>{topic=$("topic").value.trim();if(topic.length<3)return status("Enter a topic with at least 3 characters.");$("make").disabled=true;status("Building your script…");try{let r=await fetch("/api/script",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic})}),d=await r.json();if(!r.ok)throw Error(d.error);renderScript(d.script);status("Your script is ready.")}catch(e){status(e.message)}finally{$("make").disabled=false}};
$("generate").onclick=async()=>{if(!topic)return;$("generate").disabled=true;$("videoPanel").classList.remove("hidden");$("videoStatus").textContent="Contacting video provider…";try{let r=await fetch("/api/video",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic})}),d=await r.json();if(!r.ok)throw Error(d.error||"Generation failed");if(d.output)return showVideo(d.output);if(d.id){for(let i=0;i<36;i++){await new Promise(x=>setTimeout(x,5000));let q=await fetch("/api/predictions/"+encodeURIComponent(d.id)),v=await q.json();if(!q.ok)throw Error(v.error);$("videoStatus").textContent="Generation status: "+v.status;if(v.status==="succeeded"&&v.output)return showVideo(v.output);if(["failed","canceled"].includes(v.status))throw Error(v.error||"Generation failed")}$("videoStatus").textContent="Still processing. Check your Replicate dashboard later."}else $("videoStatus").textContent=d.message||"Request accepted."}catch(e){$("videoStatus").textContent=e.message}finally{$("generate").disabled=false}};
function showVideo(u){$("player").src=u;$("player").classList.remove("hidden");$("download").href=u;$("download").classList.remove("hidden");$("videoStatus").textContent="Video ready. Preview or download your MP4."}
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));`;

app.get("/", (_req,res)=>res.type("html").send(html));
app.get("/styles.css", (_req,res)=>res.type("text/css").send(css));
app.get("/app.js", (_req,res)=>res.type("application/javascript").send(js));
app.get("/manifest.webmanifest", (_req,res)=>res.type("application/manifest+json").send({
  name:"CART3R AI SHORTS",short_name:"CART3R Shorts",start_url:"/",display:"standalone",
  background_color:"#090b12",theme_color:"#090b12",
  icons:[{src:"/icon.svg",sizes:"any",type:"image/svg+xml",purpose:"any maskable"}]
}));
app.get("/icon.svg", (_req,res)=>res.type("image/svg+xml").send(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="90" fill="#a5f36b"/><text x="50%" y="58%" font-size="340" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#10150b">C</text></svg>'
));
app.get("/sw.js", (_req,res)=>res.type("application/javascript").send(
  'const C="cart3r-v1";self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["/","/styles.css","/app.js","/manifest.webmanifest","/icon.svg"]))));self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));self.addEventListener("fetch",e=>{if(e.request.method==="GET"&&new URL(e.request.url).origin===self.location.origin)e.respondWith(caches.match(e.request).then(x=>x||fetch(e.request)))})'
));
app.get("/api/health",(_req,res)=>res.json({ok:true,service:"CART3R AI SHORTS",replicateConfigured:!!process.env.REPLICATE_API_TOKEN}));
function fallback(topic){return {title:topic+" — the surprising story",hook:"You won't believe this about "+topic+".",scenes:["Here's what most people don't know about "+topic+".","The details are more surprising than they first seem.","Once you understand the background, the story makes more sense.","That's why "+topic+" is worth knowing about."],closing:"Follow for more quick stories."}}
app.post("/api/script",(req,res)=>{const t=typeof req.body?.topic==="string"?req.body.topic.trim():"";if(t.length<3||t.length>180)return res.status(400).json({error:"Topic must be between 3 and 180 characters."});res.json({script:fallback(t)})});
app.post("/api/video",async(req,res)=>{const t=typeof req.body?.topic==="string"?req.body.topic.trim():"";if(t.length<3||t.length>180)return res.status(400).json({error:"Enter a valid topic."});if(!process.env.REPLICATE_API_TOKEN)return res.status(503).json({error:"Add REPLICATE_API_TOKEN in Render Environment before generating videos."});const model=process.env.REPLICATE_MODEL||"minimax/video-01";if(!/^[\\w.-]+\\/[\\w.-]+$/.test(model))return res.status(400).json({error:"REPLICATE_MODEL must be owner/model."});try{const r=await fetch("https://api.replicate.com/v1/models/"+model+"/predictions",{method:"POST",headers:{Authorization:"Bearer "+process.env.REPLICATE_API_TOKEN,"Content-Type":"application/json","Prefer":"wait=1"},body:JSON.stringify({input:{prompt:"Create an engaging vertical 9:16 short-form video about: "+t+". Cinematic visuals, no logos."}})});const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.detail||d.title||"Replicate request failed.",details:d});const output=typeof d.output==="string"?d.output:Array.isArray(d.output)?d.output.find(x=>typeof x==="string"):null;res.json({id:d.id,status:d.status,output:output||null,message:"Prediction started."})}catch(e){res.status(502).json({error:"Could not contact Replicate.",details:e.message})}});
app.get("/api/predictions/:id",async(req,res)=>{if(!process.env.REPLICATE_API_TOKEN)return res.status(503).json({error:"Missing Replicate token."});if(!/^[\\w-]{5,100}$/.test(req.params.id))return res.status(400).json({error:"Invalid prediction ID."});try{const r=await fetch("https://api.replicate.com/v1/predictions/"+encodeURIComponent(req.params.id),{headers:{Authorization:"Bearer "+process.env.REPLICATE_API_TOKEN}});const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.detail||"Could not check prediction."});const output=typeof d.output==="string"?d.output:Array.isArray(d.output)?d.output.find(x=>typeof x==="string"):null;res.json({id:d.id,status:d.status,output:output||null,error:d.error||null})}catch(e){res.status(502).json({error:e.message})}});
app.listen(PORT,()=>console.log("CART3R AI SHORTS listening on "+PORT));
