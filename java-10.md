# RideShare - Java 10

## Çfarë ndërtova

Shtova sinkronizimin e gjendjes së kërkesave të udhëtarit në dy dritare dhe të dy roleve:
shoferi dhe udhëtari lexojnë të njëjtin udhëtim nga Neon dhe rifreskojnë automatikisht çdo 5 sekonda.

Udhëtimi i provës është ID 2, me 2 vende të lira. Shoferi shikon kërkesat e hapura dhe mund t'i pranojë,
ndërsa udhëtari shikon statusin e kërkesës dhe mund ta anulojë.
Pranimet dhe anulimet e pranimeve përditësojnë gjithashtu numrin e vendeve të lira.

## Provat që bëra

### Prova 1: Dërgimi i kërkesës pa Refresh manual

- Statusi: **Nuk u vërtetua plotësisht në këtë mjedis.**
- Hapat e parashikuara: me 2 llogari, udhëtarja dërgon kërkesën dhe shoferi e sheh pas një cikli 5-sekondësh.
  Pritshmëria: udhëtari të shfaqë `Në pritje`, shoferi të shfaqë kërkesën dhe të dy të mbajnë 2 vende.
- Skedari që kontrollon rrjedhën: `aplikacioni/src/app/api/kerkesa/[id]/route.ts`,
  `aplikacioni/src/components/GjendjaUdhetimi.tsx` dhe tabela `kerkesa_udhetimi`.
- Kufizimi: nuk kishte sesione reale GitHub të hapura për të dy llogaritë dhe nuk mund të konfirmoheshin
  dy dritare vizualisht në këtë mjedis.

### Prova 2: Pranimi dhe vlerat 1/0 vende

- Statusi: **Nuk u vërtetua plotësisht me dy sesione dhe veprime reale.**
- Kontrolli i API-t publik: `GET /api/udhetimet` u përgjigj me status 200. Udhëtimi 2 u kthye me 1 vend
  dhe udhëtimi 3 me 0 vende; ky është një kontroll i leximit, jo prova e pranimit me dy sesione.
- Pritshmëria e plotë: pas pranimit vendet shkojnë nga 2 në 1 dhe statusi bëhet `U pranua`; një pranim i
  përsëritur nuk ul vendet përsëri; me 0 vende nuk konfirmohet një pranim i ri.
- Kufizimi: përfundimi me dy sesione dhe përsëritja e pranimit nuk u ekzekutuan realisht.

### Prova 3: Offline dhe rilidhja

- Statusi: **Nuk u vërtetua realisht me ndërprerje rrjeti në dritaren e udhëtarit.**
- Parashikimi: gjatë Offline pamja e fundit mbetet në ekran me `Po rilidhemi · të dhënat mund të jenë të vjetra`;
  veprimet dërgohen vetëm pasi rikthehet `navigator.onLine`.
- Pas rilidhjes: cikli 5-sekondësh duhet të lexojë mënd pasojën e Neon pa Refresh manual.
- Skedari që kontrollon rrjedhën: `aplikacioni/src/components/GjendjaUdhetimi.tsx`.
- Kufizimi: DevTools Network Offline/No throttling nuk ishte i disponueshëm si kontroll i realit në këtë mjedis.

## Ku gjendet puna

- `aplikacioni/schema.sql`: tabela e kërkesave dhe udhëtimi i provës me 2 vende.
- `aplikacioni/src/lib/kerkesa.ts`: leximi i kërkesës dhe i listës së kërkesave nga Neon.
- `aplikacioni/src/app/api/kerkesa/[id]/route.ts`: veprimet GET/POST për kërkim, pranim dhe anulim.
- `aplikacioni/src/components/GjendjaUdhetimi.tsx`: rileximi çdo 5 sekonda dhe gjendja offline.
- `aplikacioni/src/app/udhetimi/[id]/kerkesa/page.tsx`: faqja e gjendjes së dy roleve.

## Çfarë mbetet për përmirësim

Sinkronizimi aktual është periodik çdo 5 sekonda. Mund të zëvendësohet më vonë me një kanal real-time
(p.sh. Supabase Realtime ose WebSocket) nëse kërkohet përditësim pa vonesë.

Duhet të përfundohen në aplikacionin e publikuar: prova me dy llogari të ndryshme GitHub,
pranimi i përsëritur, vendet 0 dhe prova Offline/No throttling në DevTools.

## Ndihma nga AI

Përdora AI për strukturimin e raportit dhe kontrollimin e përputhjes së veprimeve me gjendjen e databazës.
Kodin e përshtata dhe testet teknike i ekzekutova dhe i verifikova vetë në projekt.
