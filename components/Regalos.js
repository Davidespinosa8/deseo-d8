"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download, ShareAndroid, Whatsapp, Lock, Spark, Play, Gamepad } from "iconoir-react";
import Orbita from "./Orbita";
import { LAUNCH, MEDIA, countdown, cleanName, getCollection, validWish, randomWish, storageKey } from "@/lib/deseos2027";

const dots = Array.from({length: 32}, (_, i) => ({ x: (i * 73 + 17) % 100, y: (i * 47 + 9) % 100, size: i % 5 === 0 ? 3 : 1.5, delay: (i % 9) * -.73 }));
const pad = n => String(n).padStart(2, "0");
const year = "2027";

function Mark() { return <span className="brand"><span className="brand-monogram">D<span>8</span></span><span className="brand-word">CREATIVE</span></span>; }

function Envelope({locked, opening, onOpen, reduceMotion, greeting, remaining, preview}) {
  const duration=reduceMotion?0:.78;
  const transition={duration,ease:[.76,0,.24,1]};
  return <motion.section className="full-envelope" aria-label="Sobre de Navidad D8" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.2}}>
    <div className="envelope-interior" aria-hidden="true"><span>D8</span></div>
    <motion.div className="full-side full-left" aria-hidden="true" initial={false} animate={{x:opening?"-110%":"0%"}} transition={transition}/>
    <motion.div className="full-side full-right" aria-hidden="true" initial={false} animate={{x:opening?"110%":"0%"}} transition={transition}/>
    <motion.div className="full-bottom" aria-hidden="true" initial={false} animate={{y:opening?"110%":"0%"}} transition={transition}/>
    <motion.div className="full-flap" aria-hidden="true" initial={false} animate={{y:opening?"-110%":"0%"}} transition={transition}><div className="full-flap-line"/></motion.div>
    <motion.div className="envelope-address" initial={false} animate={{opacity:opening?0:1,y:opening?-30:0}} transition={{duration:reduceMotion?0:.25}}>
      <Mark/><span className="envelope-to">{greeting}</span><h1>Un deseo<br/><em>para tu 2027.</em></h1>
    </motion.div>
    <motion.button className="full-seal-button" type="button" onClick={onOpen} disabled={locked||opening} aria-label={locked?"Sobre cerrado hasta Navidad":"Abrir el sobre de Navidad"} initial={false} animate={{opacity:opening?0:1,scale:opening ? .65 : 1}} transition={{duration:reduceMotion?0:.22}} whileTap={{scale:.94}}>
      <span className="full-seal"><span className="seal-inner">D<span>8</span></span></span>
    </motion.button>
    <motion.div className="envelope-instruction" initial={false} animate={{opacity:opening?0:1,y:opening?18:0}} transition={{duration:reduceMotion?0:.25}}>
      {locked?<><p><Lock width={15} height={15}/> Tu regalo se abre en</p><div className="countdown" aria-label="Tiempo restante">{remaining.map((n,i)=><div key={i}><b>{pad(n)}</b><small>{["DÍAS","HORAS","MIN","SEG"][i]}</small></div>)}</div><small>25 de diciembre · 00:00 h · Argentina</small></>:<><p>Tocá el sello para abrir</p><span className="envelope-sub">Una sorpresa de D8 Creative</span></>}
    </motion.div>
    <motion.div className="envelope-edition" animate={{opacity:opening?0:1}}>NAVIDAD 2026{preview?" · VISTA PREVIA":""}</motion.div>
  </motion.section>;
}

