import test from "node:test";
import assert from "node:assert/strict";
import {makeGame,stepGame,W,H,DURATION} from "../lib/orbita.js";
import {randomWish,validWish} from "../lib/deseos2027.js";
test("selección aleatoria independiente de las cuatro animaciones",()=>{
  for(let i=0;i<4;i++){const seq=[.4,.6,(i+.5)/4];const w=randomWish(()=>seq.shift());assert.equal(w.media,i);assert.ok(validWish(w));}
});
test("nave no sale de los límites",()=>{const g=makeGame(()=>.5);for(let i=0;i<100;i++)stepGame(g,.01,undefined,1);assert.equal(g.player.x,W-19);});
test("impacto suma puntos y elimina enemigo",()=>{const g=makeGame(()=>.5);g.spawn=99;g.fire=99;g.enemies=[{x:180,y:100,base:180,phase:0,age:0,speed:0,r:12,hp:1,kind:0,color:"#fff"}];g.shots=[{x:180,y:104.3}];stepGame(g,.01,null);assert.equal(g.score,10);assert.equal(g.enemies.length,0);});
test("escape enemigo resta escudo, y derrota detiene partida",()=>{const g=makeGame(()=>.5);g.spawn=99;g.fire=99;g.lives=1;g.enemies=[{x:180,y:H+30,base:180,phase:0,age:0,speed:0,r:12,hp:1,kind:0,color:"#fff"}];stepGame(g,.01,null);assert.equal(g.lives,0);assert.equal(g.finished,true);assert.equal(g.won,false);});
test("completar 45 s genera bonus por escudo",()=>{const g=makeGame(()=>.5);g.spawn=99;g.fire=99;g.time=DURATION-.01;stepGame(g,.02,null);assert.equal(g.finished,true);assert.equal(g.won,true);assert.equal(g.score,150);});
