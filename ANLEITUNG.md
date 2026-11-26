# claudiamastoras.de – Anleitung

Die neue Website besteht aus **Eleventy** (baut die Seiten), **GitHub** (speichert die Dateien), **Cloudflare Pages** (Hosting, kostenlos) und **Pages CMS** (Editor für Claudia, kostenlos).
Laufende Kosten: 0 €. Einmalig: TidyCal (29 $).

---

## 1. Was ist wo?

| Ordner / Datei | Inhalt | Wer bearbeitet? |
|---|---|---|
| `src/seiten/` | Jede Datei = eine Seite. Inhalte stehen als Abschnitte im Kopf der Datei. | Claudia (über Pages CMS) |
| `src/_data/site.yml` | Einstellungen: Telefon, Adresse, **Buchungslink**, Menü, Fußzeile | Claudia (über Pages CMS → „Einstellungen“) |
| `src/bilder/` | Fotos | Claudia (Upload im Editor) |
| `src/_includes/sektionen/` | Die 24 Bausteine (Kopfbereich, Preise, FAQ …) | Elias (VS Code) |
| `src/css/style.css` | Design, Farben ganz oben | Elias |
| `.pages.yml` | Legt fest, was Claudia im Editor sieht | Elias |
| `src/_redirects` | Weiterleitungen alter WordPress-Adressen | Elias |

Die Adressen der wichtigsten Seiten sind gleich geblieben (z. B. `/stress-management/`, `/abnehmen-mit-hypnose/`), damit Google-Rankings erhalten bleiben.

---

## 2. Einmalige Einrichtung (Elias)

### a) Auf dem eigenen Rechner testen
```bash
npm install
npm start
```
→ http://localhost:8080 öffnen. Änderungen in VS Code erscheinen sofort.

### b) GitHub
1. Auf github.com ein **privates** Repository anlegen, z. B. `claudiamastoras-website`.
2. Den Projektordner hochladen (VS Code: „Publish to GitHub“ oder GitHub Desktop).
   Die Ordner `node_modules` und `_site` werden dank `.gitignore` nicht hochgeladen.

### c) Cloudflare Pages
1. Kostenloses Konto auf cloudflare.com → **Workers & Pages** → **Create** → Reiter **Pages** → **Connect to Git**.
2. Das Repository auswählen. Einstellungen:
   - Build command: `npm run build`
   - Build output directory: `_site`
3. Nach ca. 1 Minute ist die Seite unter `…pages.dev` erreichbar. **Hier erst alles prüfen.**
4. Ab jetzt wird die Seite bei jeder Änderung auf GitHub automatisch neu gebaut.

### d) Domain umstellen (erst wenn alles fertig ist!)
1. In Cloudflare: **Add a domain** → `claudiamastoras.de`. Cloudflare liest die bestehenden DNS-Einträge ein.
2. ⚠️ **E-Mail prüfen:** Läuft Claudias E-Mail über Strato, müssen die MX-Einträge in Cloudflare exakt übernommen sein. Sonst kommen keine Mails mehr an.
3. Bei Strato die Nameserver auf die beiden von Cloudflare angezeigten Nameserver ändern.
4. In Cloudflare Pages unter **Custom domains** `claudiamastoras.de` und `www.claudiamastoras.de` hinzufügen.
5. Die Domain bleibt bei Strato registriert. Das WordPress-Hosting kann danach gekündigt werden.

### e) Pages CMS für Claudia
1. Claudia legt ein kostenloses GitHub-Konto an.
2. Elias lädt sie im Repository ein: **Settings → Collaborators → Add people**.
3. Claudia meldet sich auf **app.pagescms.org** mit GitHub an und wählt das Repository.

---

## 3. TidyCal statt vcita
1. TidyCal **Individual Lifetime** (einmalig 29 $, über AppSumo) kaufen.
2. Terminarten anlegen, z. B. Kostenloses Erstgespräch, Hypnosesitzung (320 €), 3er-Paket (860 €), Energyclearing (150 €), Geburtsvorbereitung, Rückführung. Zahlung über Stripe oder PayPal möglich.
3. Den Link der TidyCal-Buchungsseite in Pages CMS unter **Einstellungen → Buchungslink** eintragen. Damit führen **alle** „Termin buchen“-Buttons dorthin.
4. Auch in `src/_redirects` die Zeile `/termin-vereinbaren/` auf den richtigen Link ändern.
5. TidyCal in die Datenschutzerklärung aufnehmen.
6. vcita erst kündigen, wenn die neue Seite online ist und eine Testbuchung geklappt hat.