function wrapLines(ctx, text, maxWidth) {
  const lines = []; let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
async function cardBlob(name, collection, phrase) {
  const canvas = document.createElement("canvas"); canvas.width = 1080; canvas.height = 1350;
  const c = canvas.getContext("2d"); if (!c) throw Error("Canvas no disponible");
  const bg = c.createLinearGradient(0, 0, 1080, 1350); bg.addColorStop(0, "#26211a"); bg.addColorStop(.55, "#11100e"); bg.addColorStop(1, "#080907"); c.fillStyle = bg; c.fillRect(0,0,1080,1350);
  const light = c.createRadialGradient(540,360,10,540,360,650); light.addColorStop(0,"rgba(224,188,121,.13)"); light.addColorStop(1,"rgba(224,188,121,0)"); c.fillStyle=light; c.fillRect(0,0,1080,1350);
  c.strokeStyle="#80673d"; c.lineWidth=2; c.strokeRect(50,50,980,1250); c.strokeStyle="#403524"; c.strokeRect(66,66,948,1218);
  c.textAlign="center"; c.fillStyle="#e0bc79"; c.font="bold 36px Arial"; c.fillText("D8 CREATIVE",540,145);
  c.strokeStyle="#e0bc79"; c.lineWidth=2; c.save(); c.translate(540,214); c.rotate(Math.PI/4); c.strokeRect(-12,-12,24,24); c.restore(); c.font="92px Georgia"; c.fillStyle="#f5ecd9"; c.fillText(year,540,346);
  c.fillStyle="#e0bc79"; c.font="26px Arial"; c.fillText(collection.title.toUpperCase(),540,420);
  const recipient = name ? "Para " + name : "Un deseo para vos";
  c.font="italic 34px Georgia"; c.fillStyle="#e0bc79"; wrapLines(c,recipient,850).slice(0,2).forEach((line,i)=>c.fillText(line,540,488+i*44));
  c.font="54px Georgia"; c.fillStyle="#f5ecd9"; let lines=wrapLines(c,phrase,810); let size=54;
  while (lines.length > 7 && size > 38) { size-=2; c.font=size+"px Georgia"; lines=wrapLines(c,phrase,810); }
  const lineHeight=size*1.28; const start=790-(lines.length-1)*lineHeight/2;
  lines.forEach((line,i)=>c.fillText(line,540,start+i*lineHeight));
  c.strokeStyle="#80673d"; c.beginPath(); c.moveTo(440,1080); c.lineTo(640,1080); c.stroke();
  c.fillStyle="#e0bc79"; c.font="italic 36px Georgia"; c.fillText("Gracias por ser parte de mi año.",540,1150);
  c.font="24px Arial"; c.fillText("DAVID ESPINOSA  ·  D8 CREATIVE",540,1220);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("No se pudo crear la tarjeta")),"image/png"));
}

