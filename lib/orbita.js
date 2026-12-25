export const W=360,H=520,DURATION=45;
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function makeGame(random=Math.random){
  return {time:0,score:0,lives:3,wave:1,player:{x:W/2,y:H-48},shots:[],enemies:[],bursts:[],spawn:0,fire:0,invincible:0,finished:false,won:false,random};
}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function damage(g){
  if(g.invincible>0||g.finished)return;
  g.lives--;g.invincible=1.4;
  if(g.lives<=0){g.finished=true;g.won=false;}
}
function burst(g,e){for(let i=0;i<8;i++){const angle=g.random()*Math.PI*2;g.bursts.push({x:e.x,y:e.y,vx:Math.cos(angle)*55,vy:Math.sin(angle)*55,life:.35,color:e.color});}}
export function stepGame(g,dt,target,direction=0){
  if(g.finished)return g;
  dt=clamp(dt,0,.05);
  g.time+=dt;g.wave=Math.min(3,1+Math.floor(g.time/15));
  const p=g.player;
  if(direction)p.x=clamp(p.x+direction*265*dt,19,W-19);
  else if(Number.isFinite(target))p.x=clamp(p.x+(target-p.x)*Math.min(1,dt*22),19,W-19);
  g.invincible=Math.max(0,g.invincible-dt);
  g.fire-=dt;g.spawn-=dt;
  if(g.fire<=0){g.fire=.19;g.shots.push({x:p.x,y:p.y-15});}
  if(g.spawn<=0){
    g.spawn=Math.max(.35,.88-g.wave*.13);
    const x=23+g.random()*(W-46), kind=g.random()<.26&&g.wave>1?1:0;
    g.enemies.push({x,y:-20,base:x,phase:g.random()*Math.PI*2,age:0,speed:53+g.wave*18+g.random()*23,kind,r:kind?16:12,hp:kind?2:1,color:kind?"#b28cff":"#71c5cf"});
  }
  for(const shot of g.shots)shot.y-=430*dt;
  for(const e of g.enemies){
    e.age+=dt;e.y+=e.speed*dt;e.x=clamp(e.base+Math.sin(e.age*2.2+e.phase)*24,15,W-15);
    for(const shot of g.shots)if(!shot.hit&&!e.dead&&distance(shot,e)<e.r+4){shot.hit=true;e.hp--;if(e.hp<=0){e.dead=true;g.score+=e.kind?25:10;burst(g,e);}}
    if(!e.dead&&distance(p,e)<e.r+15){e.dead=true;burst(g,e);damage(g);}
    if(!e.dead&&e.y>H+20){e.dead=true;damage(g);}
  }
  g.shots=g.shots.filter(s=>!s.hit&&s.y>-10);
  g.enemies=g.enemies.filter(e=>!e.dead);
  for(const b of g.bursts){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;}
  g.bursts=g.bursts.filter(b=>b.life>0);
  if(g.time>=DURATION&&!g.finished){g.time=DURATION;g.finished=true;g.won=true;g.score+=g.lives*50;}
  return g;
}
