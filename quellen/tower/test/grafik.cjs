// Prüft die Auflösungswahl und Grafikautomatik ohne Browser/GPU.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const spiel=fs.readFileSync(__dirname+'/../js/spiel.js','utf8'),grafik=fs.readFileSync(__dirname+'/../js/grafik.js','utf8');
const c=vm.createContext({innerWidth:1024,innerHeight:690,devicePixelRatio:2,TIPP:true,WEICH:false,SPIEL:{demo:false},opt:{grafik:1},skal:1,bzM:[],NB:{},document:{hidden:false},zeit:0});
vm.runInContext(`const R3={capabilities:{maxTextureSize:8192},setSize(w,h){this.w=w;this.h=h}},kam={setViewOffset(...a){this.a=a},clearViewOffset(){this.a=null}},performance={now:()=>zeit};`+grafik.match(/const STUFE=\[.*?\];let gs=2;/)[0]+spiel.slice(spiel.indexOf('function bildDichte'),spiel.indexOf('function rahmen')),c);
const E=s=>vm.runInContext(s,c),size=()=>E('[GR.w,GR.h]').join('x');
E('stufe()');assert.equal(size(),'1792x1208');
E('opt.grafik=2;stufe()');assert.equal(size(),'2048x1380');
E('devicePixelRatio=3;opt.grafik=3;stufe()');assert.ok(E('GR.w*GR.h')<=5.01e6);
E('innerWidth=800;innerHeight=1180;opt.grafik=1;stufe()');assert.equal(size(),'1400x2065');assert.equal(E('kam.a[3]'),413);
E('opt.grafik=-1;stufe();for(let i=0;i<2000;i++)takt(45)');assert.equal(E('gs'),0);assert.equal(size(),'800x1180');
E('zeit=20000;for(let i=0;i<400;i++)takt(16)');assert.ok(E('GR.w')>800);
E('opt.grafik=2;stufe();for(let i=0;i<2000;i++)takt(45)');assert.equal(E('gs'),2);
E('TIPP=false;innerWidth=1920;innerHeight=1080;devicePixelRatio=1;opt.grafik=2;stufe()');assert.equal(size(),'1920x1080');assert.equal(E('kam.a'),null);
console.log('Grafik: Tablet quer/hochkant, DPR 2/3, Pixelbudget, Automatik und PC-Auflösung OK');
