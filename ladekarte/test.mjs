// Run from the repository root: node --test ladekarte/test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const prices=JSON.parse(readFileSync(new URL('./preise.json',import.meta.url),'utf8'));
const src=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(src);
new vm.Script(readFileSync(new URL('./sw.js',import.meta.url),'utf8'));
JSON.parse(readFileSync(new URL('./manifest.webmanifest',import.meta.url),'utf8'));
function env(fetch=()=>{throw Error('Unexpected fetch')},opts={}){
 const elements=new Map(),eventHandlers={},markers=[];
 const element=id=>{if(!elements.has(id))elements.set(id,{checked:id==='mine',textContent:'',hidden:false,value:'',open:false});return elements.get(id)};
 const map={setView(){return this},on(n,f){eventHandlers[n]=f;return this},locate(){},stopLocate(){},getCenter(){return{lat:48.137,lng:11.575,distanceTo(){return 2500}}},getZoom(){return 14},getBounds(){return{getSouth:()=>48.1,getNorth:()=>48.17,getWest:()=>11.54,getEast:()=>11.62,getNorthEast:()=>({lat:48.17,lng:11.62}),contains:()=>true}},distance:()=>0};
 const layer={addTo(){return this},clearLayers(){markers.length=0}};
 const L={map:()=>map,tileLayer:()=>({addTo(){}}),layerGroup:()=>layer,divIcon:x=>x,marker:(point,opts)=>({bindPopup(text){this.text=text;return this},addTo(){markers.push({point,opts,text:this.text});return this}}),circleMarker:()=>({addTo(){return this},remove(){}})};
 const ctx=vm.createContext({L,document:{getElementById:element},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},AbortController,AbortSignal,fetch,clearTimeout,setTimeout:()=>0,setInterval:()=>0,console});
 // Define all application code except startup requests/interval (test drives these).
 vm.runInContext(src.slice(0,src.lastIndexOf('startGPS();')),ctx);
 vm.runInContext('PRICES='+JSON.stringify(prices),ctx);
 return {ctx,run:code=>vm.runInContext(code,ctx),element,eventHandlers,markers};
}
test('Munich not Austria, Austrian cities included; Salzburg included in query region',()=>{
 const {run}=env();
 assert.equal(run('atNearby(48.137,11.575)'),false);
 assert.equal(run('atNearby(47.888,14.258)'),true);
 assert.equal(run('atNearby(48.208,16.373)'),true);
 assert.equal(run('atNearby(47.8095,13.0550)'),true);
});
test('price ranges rank by upper bound; unknown prices not treated as fixed',()=>{
 const {run}=env();
 assert.equal(run('priceMax("0,54–0,89")'),0.89);
 assert.equal(run('priceMax("ab 0,66")'),Infinity);
 assert.equal(run('priceMax("in App prüfen")'),Infinity);
 const html=run('priceHtml(PROV.find(x=>x.name==="EWE Go"),"DE")');
 assert.ok(html.includes('<b>EWE Go 0,52 €/kWh</b>'));
 assert.ok(html.indexOf('ADAC e-Charge')<html.indexOf('EnBW S'));
 assert.ok(run('priceHtml(PROV.find(x=>x.name==="Tesla"),"DE")').includes('Tesla-App'));
 assert.ok(run('priceHtml(null,"CH")').includes('keine Tarife'));
});
test('unknown or mixed status is not falsely marked unavailable',()=>{
 const e=env(); e.run('items=[{country:"DE",op:"EnBW",addr:"Test",lat:48.1,lon:11.5,ev:[{s:"CHARGING",kw:150},{s:"UNKNOWN",kw:150}]}];draw()');
 assert.match(e.markers[0].opts.icon.html,/pin w/);
 assert.match(e.markers[0].text,/1 ohne Live-Status/);
 e.run('items[0].ev[0].s="AVAILABLE";draw()');
 assert.match(e.markers[0].opts.icon.html,/pin g/);
});
test('German API parsing and status/power',async()=>{
 const payload={items:[{id:'one',country:'DEU',coordinates:{lat:48.1,lon:11.5},operator:{name:'EnBW'},evses:[{status:'AVAILABLE',connectors:[{max_electric_power:150000}]}]}],total_count:1};
 const e=env(async()=>({ok:true,json:async()=>payload}));
 const res=await e.run('loadDE({lat:48.1,lng:11.5},5000,new AbortController().signal)');
 assert.equal(res[0].country,'DE');assert.equal(res[0].ev[0].kw,150);assert.equal(res[0].ev[0].s,'AVAILABLE');
});
test('E-Control mock response: status and power; invalid schema fails',async()=>{
 const payload={stations:[{id:'one',operatorName:'EVN',location:{latitude:48.2,longitude:16.3},chargingPoints:[{status:'FREE',capacityInKw:120}]}]};
 let e=env(async()=>({ok:true,json:async()=>payload}));
 let res=await e.run('loadAT("test",[[48.2,16.3]],new AbortController().signal)');
 assert.equal(res.items[0].country,'AT');assert.equal(res.items[0].ev[0].kw,120);assert.equal(res.items[0].ev[0].s,'AVAILABLE');
 e=env(async()=>({ok:true,json:async()=>({unexpected:1})}));
 await assert.rejects(e.run('loadAT("test",[[48.2,16.3]],new AbortController().signal)'),/Antwortformat/);
});
test('GPS failure leaves station result message untouched',()=>{
 const e=env();e.element('msg').textContent='21 Standorte';e.eventHandlers.locationerror({code:1});
 assert.equal(e.element('msg').textContent,'21 Standorte');assert.match(e.element('gpsmsg').textContent,/blockiert/);
});

test('Electra own no-subscription account tariff is ranked first and marked in both countries',()=>{
 const {run}=env();
 for(const c of ['AT','DE']){
  const html=run('priceHtml(PROV.find(x=>x.re.test("Electra · Electra Charging AUT GmbH")), '+JSON.stringify(c)+')');
  assert.match(html,/<b>Electra App 0,54 €\/kWh<\/b> <small[^>]*>· Dein Anbietertarif/);
  assert.ok(html.indexOf('Electra App')<html.indexOf('EWE Go'));
  assert.ok(!html.includes('Electra App ab'));
 }
});