export default function Regalo() {
  const [config,setConfig] = useState(null);
  const [now,setNow] = useState(0);
  const [stage,setStage] = useState("cover");
  const [wish,setWish] = useState(null);
  const [opening,setOpening] = useState(false);
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const videoRef=useRef(null), selectedRef=useRef(false), finalRef=useRef(false), openingTimer=useRef(null);
  const reduceMotion=useReducedMotion();
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    const name=cleanName(params.get("para") || params.get("nombre"));
    const preview=params.get("preview")==="1";
    const key=storageKey(name,preview) + (preview ? ":v3" : "");
    let previous=null;
    try { previous=JSON.parse(localStorage.getItem(key)); } catch {}
    if (validWish(previous)) setWish(previous);
    setConfig({name,preview,key}); setNow(Date.now());
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>{clearInterval(timer);clearTimeout(openingTimer.current);};
  },[]);
  const locked=!config?.preview && now<LAUNCH;
  const collection=wish ? getCollection(wish.collection) : null;
  const phrase=collection?.wishes[wish.index] || "";
  const variant=wish ? MEDIA[wish.media] : null;
  function openEnvelope(){
    if(locked||selectedRef.current) return;
    selectedRef.current=true; finalRef.current=false;
    const value=wish||randomWish();
    setWish(value); if(!wish) void persist(value);
    setOpening(true);
    openingTimer.current=setTimeout(()=>{setStage("video");setOpening(false)},reduceMotion?0:800);
  }
  function resetPreview(){ try{localStorage.removeItem(config.key)}catch{} setWish(null);setOpening(false);selectedRef.current=false;finalRef.current=false;setStage("cover");setNotice(""); }
  async function persist(value) {
    try { localStorage.setItem(config.key,JSON.stringify(value)); } catch {}
    if (config.preview || !process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return;
    try {
      const [{auth,db},{signInAnonymously},{doc,setDoc,serverTimestamp}] = await Promise.all([import("@/lib/firebase"),import("firebase/auth"),import("firebase/firestore")]);
      const user=auth.currentUser || (await signInAnonymously(auth)).user;
      await setDoc(doc(db,"usuarios",user.uid),{deseo2027:{collection:value.collection,index:value.index,media:value.media,fecha:serverTimestamp()}},{merge:true});
    } catch { /* La experiencia no depende de Firebase. */ }
  }
  function reveal() {
    if(finalRef.current) return;
    finalRef.current=true; setStage("final");
    if (!reduceMotion) import("canvas-confetti").then(({default:confetti})=>confetti({particleCount:95,spread:76,origin:{y:.72},colors:["#dfbd7d","#ffefd0","#ac8749"],disableForReducedMotion:true})).catch(()=>{});
  }
  function sharedUrl() { const url=new URL(window.location.href); url.search=""; url.hash=""; return url.toString(); }
  function download(blob) {
    const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="Mi-deseo-2027-D8.png"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  async function exportCard(share=false) {
    if(busy) return; setBusy(true); setNotice("");
    try {
      const blob=await cardBlob(config.name,collection,phrase);
      if(share) {
        const file=new File([blob],"Mi-deseo-2027-D8.png",{type:"image/png"});
        if(navigator.canShare?.({files:[file]})) { await navigator.share({files:[file],title:"Mi deseo para 2027",text:"Un deseo para 2027 · D8 Creative"}); }
        else { download(blob); setNotice("Tarjeta descargada. Ya podés compartirla en tus historias."); }
      } else { download(blob); setNotice("Tu tarjeta está lista."); }
    } catch(error) { if(error.name!=="AbortError") setNotice("No se pudo compartir la imagen. Intentá descargarla."); }
    finally {setBusy(false);}
  }
  function whatsapp() {
    const message="Mi deseo para 2027: “"+phrase+"”\n\nDescubrí el tuyo: "+sharedUrl();
    window.open("https://wa.me/?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
  }

  if(!config) return <main className="initial"><Mark/></main>;
  const remaining=countdown(now);
  const greeting=config.name ? "Para " + config.name : "Para vos";
  return <main className={"experience stage-"+stage}>
    {stage==="game" ? <Orbita onExit={()=>setStage("final")}/> : <>
    <div className="ambient" aria-hidden="true">{dots.map((p,i)=><i key={i} style={{left:p.x+"%",top:p.y+"%",width:p.size,height:p.size,animationDelay:p.delay+"s"}}/>)}</div>
    {stage==="final"&&<header className="top"><Mark/><span className="edition">NAVIDAD 2026</span></header>}
    <AnimatePresence mode="wait">
      {stage==="cover" && <Envelope key="cover" locked={locked} opening={opening} onOpen={openEnvelope} reduceMotion={reduceMotion} greeting={greeting} remaining={remaining} preview={config.preview}/>}
      {stage==="video" && variant && <motion.section key="video" className="full-film" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduceMotion?0:.3}}>
        <video ref={videoRef} src={variant.video} poster={variant.image} muted autoPlay playsInline preload="auto" onEnded={reveal} onError={reveal}/>
        <div className="full-film-shade" aria-hidden="true"/>
        <button className="film-skip" onClick={reveal}>Ver mi deseo <ArrowUpRight width={17} height={17} strokeWidth={1.5}/></button>
      </motion.section>}
      {stage==="final" && collection && <motion.section key="final" className="screen final" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduceMotion?0:.5}}>
        <div className="wish-card"><span className="card-corner tl"/><span className="card-corner tr"/><span className="card-corner bl"/><span className="card-corner br"/>
          <p className="eyebrow">Tu deseo para</p><div className="card-year">2027</div><div className="card-ornament" aria-hidden="true"><i/><Spark width={20} height={20} strokeWidth={1.2}/><i/></div><p className="recipient">{greeting}</p>
          <blockquote>“{phrase}”</blockquote><div className="card-divider"/><p className="thanks">Gracias por ser parte de mi año.</p><p className="signature">David Espinosa <span>·</span> D8 Creative</p>
        </div>
        <div className="actions"><button className="primary" disabled={busy} onClick={()=>exportCard(false)}>Descargar tarjeta <Download width={21} height={21} strokeWidth={1.7} aria-hidden="true"/></button><div className="secondary-actions"><button disabled={busy} onClick={()=>exportCard(true)}><ShareAndroid width={17} height={17} strokeWidth={1.5}/> Compartir imagen</button><button onClick={whatsapp}><Whatsapp width={17} height={17} strokeWidth={1.5}/> WhatsApp</button></div></div>
        <button className="arcade-entry" onClick={()=>setStage("game")}><span className="arcade-entry-icon"><Gamepad width={27} height={27} strokeWidth={1.4}/></span><span><strong>Un último regalo: Órbita D8</strong><small>Una misión espacial para comenzar 2027.</small></span><Play width={20} height={20} strokeWidth={1.6}/></button>
        <p className="status" role="status">{notice}</p>{config.preview&&<button className="text-button" onClick={resetPreview}>Volver a probar la experiencia</button>}
      </motion.section>}
    </AnimatePresence>
    {stage==="final"&&<footer><span>HECHO CON CARIÑO EN JUNÍN, ARGENTINA</span><span>DAVID ESPINOSA · D8 CREATIVE</span></footer>}
    </>}
  </main>;
}
