# RideShare · Java 13

## Pika e nisjes

- **Faqja dhe skenari fiktiv:** Faqja kryesore e udhëtimeve (`/`) dhe detajet e udhëtimit (`/udhetimi/[id]`) me skenar testues (p.sh. udhëtimi ID 2, filtrimi i listës, hapja e detajeve dhe verifikimi i fluksit të kërkesave/vendeve pa të dhëna personale).
- **Pajisja, shfletuesi dhe mjedisi:** Laptop Windows me **PowerShell** dhe shfletuesin **Firefox** (i cili nuk ka veglën e integruar Lighthouse).
- **Mënyra e nisjes dhe matjes:** Aplikacioni Next.js (porti `localhost:3005`) i lidhur me databazën serverless Neon; kohët e përgjigjes u matën nga PowerShell me `Measure-Command` dhe `Invoke-WebRequest -UseBasicParsing` (si dhe u kontrolluan sjellja e pamjes/konsolës në Firefox DevTools).
- **Problemi që pashë dhe çfarë parashikova:** Kërkesat dinamike dhe ngarkimi i faqes kishin vonesa, ndërsa në kod kishte rikrijim të klientit të databazës dhe karaktere të prishura (mojibake). Parashikova që refaktorimi i lidhjes me databazën, pastrimi i teksteve dhe optimizimi i pamjes/veprimeve do të ulin kohën e ngarkimit dhe do të ruajnë saktësinë e të dhënave.

## Matjet

| Versioni | Commit | Metrika / njësia | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | --- | --- | --- | --- |
| Para | [vendos-hash-para] | Koha e përgjigjes `/` (ms) | 941.41 | [m2-para] | [m3-para] | [med-para] |
| Pas | [vendos-hash-pas] | Koha e përgjigjes `/` (ms) | 929.25 | [m2-pas] | [m3-pas] | [med-pas] |

*(Shënim: Shto këtu edhe rreshtat për `/udhetimi/1` ose listën e filtruar, p.sh. `665.34 ms` para dhe `637.71 ms` pas për `/udhetimi/1`, nëse i përdor të njëjtat matje.)*

## Ndryshimi

- **Çfarë ndryshova dhe në cilin skedar:** Refaktorova `src/lib/db.ts` për të mbajtur instancën e klientit `neon` në memorien e modulit në vend që të rikrijohet në çdo thirrje; pastrova kodimin UTF-8 dhe tekstet në `src/app/page.tsx` dhe `src/app/udhetimi/[id]/page.tsx`; [shto këtu çdo ndryshim tjetër që ke bërë në komponentë/API].
- **Çfarë tregojnë matjet dhe çfarë mund të ketë ndikuar në to:** Krahasimi para/pas tregon ulje të lehtë të kohës së përgjigjes (`941.41 ms` → `929.25 ms` në `/` dhe `665.34 ms` → `637.71 ms` në `/udhetimi/1`). Rezultatet mund të ndikohen nga latenca e rrjetit drejt Neon, modaliteti `next dev` (kompilim/Fast Refresh) dhe ngarkesa aktuale e sistemit.
- **Lidhja e provës ose e pamjes pa të dhëna personale:** [Shto lidhjen e commit-it/PR-së ose pamjen pa email, token-e apo të dhëna personale]

## Rasti 1 · Lista mbërrin më shpejt

- **Filtri që provova dhe detajet që u hapën:** Provova filtrimin e udhëtimeve dhe hapjen e detajeve të udhëtimit (p.sh. ID 2), duke verifikuar që faqja kthen përgjigje dhe shfaq të dhënat pa gabime.

## Rasti 2 · Pamja mbetet e qëndrueshme

- **Pamja në telefon dhe çfarë ndodhi me butonin gjatë ngarkimit:** Kontrollova pamjen e ngushtë dhe elementet e ndërfaqes në DevTools; kuptova se në Firefox mungon Lighthouse i integruar, prandaj përdora matjet në terminal dhe inspektimin në DevTools.

## Rasti 3 · Optimizimi ruan saktësinë

- **Kërkesa fiktive dhe numri i vendeve para/pas pranimit:** [Përshkruaj vetëm atë që ke testuar realisht, p.sh. gjendjen e vendeve para/pas ose verifikimin e kodit në transaksion/validim.]
- **Çfarë ndodhi kur riprovova veprimin dhe kur hapa një llogari tjetër:** [Shëno vetëm rastet që i ke provuar realisht.]
- **Çfarë dështoi ose mbeti pa provuar:** Matja e plotë me Lighthouse në shfletues nuk u krye drejtpërdrejt sepse shfletuesi i përdorur është Firefox, si dhe [shto çdo test tjetër që ka mbetur pa u provuar].

## Dorëzimi

- **Lidhja e Issue-t, pasi ta hapësh:** [vendos linkun e Issue-t]
- **Çfarë korrigjova, nëse kërkoi korrigjim kontrolli:** [përditëso nëse kërkohet korrigjim]




