# Kamera-Update – 02.01.2027

- Klick oder Tipp auf einen Flugstreifen: Die Kamera schwenkt weich auf das ausgewählte Flugzeug und bleibt darauf ausgerichtet. Die Blickrichtung wird bildratenunabhängig über den kürzesten Winkel nachgeführt.
- Bei Auswahl eines anderen Fluges wird das neue Ziel angepeilt. Manuelles Umsehen/Fliegen, Abwahl oder Ansichtswechsel beendet die automatische Blickführung.
- Im Verfolger- und Cockpitmodus wird stattdessen das gewählte Flugzeug übernommen. Das Fernglas bleibt eine separate Funktion; beim Wechsel von einem per Fernglas verfolgten Flugzeug zu einem anderen wird die normale Vergrößerung wiederhergestellt.
- Die bisherige Grafikversion einschließlich der mittleren Qualitätsstufe bleibt unverändert. Kein Eingriff in Spielstände, Steuerungsbefehle oder Verkehrssimulation.
- Neuer Node-Test: `node test/kamera.cjs` (Streifenwahl, Schwenk, Zielwechsel, manuelle Eingaben, Fernglas und Kameramodi) bestanden.
- Alle sechs Node-Tests aus Abschnitt 8 erneut bestanden, keine Kollision oder Laufzeitfehler; zusätzlicher Grafiktest bestanden. Ein visueller Browsertest war weiterhin wegen fehlender Chromium-Binärdatei nicht möglich.

# Grafik-Update – 02.01.2027

- Tablet: höhere Renderauflösung (DPR-Grenzen 1,5 / 1,75 / 2,25 / 3 je nach Grafikstufe), auch im Hochformat. Pixelbudget schützt den Grafikspeicher; die Automatik vermeidet starke Unterschreitung der CSS-Auflösung.
- PC: ebenfalls höhere Auflösung in den niedrigen Stufen und auf HiDPI-Bildschirmen.
- Automatik senkt zunächst teure Grafikstufen, danach die Auflösung in kleinen Schritten. Bei dauerhaft flüssiger Darstellung erhöht sie die Qualität wieder langsam.
- Kantenfilter im Sparmodus ohne Multisampling; Radar, Bodenkarte und Bildbeschriftungen auf Tablets unterstützen bis zu 3 Geräte-Pixel pro CSS-Pixel.
- Einstellungen zeigen die gewählte 3D-Renderauflösung an. Keine Änderungen an Spielständen, Regeln oder Verkehrssimulation.

## Prüfungen
- Alle sechs Node-Kommandos aus UEBERGABE.md, Abschnitt 8: keine Kollision (AUS) oder Laufzeitfehler; 44 reguläre und 12 dichte Dienste, kleiner Zeitschritt, 27 Landungen erfolgreich, fortlaufender Verkehr im Stautest.
- Zusätzlich `node test/grafik.cjs`: Grafikstufen, DPR 2/3, Tablet quer/hochkant, Pixelbudget, automatische Absenkung/Erholung und PC-Auflösung.
- Geänderter Fragmentshader mit OpenGL ES 3 (Mesa-Softwaregrafik) kompiliert und verlinkt.
- Echter Browserlauf nicht möglich: Playwright installiert, Chromium-Binärdatei fehlt. Visueller Eindruck, tatsächliche FPS und GPU-Speicherverbrauch auf echter Hardware noch nicht bestätigt.

Empfehlung: auf dem Tablet unter Einstellungen zuerst „Hoch“ ausprobieren. Bei Ruckeln auf „Automatisch“ wechseln. „Sehr hoch“ ist für leistungsstarke Geräte gedacht.
