"""Baut index.html: Portal + alle Spiele + three.js + Schriften in einer Datei. Aufruf: python3 build.py"""
import re,json,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
Q='quellen/'
rd=lambda p:open(p,encoding='utf-8').read()
def one(s,a,b,n=1):
    assert s.count(a)>=1,a[:80]
    return s.replace(a,b) if n==0 else s.replace(a,b,n)
def ff(name,wt,f,st='normal'):
    d=base64.b64encode(open(Q+'vendor/schriften/'+f,'rb').read()).decode()
    return "@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(name,st,wt,d)
F={'sofia':ff('Sofia Sans','100 900','sofia-sans-latin-wght-normal.woff2')+ff('Sofia Sans Condensed','100 900','sofia-sans-condensed-latin-wght-normal.woff2'),
 'over':''.join(ff('Overpass',w,'overpass-latin-%s-normal.woff2'%w) for w in(400,600,800)),
 'barlow':''.join(ff('Barlow',w,'barlow-latin-%s-normal.woff2'%w) for w in(400,500,600))+''.join(ff('Barlow Condensed',w,'barlow-condensed-latin-%s-normal.woff2'%w) for w in(500,600))}
F['ski']=F['barlow']+ff('Barlow Condensed',700,'barlow-condensed-latin-700-normal.woff2')+''.join(ff('Barlow Condensed',w,'barlow-condensed-latin-%s-italic.woff2'%w,'italic') for w in(700,900))
def putz(s,font):
    s=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','<style>@@F:%s@@</style>'%font,s,count=1)
    s=re.sub(r'<link[^>]*fonts\.(googleapis|gstatic)[^>]*>','',s)
    return re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
def bahn(d):
    s=putz(rd(Q+d+'/index.html'),'sofia')
    s=re.sub(r'<script src="https://cdnjs[^"]*three[^"]*"></script>',lambda m:'<script>@@THREE@@</script>',s)
    def js(m):
        t=rd(Q+d+'/'+m[1]);assert '</script' not in t
        if m[1]=='pult.js':
            a="setInterval(()=>{if(!demo)try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},5000);"
            t=one(t,a,"const sichern=()=>{if(!demo)try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};setInterval(sichern,5000);addEventListener('visibilitychange',()=>{if(document.hidden)sichern()});")
        return '<script>'+t+'</script>'
    return re.sub(r'<script src="([a-z]+\.js)"></script>',js,s)
G={'pendel':bahn('pendelbahn'),'gondel':bahn('seilbahn'),'sessel':bahn('sessellift')}
def ordner(d,font): # U-Bahn, Straßenbahn, Skigebiet: index.html, stil.css, js/
    D=Q+d+'/';s=putz(rd(D+'index.html'),font)
    s=re.sub(r'<script src="https://cdnjs[^"]*three[^"]*"></script>',lambda m:'<script>@@THREE@@</script>',s)
    s=one(s,'<link rel="stylesheet" href="stil.css">','<style>'+rd(D+'stil.css')+'</style>')
    def js(m):
        t=rd(D+m[1]);assert '</script' not in t
        return '<script>'+t+'</script>'
    return re.sub(r'<script src="(js/[a-z]+\.js)"></script>',js,s)
G['ubahn']=ordner('ubahn','over');G['tram']=ordner('strassenbahn','over')
G['sbahn']=ordner('sbahn','over')
G['berg']=ordner('pulverberg','barlow')
G['ski']=ordner('skirennen','ski') # eigene, neuere three.js liegt in js/
# Geländedaten (2,8 MB) bleiben eigene Dateien und werden je Strecke nachgeladen
G['ski']=one(G['ski'],"s.src='js/gelaende/'","s.src='quellen/skirennen/js/gelaende/'")
s=putz(rd(Q+'stellwerk/index.html'),'barlow')
s=one(s,'https://claude.ai/artifact/VY2wtpkQwUDWwz3UQWzz8A#','@@URL@@#stell-',0)
s=one(s,'Im neuen Fenster öffnen oder auf dem zweiten Gerät dieses Stellwerk öffnen und dort „Nur anzeigen“ wählen.','Im neuen Fenster öffnen. Das geht nur im selben Browser auf demselben Gerät.')
s=one(s,' Öffne es in einem anderen Fenster oder auf dem anderen Gerät.',' Öffne es in einem anderen Fenster dieses Browsers.')
s=one(s,"const ausHash=()=>{const h=location.hash.slice(1);","const ausHash=()=>{const h=(location.hash||window.LH||'').slice(1);")
s=one(s,"addEventListener('hashchange',","addEventListener('visibilitychange',()=>{if(document.hidden&&!anz)save()});addEventListener('hashchange',")
s=one(s,"try{location.hash=v||'stellwerk'}catch{}","window.LH=''")
G['stell']=s
def dispo(f): # Zugdisposition: zwei Seiten, ein Kern
    D=Q+'zugdispo/';s=putz(rd(D+f+'.html'),'barlow')
    s=one(s,'<link rel="stylesheet" href="stil.css">','<style>'+rd(D+'stil.css')+'</style>');s=one(s,'<!--HILFE-->',rd(D+'hilfe.html'))
    def js(m):
        t=rd(D+m[2]);assert '</script' not in t
        return '<script'+(m[1] or '')+'>'+t+'</script>'
    return re.sub(r'<script( id="simcode")? src="([a-z]+\.js)"></script>',js,s)
