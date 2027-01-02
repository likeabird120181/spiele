// Prüft Flugstreifen und Kameraschwenk ohne WebGL.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(__dirname+'/../js/spiel.js','utf8'),kern=fs.readFileSync(__dirname+'/../js/kern.js','utf8'),anzeige=fs.readFileSync(__dirname+'/../js/anzeige.js','utf8');
const c=vm.createContext({console,TURM:{x:0,z:0,h:100},W:{fl:[]},UI:{wahl:null},TIPP:false,kam:{position:{set(){}},rotation:{set(){}},lookAt(){}},V3:()=>({}),hoehe:()=>0,ton:()=>{},kv:(x,z)=>Math.atan2(x,-z),dv:k=>({x:Math.sin(k),z:-Math.cos(k)})});
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
vm.runInContext(kern+'\n'+cut('const SPIEL=','/* ── Turmkanzel')+cut('const KLOTZ=','/* ── Bildschleife')+cut('function klick(e)','const ansichtWeiter=')+cut('function umsehen','function karteZoom')+anzeige.slice(anzeige.indexOf('function waehle('),anzeige.indexOf('function naechsterRuf'))+`
const p={nr:1,x:1000,y:500,z:0,T:{L:40}},q={nr:2,x:-1000,y:0,z:500,T:{L:42}};
W.fl=[p,q];SPIEL.demo=false;
const tipp=(nr,detail=1)=>klick({target:{closest:()=>({dataset:{w:String(nr)}})},detail});
const schritt=(n,dt=.016)=>{for(let i=0;i<n;i++)kameras(dt)};
`,c);
const E=s=>vm.runInContext(s,c);
E('tipp(1)');assert.ok(E('UI.wahl===p&&SICHT.blick===p&&SICHT.folgt===null&&SICHT.yaw===0&&SICHT.zfov===60'));
E('schritt(1)');assert.ok(E('SICHT.yaw>0&&SICHT.yaw<.3'));
E('schritt(160)');assert.ok(E('Math.abs(wdiff(SICHT.yaw,PI/2))<.001&&Math.abs(SICHT.pit-Math.atan2(p.y+3-AUGE,1000))<.001'));
E('p.x=300;p.z=-500;schritt(160)');assert.ok(E('Math.abs(wdiff(SICHT.yaw,kv(p.x,p.z)))<.001'));
E('tipp(2);schritt(160)');assert.ok(E('SICHT.blick===q&&Math.abs(wdiff(SICHT.yaw,kv(q.x,q.z)))<.001'));
E('umsehen(40,0)');assert.equal(E('SICHT.blick'),null);
E('tipp(1);TASTE.add("a");schritt(1);TASTE.clear()');assert.equal(E('SICHT.blick'),null);
E('tipp(1);fernglas()');assert.ok(E('SICHT.blick===null&&SICHT.folgt===p&&SICHT.zfov<60'));
E('tipp(2)');assert.ok(E('SICHT.folgt===null&&SICHT.blick===q&&SICHT.zfov===60'));
E('waehle(null);schritt(1)');assert.equal(E('SICHT.blick'),null);
E('tipp(2);W.fl=[p];schritt(1)');assert.equal(E('SICHT.blick'),null);
E('W.fl=[p,q];sicht("frei");tipp(1);schritt(160)');assert.ok(E('SICHT.art==="frei"&&SICHT.blick===p&&Math.abs(wdiff(SICHT.yaw,kv(p.x-SICHT.fx,p.z-SICHT.fz)))<.001'));
E('TASTE.add("q");schritt(1);TASTE.clear()');assert.equal(E('SICHT.blick'),null);
E('tipp(1,2)');assert.ok(E('SICHT.art==="folgen"&&SICHT.p===p&&SICHT.blick===null'));
E('tipp(2)');assert.ok(E('SICHT.art==="folgen"&&SICHT.p===q'));
E('sicht("pilot");tipp(1)');assert.ok(E('SICHT.art==="pilot"&&SICHT.p===p'));
console.log('Kamera: Streifen, weicher Schwenk, Zielwechsel, manuelle Eingabe, Fernglas, freie Kamera und Verfolger/Cockpit OK');
