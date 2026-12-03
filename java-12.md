# RideShare - Java 12

## Çfarë ndërtova

Forcova rrugën ekzistuese të pranimit në `src/app/api/kerkesa/[id]/route.ts`.
Hyrja dhe ID-ja e udhëtimit/kërkesës validohen para ndryshimit; përdoruesi lexohen nga sesioni NextAuth,
ndërsa pronësia kontrollohet kundër `udhetimet.shofer_id`. Fshia e butonit në ndërfaqe nuk është autoritet:
serveri refuzon udhëtarët, përdoruesit e tjera dhe kërkesat e pavlefshme.

Pranimi ruan statusin `accepted` dhe ul vendet në të njëjtin transaksion Neon. Rrjeshti i kërkesës zgjidhet
duke pritur dhe përditëson vetëm nëse është ende `pending` dhe ka vend. Përsëritja njeh kërkesën e pranuar
dhe kthehet si konflikt pa ulur vendet; 0 vende refuzon kërkesën e re. Anulimi i një pranimi rikthen vendin
brenda së njëjtës operacion nëse kërkesa ishte `accepted`.

## Përgatitja

- Udhëtimi i provës: ID `2`, nisja `Fushë Kosovë`, destinacioni `AAB`, 2 vende.
- Shoferi testues përdori rolin `shofer` dhe ishte pronari i udhëtimit.
- Dy sesione të ndara kërkonin numra të ndryshëm GitHub: një udhëtar dhe shoferi pronar.
- Testet nuk publikojnë cookies, token-e, `.env.local` ose kredenciale reale.

## Provat që bëra

### Rasti 1 · Pranimi i vlefshëm
- Udhëtimi `2`, kërkesa testuese dhe 2 vende para pranimit.
- Pranimi i së pari `HTTP 200 { ok: true }`, pastaj vendet nga 2 në 1 dhe statusi `accepted`.
- Përsëritja e së njëjtës kërkese kontrollohet si `accepted` dhe kthehet `HTTP 409`, pa ndryshim të vendeve.
- Pranimi me vendet në 0 kthehet `HTTP 409 { error: "Nuk ka vende të lira." }`.
- Kodi i kontrolluar nga ndërfaqja: rrugën e POST-it dhe CTE-të e transaksionit në `[route.ts](./aplikacioni/src/app/api/kerkesa/[id]/route.ts)`.

### Rasti 2 · Serveri refuzon veprimin e palejuar
- Pa sesion: POST i veprimit ktheu `HTTP 401`.
- ID e pavlefshme e udhëtimit: POST ktheu `HTTP 400`, pa thirrje ndryshimi të Neon.
- Sesi ndryshe: tentimi i një udëtari për të pranuar kthehet `HTTP 403` para transaksionit.
- ID e papranueshme e kërkesës kthehet `HTTP 400`; ndryshimi i fushës `role` ose `vende` nga klienti injorohet.

### Rasti 3 · Vendi i fundit, vetëm një fitues
- E provës reale me dy kërkesa dhe 1 vend nuk u ekzekutua ende në këtë mjedis pa dy sesione reale GitHub.
- Kodin e mbulon me një transaksion Neon ku vetëm rreshti i kërkesës `pending` mund të ndryshojë dhe vetëm
  UPDATE-i i udhëtimit me `vende > 0` mund ta ulë numrin.
- Kur dy thirrje nisen me `Promise.all`, vetëm një UPDATE mund ta fitojë rreshtin/numrin e lirë; tjetra
  merr zero rreshta dhe `HTTP 409`.
- Rend i kundërt, përgjigjet reale dhe gjendja përfundimtare mbeten prova vizuale për t'u kryer me kolegun.

## Ku gjendet puna

- Serveri i pranimit: `aplikacioni/src/app/api/kerkesa/[id]/route.ts`
- Leximi i profili/sesionit: `aplikacioni/src/lib/lejet.ts`
- Leximi i kërkesave dhe statusit: `aplikacioni/src/lib/kerkesa.ts`
- Ndërfaqja me disable gjatë pritjes: `aplikacioni/src/components/GjendjaUdhetimi.tsx`
- Skema dhe constraint-i `vende >= 0`: `aplikacioni/schema.sql`
- Testet pa sekrete: `aplikacioni/tests/api.test.mjs`
- Build dhe kontroll TypeScript: `npm run build` kaloi.

## Prova me kolegun

Nuk u krye ende prova reale me dy llogari dhe dy sesione të ndara. Kolegu duhet të zgjedhë një udhëtim/ID
ndryshe, të nisë dy POST-e me `Promise.all`, të marrë dy përgjigjet dhe të verifikojë vetëm një
`accepted`, 0 vende dhe gjendjen e njëjtë pas rileximit.

## Kufizimi dhe përmirësimi

U provua kontakti lokal pa sesion dhe ID e pavlefshme; ky mjedis nuk përmban dy sesione reale GitHub për
dy role dhe nuk u vërtetua vizualisht prania e kolegut. Garancia e rendit dhe mbivendosjes mbetet në
transaksionin Neon. Çdo dështim i SQL/ruajtjes kthehet në 503 dhe nuk trajtohet si sukses.

## Ndihma nga AI

Përdora AI për kontrollet e kodit, atomikitetin e anulimit dhe raportimin e strukturës.
Verifikimi u bë në build-in lokal dhe në përgjigjet e API-së pa sekrete; provat reale me databazë dhe koleg
duhen ekzekutuar nga përdoruesi.

## Pas dorëzimit të parë

Ky raport është i plotë strukturish dhe pret rezultatet reale të provave me kolegun.