G['dispopc']=dispo('pc');G['dispotab']=dispo('tablet')
p=putz(rd(Q+'portal/index.html'),'sofia')
p=re.sub(r"A\+'[A-Za-z0-9]+'|'https://claude\.ai/artifact/[A-Za-z0-9]+'|'https://likeabird120181\.github\.io/spiele/#[a-z]+'","''",p);p=one(p,"const A='https://claude.ai/artifact/',G=","const G=")
p=one(p,"url=k=>G.find(g=>g[0]===k)[3]","url=k=>'#'+k");p=one(p,'href="${g[3]}"','href="#${g[0]}"')
p=one(p,'placeholder="https://claude.ai/artifact/…"','placeholder="https://…"')
a=p.index('/* Eigene Spiele */');b=p.index('</script></body>')
p=p[:a]+r'''/* Eigene Spiele, gespeichert in diesem Browser */
const st=$('st'),f=$('f'),KEY='leitstand-spiele';let L=[],offen=-1;f.hidden=false;const lesen=()=>{try{L=JSON.parse(localStorage.getItem(KEY))||[]}catch{L=[]}},sichern=()=>{try{localStorage.setItem(KEY,JSON.stringify(L));return true}catch{return false}};
const zeichne=()=>{$('mein').replaceChildren(...L.map((v,n)=>{const li=document.createElement('li'),a=document.createElement('a'),i=document.createElement('i'),b=document.createElement('b'),p=document.createElement('span'),x=document.createElement('button');if(/^https?:\/\//.test(v.url)){a.href=v.url;a.target='_blank';a.rel='noopener'}i.textContent=v.name.charAt(0).toUpperCase();b.textContent=v.name;p.textContent=v.text||'Eigenes Spiel';a.append(i,b,p);x.className='l';x.textContent=offen===n?'Wirklich?':'Entfernen';x.setAttribute('aria-label',v.name+' entfernen');x.onclick=()=>{if(offen!==n){offen=n;zeichne();return}offen=-1;lesen();L.splice(n,1);sichern();zeichne()};li.append(a,x);return li}));st.textContent=L.length?'':'Noch nichts eingetragen. Name und Link genügen.'};
f.onsubmit=e=>{e.preventDefault();const name=$('n').value.trim(),url=$('u').value.trim();if(!name)return;if(!/^https?:\/\//.test(url)){st.textContent='Der Link muss mit https:// beginnen.';return}lesen();offen=-1;L.push({name,url,text:$('d').value.trim()});const ok=sichern();zeichne();f.reset();st.textContent=ok?`„${name}“ ist eingetragen.`:'Dieser Browser speichert hier nichts. Öffne die Datei direkt in Chrome.'};lesen();zeichne();
/* Spiele starten */
const teil=i=>JSON.parse($(i).textContent),spiel=$('spiel');let lauf=null;
function zu(){if(!lauf)return;try{const w=lauf.contentWindow;Object.defineProperty(w.document,'hidden',{value:true,configurable:true});w.dispatchEvent(new w.Event('visibilitychange'))}catch{}lauf.remove();lauf=null;spiel.hidden=true;document.body.classList.remove('an');document.title='Leitstand'}
function auf(){const[k,sub]=location.hash.slice(1).split(/-(.*)/),g=G.find(g=>g[0]===k);zu();if(!g)return;const T=teil('teile'),h=teil('g-'+k).replace(/@@F:(\w+)@@/g,(m,x)=>T.F[x]).replaceAll('@@URL@@',location.href.split('#')[0]).replace('@@THREE@@',()=>T.three).replace(/<head>/,()=>'<head><script>window.LH='+JSON.stringify(sub?'#'+sub:'').replace(/</g,'\\u003c')+'<\/script>');
 lauf=document.createElement('iframe');lauf.title=g[1];lauf.allow='fullscreen; autoplay; screen-wake-lock';lauf.srcdoc=h;spiel.append(lauf);$('titel').textContent=g[1];$('zur').href='#'+g[5];spiel.hidden=false;document.body.classList.add('an');document.title=g[1];lauf.onload=()=>lauf?.contentWindow.focus()}
addEventListener('hashchange',auf);addEventListener('pagehide',()=>{});$('voll').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};if(!document.documentElement.requestFullscreen)$('voll').hidden=true;auf();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
'''+p[b:]
p=one(p,'</style></head>','''[hidden]{display:none!important}body.an{overflow:hidden}
#spiel{position:fixed;inset:0;z-index:9;background:#15191b;display:grid;grid-template-rows:38px minmax(0,1fr)}#spiel iframe{border:0;width:100%;height:100%;display:block}
#spiel nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font-size:16px}#spiel nav a,#spiel nav button{height:38px;min-height:0;display:flex;align-items:center;padding:0 16px;background:none;color:#fff;font-weight:700;justify-self:start}#spiel nav button{justify-self:end}
</style></head>''')
p=one(p,'<script>\n{','''<div id="spiel" hidden><nav><a id="zur" href="#">Zurück zum Leitstand</a><span id="titel"></span><button id="voll">Vollbild</button></nav></div>
@@DATEN@@
<script>\n{''')
p=one(p,'<meta name="viewport"','<meta name="robots" content="noindex"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png"><meta name="theme-color" content="#d3201f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="viewport"')
p=p.replace('@@F:sofia@@',F['sofia'])
js=lambda o:json.dumps(o,ensure_ascii=False).replace('<','\\u003c')
dat='<script type="application/json" id="teile">'+js({'F':F,'three':rd(Q+'vendor/three.min.js')})+'</script>\n'+'\n'.join(f'<script type="application/json" id="g-{k}">{js(v)}</script>' for k,v in G.items())
p=p.replace('@@DATEN@@',dat)
open('index.html','w',encoding='utf-8').write(p)
print(len(p.encode())//1024,'KB; Verweise auf Claude:',len(re.findall(r'claude\.ai',p)),'; fremde Adressen:',set(re.findall(r'https?://[\w.-]+',p)))