---

## 4. So arbeitet Claudia im Editor

**Text ändern:** Seiten → Seite öffnen → Abschnitt aufklappen → ändern → **Save**. Nach ca. 1 Minute ist es online.

**Überschriften:** `*Wort*` macht ein Wort kursiv und farbig. Eine neue Zeile im Feld = Zeilenumbruch.

**Buttons:** Link leer lassen oder `buchen` eintragen → führt zur Terminbuchung. `#preise` springt zum Abschnitt mit der Sprungmarke „preise“.

**Neue Angebotsseite:**
1. Seiten → **Add an entry**
2. Seitenname und Adresse eintragen (z. B. `hypnose-raucherentwoehnung`)
3. Abschnitte hinzufügen, typischer Aufbau: *Kopfbereich Angebotsseite → Text + Karten → Methode → Preise → Häufige Fragen → Abschluss „Bereit?“*
4. Zum Ausprobieren **„Entwurf“** anhaken. Dann ist die Seite noch nicht online.
5. Danach unter **Einstellungen → Hauptmenü** bzw. **Fußzeile** einen Link auf `/hypnose-raucherentwoehnung/` setzen.

**Bilder:** In jedem Bildfeld kann direkt hochgeladen werden. Vorher möglichst verkleinern (max. ca. 1600 px breit, .webp oder .jpg).

**Reihenfolge:** Abschnitte lassen sich per Ziehen verschieben, löschen oder duplizieren.

---

## 5. Vor dem Livegang erledigen

- [ ] **Buchungslink** von TidyCal eintragen (Platzhalter `tidycal.com/claudiamastoras` ersetzen)
- [ ] **Echte Google-Bewertungen** statt der Platzhalter einsetzen (Startseite: Bewertungs-Streifen; Stress-Seite: Kundenstimmen). Keine ausgedachten Bewertungen verwenden!
- [ ] Zahlen prüfen: „10+ Jahre“, „500+ Klienten“, „5.0 Google“. Nur stehen lassen, was nachweisbar stimmt.
- [ ] **Impressum** vervollständigen (E-Mail, Steuer-Angaben, Berufsbezeichnung)
- [ ] **Datenschutzerklärung** einsetzen (Cloudflare, Google Fonts, TidyCal, YouTube-Links)
- [ ] Fotos ergänzen: Geburtsvorbereitung, Energyclearing, Rückführung, Radio Regenbogen
- [ ] Rückführung: Preis und Dauer ergänzen (z. B. als Abschnitt „Preise“)
- [ ] Energyclearing: Preis für Sitzungen vor Ort in der Praxis prüfen bzw. ergänzen
- [ ] Texte zu Energyclearing und Rückführung von Claudia gegenlesen lassen (neu formuliert nach der alten Seite)
- [ ] Noch nicht übernommene Seiten der alten Website klären: Emotionscode, Gratis Hypnosen, Blog, Essential Clearing, High-5-Coaching, LOVEwellness, GleichgewichtHEBEN (leitet derzeit auf „Abnehmen“ weiter)
- [ ] Gesundheitsaussagen von jemandem prüfen lassen, der sich mit dem Heilmittelwerbegesetz auskennt
- [ ] Nach dem Umzug: In der Google Search Console die Sitemap `https://claudiamastoras.de/sitemap.xml` einreichen

---

## 6. Für Elias: neuen Baustein anlegen
1. Neue Datei `src/_includes/sektionen/<name>.njk` anlegen (an einer bestehenden orientieren; Abschnittsdaten stehen in `s`).
2. CSS in `src/css/style.css` ergänzen.
3. In `.pages.yml` unter `sektionen → blocks` einen Eintrag mit demselben `name` und den Feldern ergänzen.
