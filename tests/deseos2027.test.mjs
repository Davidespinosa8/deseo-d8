import test from "node:test";
import assert from "node:assert/strict";
import {LAUNCH,countdown,cleanName,chooseWish,validWish,storageKey,COLLECTIONS} from "../lib/deseos2027.js";
test("medianoche argentina y cuenta regresiva",()=>{assert.equal(new Date(LAUNCH).toISOString(),"2026-12-25T03:00:00.000Z");assert.deepEqual(countdown(LAUNCH-90061000),[1,1,1,1]);assert.deepEqual(countdown(LAUNCH),[0,0,0,0]);assert.deepEqual(countdown(LAUNCH+1000),[0,0,0,0]);});
test("todas las colecciones y extremos del generador",()=>{for(const c of COLLECTIONS)for(const v of [0,.999])assert.ok(validWish(chooseWish(c.id,()=>v)));assert.equal(validWish({collection:"luz",index:99,media:0}),false);assert.throws(()=>chooseWish("inexistente"));});
test("nombres y vista previa aislada",()=>{assert.equal(cleanName(" David "),"David");assert.equal(cleanName("a".repeat(100)).length,65);assert.notEqual(storageKey("David",false),storageKey("David",true));assert.equal(storageKey(" David "),storageKey("david"));});
