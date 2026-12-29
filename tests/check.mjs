import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../dist");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("portfolio and both demos have all local HTML assets",()=>{
 for(const file of ["index.html","roam/index.html","reel-studio/index.html"]){
   const source=read(file);
   for(const [,ref] of source.matchAll(/(?:src|href)="([^"]+)"/g)){
      if(ref.startsWith("#")||/^(?:https?|mailto|tel):/.test(ref))continue;
      const resolved=path.resolve(root,path.dirname(file),ref);
      assert.ok(fs.existsSync(resolved),file+": missing "+ref);
   }
 }
 for(const n of ["lake","cafe","coast","sunset"])assert.ok(fs.statSync(path.join(root,"reel-studio/assets",n+".jpg")).size>1000);
});
test("Roam fixture edits, extraction, search, export state and reset are isolated",async()=>{
 const local=new Map();const context=vm.createContext({localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},crypto:{randomUUID}});
 vm.runInContext(read("roam/fixtures.js"),context);
 let call=(p,data)=>vm.runInContext("demoAPI("+JSON.stringify(p)+","+JSON.stringify(data??{})+")",context);
 assert.equal((await call("list")).length,3);
 const suggestions=await call("extract");assert.equal(suggestions.places.length,3);
 const matches=await call("search",{q:"Santa Justa Lift, Lisbon"});assert.equal(matches.length,1);
 await call("save",{name:"Sample place",city:"Lisbon",lat:38.7,lng:-9.1,visited:false});assert.equal((await call("list")).length,4);
 const added=(await call("list")).at(-1);await call("delete",{id:added.id});assert.equal((await call("list")).length,3);
 await call("save",{id:"demo-1",name:"Updated",lat:38.7,lng:-9.1,visited:true});assert.equal((await call("list"))[0].visited,true);
 await call("reset");assert.equal((await call("list"))[0].name,"Miradouro da Graça");
 await assert.rejects(call("save",{name:""}),/place name/);
});
test("Reel planner prioritizes pinned media and creative prompt order",()=>{
 const elements=new Map();const el=id=>{if(!elements.has(id))elements.set(id,{value:id==="length"?"6":"",classList:{toggle(){},remove(){},add(){}},style:{},replaceChildren(){}});return elements.get(id)};
 const context=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[]},console,window:{},location:{},sessionStorage:{},cancelAnimationFrame(){}});
 const source=read("reel-studio/demo.js");vm.runInContext(source.slice(0,source.lastIndexOf("configure();showPool();")),context);
 let seq=vm.runInContext('pins.add("sunset"); sequence()',context);
 assert.equal(seq.duration,6);assert.ok(seq.shots.some(s=>s.id==="sunset"));
 el("length").value="15";el("prompt").value="sunset then cafe then lake";
 seq=vm.runInContext('pins.clear();mode="brief";sequence()',context);
 assert.equal(seq.shots[0].id,"sunset");assert.equal(seq.shots[1].id,"cafe");assert.equal(seq.shots[2].id,"lake");
});
