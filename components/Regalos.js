"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SunLight, Leaf, Wind, ArrowUpRight, ArrowUp, ArrowLeft, Download, ShareAndroid, Whatsapp, Lock, Spark, HandCard } from "iconoir-react";
import { LAUNCH, COLLECTIONS, MEDIA, countdown, cleanName, getCollection, validWish, chooseWish, storageKey } from "@/lib/deseos2027";

const dots = Array.from({length: 32}, (_, i) => ({ x: (i * 73 + 17) % 100, y: (i * 47 + 9) % 100, size: i % 5 === 0 ? 3 : 1.5, delay: (i % 9) * -.73 }));
const pad = n => String(n).padStart(2, "0");
const year = "2027";

function Mark() { return <span className="brand"><span className="brand-monogram">D<span>8</span></span><span className="brand-word">CREATIVE</span></span>; }

const CHOICE_ICONS = { luz: SunLight, raices: Leaf, vuelo: Wind };

function Envelope({ locked, unsealed, onUnseal, onExtract, reduceMotion, greeting }) {
  const speed = reduceMotion ? 0 : .85;
  const letterRef=useRef(null);
  useEffect(()=>{ if(!unsealed) return; const timer=setTimeout(()=>letterRef.current?.focus({preventScroll:true}),reduceMotion?0:900);return ()=>clearTimeout(timer);},[unsealed,reduceMotion]);
  return <div className={"envelope-scene" + (unsealed ? " unsealed" : "") + (locked ? " sealed-until" : "")}>
    <div className="envelope-glow" aria-hidden="true"/>
    <div className="envelope-orbit orbit-outer" aria-hidden="true"/><div className="envelope-orbit orbit-inner" aria-hidden="true"/>
    <motion.div className="envelope" initial={false} animate={{ rotate: unsealed ? 0 : -4, y: unsealed ? 25 : 0 }} transition={{duration:speed,ease:[.22,1,.36,1]}}>
      <div className="envelope-back" aria-hidden="true"/>
      <motion.div className="envelope-paper-stage" initial={false} animate={{y:unsealed?"-58%":"0%",rotate:unsealed?0:3}}
        transition={{delay:unsealed && !reduceMotion ? .28 : 0,duration:speed,ease:[.22,1,.36,1]}}>
      <motion.button type="button" className="envelope-paper" ref={letterRef} tabIndex={unsealed?0:-1} disabled={!unsealed}
        aria-label="Sacar la carta del sobre" drag={unsealed&&!reduceMotion?"y":false} dragConstraints={{top:-110,bottom:0}} dragElastic={.12} dragSnapToOrigin
        onDragEnd={(_,info)=>{if(info.offset.y < -38 || info.velocity.y < -500) onExtract();}}
        onClick={onExtract} whileHover={unsealed&&!reduceMotion?{scale:1.02}:undefined}>
        <span className="paper-mark">D8</span><span className="paper-kicker">UNA CARTA PARA VOS</span>
        <strong>2027</strong><span className="paper-recipient">{greeting}</span>
        <span className="paper-arrow"><ArrowUp width={18} height={18} strokeWidth={1.5}/></span>
      </motion.button></motion.div>
      <div className="envelope-bottom" aria-hidden="true"><i/><b/></div>
      <motion.div className="envelope-flap" aria-hidden="true" initial={false}
        animate={{rotateX:unsealed?-180:0,zIndex:unsealed?1:4}}
        transition={{duration:speed,ease:[.22,1,.36,1],zIndex:{delay:unsealed ? .3 : 0}}}><div className="flap-face"/><div className="flap-under"/></motion.div>
      <AnimatePresence>{!unsealed&&<motion.button key="seal" type="button" className="envelope-hit" disabled={locked} aria-label={locked?"Regalo cerrado hasta Navidad":"Romper el sello y abrir el sobre"} onClick={onUnseal}
        exit={{opacity:0,scale:.95}} transition={{duration:reduceMotion?0:.2}}>
        <span className="wax"><span>D8</span></span>
      </motion.button>}</AnimatePresence>
      <span className="envelope-foil" aria-hidden="true">D8 CREATIVE</span>
    </motion.div>
  </div>;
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
  const [unsealed,setUnsealed] = useState(false);
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const videoRef=useRef(null), selectedRef=useRef(false), finalRef=useRef(false);
  const reduceMotion=useReducedMotion();
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    const name=cleanName(params.get("para") || params.get("nombre"));
    const preview=params.get("preview")==="1";
    const key=storageKey(name,preview) + (preview ? ":v2" : "");
    let previous=null;
    try { previous=JSON.parse(localStorage.getItem(key)); } catch {}
    if (validWish(previous)) setWish(previous);
    setConfig({name,preview,key}); setNow(Date.now());
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[]);
  const locked=!config?.preview && now<LAUNCH;
  const collection=wish ? getCollection(wish.collection) : null;
  const phrase=collection?.wishes[wish.index] || "";
  const variant=wish ? MEDIA[wish.media] : null;
  function unseal(){ if(!locked) setUnsealed(true); }
  function open(){ if(!locked && unsealed) setStage(wish ? "final" : "choose"); }
  function resetPreview(){ try{localStorage.removeItem(config.key)}catch{} setWish(null);setUnsealed(false);selectedRef.current=false;finalRef.current=false;setStage("cover");setNotice(""); }
  async function persist(value) {
    try { localStorage.setItem(config.key,JSON.stringify(value)); } catch {}
    if (config.preview || !process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return;
    try {
      const [{auth,db},{signInAnonymously},{doc,setDoc,serverTimestamp}] = await Promise.all([import("@/lib/firebase"),import("firebase/auth"),import("firebase/firestore")]);
      const user=auth.currentUser || (await signInAnonymously(auth)).user;
      await setDoc(doc(db,"usuarios",user.uid),{deseo2027:{collection:value.collection,index:value.index,media:value.media,fecha:serverTimestamp()}},{merge:true});
    } catch { /* La experiencia no depende de Firebase. */ }
  }
  function choose(id) {
    if(selectedRef.current) return;
    selectedRef.current=true;
    const value=chooseWish(id);
    setWish(value); void persist(value);
    if (reduceMotion) { setStage("final"); finalRef.current=true; }
    else setStage("video");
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
    <div className="ambient" aria-hidden="true">{dots.map((p,i)=><i key={i} style={{left:p.x+"%",top:p.y+"%",width:p.size,height:p.size,animationDelay:p.delay+"s"}}/>)}</div>
    <header className="top"><Mark/><span className="edition">NAVIDAD 2026</span></header>
    {config.preview && <div className="preview-flag">VISTA PREVIA</div>}
    <AnimatePresence mode="wait">
      {stage==="cover" && <motion.section key="cover" className="screen cover" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:reduceMotion?0:.45}}>
        <p className="eyebrow">{greeting}</p>
        <h1>Un deseo<br/><em>para tu 2027.</em></h1>
        <p className="intro">Hay personas que hacen que un año valga la pena.<br className="desktop-break"/> Gracias por ser parte del mío.</p>
        <Envelope locked={locked} unsealed={unsealed} onUnseal={unseal} onExtract={open} reduceMotion={reduceMotion} greeting={greeting}/>
        {locked ? <div className="countdown-panel"><p><Lock width={14} height={14} strokeWidth={1.5}/> Tu regalo se abre en</p><div className="countdown" aria-label="Tiempo restante">{remaining.map((n,i)=><div key={i}><b>{pad(n)}</b><small>{["DÍAS","HORAS","MIN","SEG"][i]}</small></div>)}</div><span>25 de diciembre · 00:00 h · Argentina</span></div>
          : <motion.div className="interaction-hint" key={unsealed?"extraction":"seal"} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}}><span className="hint-icon">{unsealed?<ArrowUp width={20} height={20} strokeWidth={1.4}/>:<HandCard width={24} height={24} strokeWidth={1.4}/>}</span><span>{unsealed?"Deslizá la carta hacia arriba o tocala":"Tocá el sobre para romper el sello"}</span></motion.div>}
      </motion.section>}
      {stage==="choose" && <motion.section key="choose" className="screen choose" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:reduceMotion?0:.35}}>
        <p className="eyebrow">Una elección para vos</p><h1>¿Qué querés llevar<br/><em>al próximo año?</em></h1><p className="intro">Elegí con el corazón. Dentro de cada opción te espera un deseo.</p>
        <div className="choices">{COLLECTIONS.map((c,i)=>{ const ChoiceIcon=CHOICE_ICONS[c.id]; return <motion.button initial={{opacity:0,y:25}} animate={{opacity:1,y:0}} transition={{delay:reduceMotion?0:i*.11,duration:reduceMotion?0:.45}} whileHover={reduceMotion?undefined:{y:-9,scale:1.025}} whileTap={{scale:.97}} className="choice" key={c.id} style={{"--accent":c.color}} onClick={()=>choose(c.id)}>
          <span className="choice-frame" aria-hidden="true"/><span className="choice-icon"><ChoiceIcon width={40} height={40} strokeWidth={1.15}/></span>
          <span className="choice-text"><strong>{c.title}</strong><small>{c.subtitle}</small></span><ArrowUpRight width={18} height={18} strokeWidth={1.4} className="choice-arrow" aria-hidden="true"/></motion.button>})}</div>
        <button className="text-button" onClick={()=>{setUnsealed(false);setStage("cover")}}><ArrowLeft width={16} height={16} strokeWidth={1.5}/> Volver a la carta</button>
      </motion.section>}
      {stage==="video" && variant && <motion.section key="video" className="screen reveal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.35}}>
        <div className="film-frame"><video ref={videoRef} src={variant.video} poster={variant.image} muted autoPlay playsInline preload="metadata" onEnded={reveal} onError={reveal}/><div className="film-overlay"/><div className="film-caption"><Spark width={25} height={25} strokeWidth={1.3}/><p>Lo mejor está por venir.</p></div></div>
        <button className="primary" onClick={reveal}>Descubrir mi deseo <ArrowUpRight width={20} height={20} strokeWidth={1.7} aria-hidden="true"/></button><p className="micro">Podés saltar la animación.</p>
      </motion.section>}
      {stage==="final" && collection && <motion.section key="final" className="screen final" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduceMotion?0:.5}}>
        <div className="wish-card"><span className="card-corner tl"/><span className="card-corner tr"/><span className="card-corner bl"/><span className="card-corner br"/>
          <p className="eyebrow">Tu deseo · {collection.title}</p><div className="card-year">2027</div><div className="card-ornament" aria-hidden="true"><i/><Spark width={20} height={20} strokeWidth={1.2}/><i/></div><p className="recipient">{greeting}</p>
          <blockquote>“{phrase}”</blockquote><div className="card-divider"/><p className="thanks">Gracias por ser parte de mi año.</p><p className="signature">David Espinosa <span>·</span> D8 Creative</p>
        </div>
        <div className="actions"><button className="primary" disabled={busy} onClick={()=>exportCard(false)}>Descargar tarjeta <Download width={21} height={21} strokeWidth={1.7} aria-hidden="true"/></button><div className="secondary-actions"><button disabled={busy} onClick={()=>exportCard(true)}><ShareAndroid width={17} height={17} strokeWidth={1.5}/> Compartir imagen</button><button onClick={whatsapp}><Whatsapp width={17} height={17} strokeWidth={1.5}/> WhatsApp</button></div></div>
        <p className="status" role="status">{notice}</p>{config.preview&&<button className="text-button" onClick={resetPreview}>Volver a probar la experiencia</button>}
      </motion.section>}
    </AnimatePresence>
    <footer><span>HECHO CON CARIÑO EN JUNÍN, ARGENTINA</span><span>DAVID ESPINOSA · D8 CREATIVE</span></footer>
  </main>;
}
