# RideShare - Java 12

## Çfarë ndërtova

Forcova rrugën ekzistuese të pranimit në `aplikacioni/src/app/api/kerkesa/[id]/route.ts`.
Serveri validon hyrjen dhe ID-të, merr përdoruesin nga sesioni NextAuth dhe kontrollon pronarin
kundër `udhetimet.shofer_id`. Fshehja e butonit nuk mjafton, sepse kërkesa mund të dërgohet direkt te API-ja.

Pranimi e ndryshon statusin dhe ul vendet përmes një transaksioni Neon. Përditësohet vetëm kërkesa
`pending` dhe vetëm kur udhëtimi ka vende. Pranimi i përsëritur dhe mungesa e vendeve refuzohen.
Anulimi i një kërkese të pranuar e rikthen vendin në të njëjtin operacion të databazës.

## Përgatitja

- Skema e projektit ka udhëtimin fiktiv ID `2`, nisja `Fushë Kosovë`, destinacioni `AAB`; vlera fillestare
  në skemë është 2 vende. Gjendja aktuale në Neon nuk u lexua gjatë këtij verifikimi.
- Nuk u përdorën sesione reale të shoferit dhe udhëtarit, prandaj pronësia dhe veprimet me llogari reale
  mbeten për t'u provuar.
- Testet lokale nuk dërgojnë cookies, token-e, `.env.local` ose kredenciale reale.

## Provat që bëra

### Rasti 1 · Pranimi i vlefshëm
- Nuk u ekzekutua pranim i vlefshëm kundër Neon-it, ndaj nuk ka përgjigje reale ose vlera para/pas për
  të raportuar.
- Në kod, kërkesa e pranuar më parë kthehet me `HTTP 409`; kontrolli bëhet para transaksionit dhe nuk
  ul numrin e vendeve. Rasti duhet provuar me një kërkesë testuese në databazë.
- Kodi refuzon me `HTTP 409` kur udhëtimi lexohet me 0 vende; ky skenar nuk u ekzekutua kundër Neon-it.

### Rasti 2 · Serveri refuzon veprimin e palejuar
- Testi lokal pa sesion ktheu `HTTP 401`; testi me ID të pavlefshme udhëtimi ktheu `HTTP 400`.
  Të dy testet kaluan me `npm test` (2/2). ID e pavlefshme refuzohet para thirrjeve të databazës.
- Nuk u provua me sesion udhëtari; kodi refuzon rolin jo-shofer me `HTTP 403` para transaksionit.
- ID e pavlefshme e kërkesës kthehet `HTTP 400`. Kërkesa nuk përdor fusha role/vende nga klienti,
  por ky tampering nuk u provua me sesion të kyçur.

### Rasti 3 · Vendi i fundit, vetëm një fitues
- Prova reale me dy kërkesa dhe 1 vend nuk u ekzekutua ende në këtë mjedis pa dy sesione reale GitHub.
- Kodi përdor një transaksion Neon ku kërkesa duhet të jetë `pending`, dhe UPDATE-i i udhëtimit kërkon
  `vende > 0`. Ky dizajn synon të lejojë vetëm një kërkesë të fitojë vendin e fundit.
- Dy thirrjet me `Promise.all`, përgjigjet reale, gjendja përfundimtare në databazë dhe prova me rend të
  kundërt mbeten për t'u kryer me kolegun.

## Ku gjendet puna

- Serveri i pranimit: `aplikacioni/src/app/api/kerkesa/[id]/route.ts`
- Leximi i profilit/sesionit: `aplikacioni/src/lib/lejet.ts`
- Leximi i kërkesave dhe statusit: `aplikacioni/src/lib/kerkesa.ts`
- Ndërfaqja me buton të çaktivizuar gjatë pritjes: `aplikacioni/src/components/GjendjaUdhetimi.tsx`
- Skema dhe kufizimi `vende >= 0`: `aplikacioni/schema.sql`
- Testet pa sekrete: `aplikacioni/tests/api.test.mjs`
- `npm run build` kaloi; `npm test` kaloi me 2 teste.

## Prova me kolegun

Nuk u krye ende prova reale me dy llogari dhe sesione të ndara. Kolegu duhet të zgjedhë një udhëtim/ID
tjetër, të nisë dy POST-e me `Promise.all`, të marrë dy përgjigjet dhe të verifikojë vetëm një kërkesë
`accepted`, 0 vende dhe të njëjtën gjendje pas rileximit.

## Kufizimi dhe përmirësimi

U provuan lokalisht kërkesa pa sesion dhe ID e pavlefshme. Nuk u provuan pranimi real në Neon, dy sesionet
ose gara e shkrimeve. Çdo gabim SQL/ruajtjeje kthehet në `503`, jo në sukses.

## Ndihma nga AI

Përdora AI për kontrollet e kodit, transaksionin e anulimit dhe strukturimin e raportit.
Verifikimi u bë me build-in lokal dhe testet API; provat reale me databazë dhe koleg duhen ekzekutuar.

## Pas dorëzimit të parë

Raporti përshkruan testet lokale të kryera; rezultatet reale të pranimit, databazës dhe provës me kolegun
duhet të shtohen pasi të ekzekutohen.
