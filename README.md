# clipr

Një prototip web që lejon ngarkimin e një videoje të gjatë dhe krijimin e klipeve të shkurtra prej saj, direkt në shfletues.

**Lënda:** Programimi në Ueb nga ana e Klientit  
**Profesoresha:** Prof. Ass. Dr. Dhuratë Hyseni  
**Asistentja:** Ass. MSc. Ariana Kadriu  
**Semestri:** Vjeshtë 2026

**Studentët:**

| Emri dhe mbiemri | ID | Roli |
| --- | --- | --- |
| Ylli Krasniqi | 250756100107 | Lead i projektit |
| Elvisi Berisha | 250756100102 | Anëtar |

---

## 1. Përshkrimi i projektit

Shndërrimi i një videoje të gjatë në klipe të shkurtra kërkon kohë. clipr tregon si mund ta lehtësojë këtë një aplikacion i thjeshtë web: ngarkoni videon, zgjidhni stilin, formatin dhe gjatësinë, i shikoni klipet dhe i shkarkoni. U dedikohet studentëve dhe krijuesve të përmbajtjes që duan të ndajnë pjesë nga ligjëratat, intervistat apo podcast-et.

Ky është prototip. Nuk ka inteligjencë artificiale e as server: klipet ndahen në intervale të barabarta, ndërsa kyçja dhe postimi janë të simuluara.


## 2. Funksionalitetet kryesore

* **Ngarkimi i videos** me drag and drop ose duke zgjedhur fajllin.
* **Cilësimet e klipit:** stili, formati (9:16, 16:9, 1:1), gjatësia, numri i klipeve dhe titrat.
* **Shikimi dhe shkarkimi** i klipeve (Chrome ose Firefox).
* **Kyçje dhe regjistrim demo**, të ruajtura në `localStorage`.
* **Faqja How it Works** me hapa që filtrohen dhe formë demo.
* **Faqja e çmimeve** me ndërrim mujor/vjetor dhe tabelë krahasimi.
* **Faqja FAQ** me kërkim dhe formë kontakti me validim.
* **Dizajn responsiv** për desktop dhe telefon.
* **Versioni React** i faqes së çmimeve me React Bootstrap.

## 3. Pamjet e faqes

| Faqja kryesore | Studio |
| :---: | :---: |
| ![Faqja kryesore](images/home.png) | ![Studio](images/studio.png) |

![Çmimet](images/pricing.png)

## 4. Teknologjitë

* **Frontend:** HTML5, CSS3 (Grid, Flexbox, animacione), JavaScript, jQuery 3.7.1


## 5. Ekzekutimi lokal

* Një shfletues modern dhe lidhje interneti (për jQuery, fontet dhe ikonat).
* Node.js 18 ose më i ri (vetëm për versionin React).

## 6. Të dhënat për testim

Nuk nevojitet llogari paraprake. Kyçja është demo, prandaj funksionon çdo email valid me një fjalëkalim, p.sh. `student@example.com` / `Password123`.
## 7. Struktura e projektit

```text
├── index.html        # Faqja kryesore dhe dritarja e kyçjes
├── features.html     # Funksionalitetet
├── pricing.html      # Planet dhe tabela e krahasimit
├── studio.html       # Ngarkimi dhe krijimi i klipeve
├── how-it-works.html # Hapat e punës (hiw.css, hiw.js)
├── faq.html          # Pyetjet dhe forma e kontaktit
├── style.css         # Stilet kryesore
├── app.css           # Stilet për features, studio dhe FAQ
├── app.js            # Logjika e faqes
├── intro.mp4         # Videoja hyrëse në Studio
├── preview.png       # Imazhi në faqen kryesore
├── images/           # Pamjet për README
├── react-pricing/    # Versioni React i faqes së çmimeve
└── README.md
```


* Gjetje e vërtetë e momenteve më të mira dhe titra automatikë me AI.

**Burimet:** jQuery, React, React Bootstrap, Bootstrap, Vite, Google Fonts (Plus Jakarta Sans), Simple Icons. Videoja hyrëse: [shtoni burimin]. Për një pjesë të kodit dhe për këtë README u përdor ndihma e AI (Claude, Anthropic).
