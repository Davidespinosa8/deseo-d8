"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Play, Pause, Restart, NavArrowLeft, NavArrowRight, Trophy, Shield } from "iconoir-react";
import { W,H,DURATION,makeGame,stepGame } from "@/lib/orbita";
const stars=Array.from({length:67},(_,i)=>({x:(i*97+13)%W,y:(i*73+7)%H,r:i%9===0?1.4:.65,s:8+(i%5)*6}));
const key="d8-orbita-record-v1";
const initial={score:0,lives:3,wave:1,time:DURATION,won:false};
const summary=g=>({score:g.score,lives:g.lives,wave:g.wave,time:Math.max(0,Math.ceil(DURATION-g.time)),won:g.won});
function ship(c,p,blink){
  if(blink)return;
  const {x,y}=p;c.save();c.translate(x,y);
  c.shadowBlur=17;c.shadowColor="#deb76d";c.fillStyle="#ead09a";c.strokeStyle="#f6dda4";c.lineWidth=1;
  c.beginPath();c.moveTo(0,-22);c.lineTo(17,17);c.lineTo(6,13);c.lineTo(0,19);c.lineTo(-6,13);c.lineTo(-17,17);c.closePath();c.fill();c.stroke();
  c.shadowBlur=0;c.fillStyle="#29241c";c.beginPath();c.moveTo(0,-12);c.lineTo(5,8);c.lineTo(-5,8);c.closePath();c.fill();c.fillStyle="#171518";c.font="bold 9px Arial";c.textAlign="center";c.fillText("D8",0,13);
  c.fillStyle="#f9c86d";c.fillRect(-3,20,6,7);c.restore();
}
function enemy(c,e){
  c.save();c.translate(e.x,e.y);c.strokeStyle=e.color;c.fillStyle=e.kind?"#32233d":"#152f36";c.lineWidth=1.6;c.shadowColor=e.color;c.shadowBlur=10;
  if(e.kind){c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;const x=Math.cos(a)*16,y=Math.sin(a)*15;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();c.stroke();c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.stroke();}
  else{c.beginPath();c.moveTo(0,12);c.lineTo(-15,-7);c.lineTo(-8,-10);c.lineTo(0,-5);c.lineTo(8,-10);c.lineTo(15,-7);c.closePath();c.fill();c.stroke();c.fillStyle=e.color;c.fillRect(-3,-2,6,4);}
  c.restore();
}
function draw(canvas,g){
  const c=canvas.getContext("2d");if(!c)return;
  const ratio=canvas.width/W;c.setTransform(ratio,0,0,ratio,0,0);
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#11162a");bg.addColorStop(.5,"#090c18");bg.addColorStop(1,"#10101a");c.fillStyle=bg;c.fillRect(0,0,W,H);
  const glow=c.createRadialGradient(W*.73,H*.15,2,W*.73,H*.15,160);glow.addColorStop(0,"#5a377b44");glow.addColorStop(1,"#5a377b00");c.fillStyle=glow;c.fillRect(0,0,W,H);
  for(const star of stars){c.fillStyle=star.r>1?"#d2b67f":"#a2afce70";c.beginPath();c.arc(star.x,(star.y+g.time*star.s)%H,star.r,0,Math.PI*2);c.fill();}
  c.strokeStyle="#cfb4772b";c.setLineDash([3,7]);c.beginPath();c.moveTo(0,H-74);c.lineTo(W,H-74);c.stroke();c.setLineDash([]);
  for(const s of g.shots){c.fillStyle="#eccc87";c.shadowColor="#eccc87";c.shadowBlur=8;c.fillRect(s.x-1.5,s.y-8,3,11);}c.shadowBlur=0;
  for(const e of g.enemies)enemy(c,e);
  for(const b of g.bursts){c.globalAlpha=Math.max(0,b.life/.35);c.fillStyle=b.color;c.fillRect(b.x,b.y,2,2);}c.globalAlpha=1;
  ship(c,g.player,g.invincible>0&&Math.floor(g.invincible*10)%2===0);
}
export default function Orbita({onExit}){
  const canvasRef=useRef(null),game=useRef(null),frame=useRef(0),target=useRef(null),held=useRef({left:false,right:false}),last=useRef(0),lastHud=useRef(0),mode=useRef("ready");
  const [phase,setPhase]=useState("ready"),[hud,setHud]=useState(initial),[record,setRecord]=useState(()=>{try{return Number(localStorage.getItem(key))||0;}catch{return 0;}});
  function change(value){mode.current=value;setPhase(value);}
  function start(){game.current=makeGame();target.current=null;held.current={left:false,right:false};last.current=0;lastHud.current=0;setHud(initial);change("playing");}
  function toggle(){if(mode.current==="playing"){held.current={left:false,right:false};change("paused");}else if(mode.current==="paused"){last.current=0;change("playing");}}
  useEffect(()=>{
    game.current=makeGame();
    const canvas=canvasRef.current;
    const resize=()=>{const ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);draw(canvas,game.current);};
    resize();window.addEventListener("resize",resize);
    const onKey=(e,pressed)=>{
      if(["ArrowLeft","ArrowRight","a","d","A","D"].includes(e.key)){
        if(mode.current!=="playing")return;
        e.preventDefault();target.current=null;held.current[e.key==="ArrowLeft"||e.key.toLowerCase()==="a"?"left":"right"]=pressed;
      }
    };
    const down=e=>onKey(e,true),up=e=>onKey(e,false);
    const pause=()=>{held.current={left:false,right:false};if(mode.current==="playing"){mode.current="paused";setPhase("paused");}};
    const visibility=()=>{if(document.hidden)pause();};
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",pause);document.addEventListener("visibilitychange",visibility);
    function loop(t){
      const g=game.current;
      if(mode.current==="playing"){
        const dt=last.current?Math.min(.05,(t-last.current)/1000):0;last.current=t;
        const dir=Number(held.current.right)-Number(held.current.left);
        stepGame(g,dt,target.current,dir);draw(canvas,g);
        if(t-lastHud.current>85||g.finished){setHud(summary(g));lastHud.current=t;}
        if(g.finished){mode.current="ended";setPhase("ended");setRecord(prev=>{const next=Math.max(prev,g.score);try{localStorage.setItem(key,String(next));}catch{}return next;});}
      }else last.current=0;
      frame.current=requestAnimationFrame(loop);
    }
    frame.current=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(frame.current);window.removeEventListener("resize",resize);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",pause);document.removeEventListener("visibilitychange",visibility);};
  },[]);
  function pointer(e){if(mode.current!=="playing")return;const r=e.currentTarget.getBoundingClientRect();target.current=(e.clientX-r.left)/r.width*W;held.current={left:false,right:false};}
  function steering(dir,value){target.current=null;held.current[dir]=value;}
  return <section className="orbita">
    <div className="orbita-top"><button type="button" className="orbita-back" onClick={onExit}><ArrowLeft width={19} height={19}/> Volver al deseo</button><span className="orbita-brand">D8 <span>ARCADE</span></span></div>
    <div className="orbita-heading"><h1>ÓRBITA<span> D8</span></h1><p>Una misión para empezar 2027.</p></div>
    <div className="orbita-hud"><div><small>PUNTOS</small><b>{String(hud.score).padStart(4,"0")}</b></div><div><small>TIEMPO</small><b>{hud.time}s</b></div><div><small>ESCUDOS</small><span className="orbita-lives">{Array.from({length:3},(_,i)=><Shield key={i} width={18} height={18} strokeWidth={1.5} opacity={i<hud.lives?1:.19}/>)}</span></div><button aria-label={phase==="paused"?"Reanudar":"Pausar"} onClick={toggle} disabled={phase!=="playing"&&phase!=="paused"}>{phase==="paused"?<Play/>:<Pause/>}</button></div>
    <div className="orbita-board">
      <canvas aria-label="Campo de juego espacial. La nave dispara automáticamente." ref={canvasRef} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pointer(e)}} onPointerMove={e=>{if(e.buttons||e.pointerType==="touch")pointer(e)}}/>
      {phase!=="playing"&&<div className="orbita-overlay">
        {phase==="ready"?<><span className="orbita-over-icon"><Play width={30} height={30}/></span><h2>Tu nave te espera</h2><p>Mové la nave, esquivá los enemigos y sobreviví 45 segundos. Los disparos son automáticos.</p><button className="orbita-play" onClick={start}>Iniciar misión <Play width={18} height={18}/></button>{record>0&&<span className="orbita-record">Récord: {record}</span>}</>:phase==="paused"?<><h2>Misión en pausa</h2><button className="orbita-play" onClick={toggle}>Continuar <Play width={18} height={18}/></button><button className="orbita-sub" onClick={start}>Reiniciar <Restart width={18} height={18}/></button></>:<><span className="orbita-over-icon"><Trophy width={31} height={31}/></span><h2>{hud.won?"¡Misión cumplida!":"Fin de la misión"}</h2><strong className="orbita-score">{hud.score}</strong><p>Récord personal: {record}</p><button className="orbita-play" onClick={start}>Jugar otra vez <Restart width={18} height={18}/></button><button className="orbita-sub" onClick={onExit}>Volver a mi deseo</button></>}
      </div>}
    </div>
    <div className="orbita-controls"><button aria-label="Mover a la izquierda" disabled={phase!=="playing"} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);steering("left",true)}} onPointerUp={()=>steering("left",false)} onPointerCancel={()=>steering("left",false)} onLostPointerCapture={()=>steering("left",false)}><NavArrowLeft/></button><span>Deslizá para mover la nave<br/><small>En PC, flechas ← →</small></span><button aria-label="Mover a la derecha" disabled={phase!=="playing"} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);steering("right",true)}} onPointerUp={()=>steering("right",false)} onPointerCancel={()=>steering("right",false)} onLostPointerCapture={()=>steering("right",false)}><NavArrowRight/></button></div>
  </section>;
}
