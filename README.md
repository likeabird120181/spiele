# Leitstand

Portal mit acht Simulatorspielen: Pendelbahn, Gondelbahn, Sesselbahn, Skigebiet, Stellwerk, U-Bahn, Straßenbahn und Zugdisposition (München Ost–Rosenheim, je eine Fassung für PC und Tablet).
Alles steckt in `index.html` und läuft nach dem ersten Öffnen auch offline. Spielstände bleiben im jeweiligen Browser.

- `quellen/` enthält die einzelnen Spiele, das Portal, three.js (MIT) und die Schriften (OFL).
- `python3 build.py` baut daraus `index.html`.

`geschichten/` ist ein eigenes Werkzeug (Kurzgeschichten-Ersteller), erreichbar unter `…/spiele/geschichten/`. Ein offenes Sprachmodell rechnet dort im Browser über WebGPU (web-llm, Apache-2.0). `build.py` fasst den Ordner nicht an.
