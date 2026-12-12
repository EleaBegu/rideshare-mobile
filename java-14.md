# RideShare — Java 14

## Çfarë ndërtova
Këtë javë u përqendrova në stabilizimin e ndërtimit të prodhimit, zgjerimin e testeve të API-t dhe përgatitjen e aplikacionit për publikim. Hoqa skedarët e vjetër të mbetur nga Expo/React Native (`./src/app/udhetimi/[id].tsx` dhe `./src/app/udhetimi/[id]/.tsx`) që bllokonin kompilimin TypeScript në Next.js, zgjidha konfliktin e portës `3005` gjatë ekzekutimit të testeve dhe zgjerova `tests/api.test.mjs` me katër raste testimi për validimin e ID-së dhe refuzimin e veprimeve pa sesion.

## Provat që bëra
### Prova 1: Testet dhe ndërtimi përfundojnë me sukses.
- **Hapat:** Lirova portën `3005` nga proceset e mbetura, ekzekutova `npm test` (`node --test tests/*.test.mjs`) dhe më pas `npm run build` (`next build`).
- **Rezultati i pritur:** Të gjitha testet e API-t të kalojnë dhe ndërtimi i prodhimit të përfundojë pa gabime tipesh, lint apo rrugësh.
- **Çfarë ndodhi:** `npm test` kaloi me 4/4 teste të suksesshme (`0` dështime), ndërsa `npm run build` përfundoi me sukses pas largimit të skedarëve të vjetër Expo/React Native.

### Prova 2: Demoja publike hapet dhe rrjedha kryesore funksionon.
- **Hapat:** [PLOTËSO: p.sh. Publikova projektin në Vercel me variablat e mjedisit, hapa linkun publik në telefon dhe kontrollova listën e udhëtimeve, detajet e udhëtimit dhe rrjedhën e kërkesave.]
- **Rezultati i pritur:** Faqja të hapet në telefon pa gabime kritike dhe rrjedha kryesore të funksionojë me të dhëna fiktive.
- **Çfarë ndodhi:** [PLOTËSO: Shkruaj çfarë ndodhi realisht në telefon / me kolegun, ose nëse ndonjë hap dështoi / hasi vonesa apo kufizime.]

### Prova 3: README shpjegon nisjen lokale pa publikuar sekrete.
- **Hapat:** Kontrollova `README.md` dhe skedarët e projektit para publikimit në GitHub/Vercel për t'u siguruar që udhëzimet e nisjes lokale janë të qarta dhe nuk përmbajnë çelësa API, fjalëkalime apo `DATABASE_URL` të ekspozuar.
- **Rezultati i pritur:** Nisja lokale të përshkruhet qartë pa asnjë sekret të ruajtur në repository.
- **Çfarë ndodhi:** [PLOTËSO: Konfirmo çfarë gjete në `README.md` dhe çfarë plotësove/rregullove nëse mungonte ndonjë udhëzim ose shembull variablash mjedisi.]

## Ku gjendet puna
- **Skedarët kryesorë:** `src/app/api/kerkesa/[id]/route.ts`, `src/lib/db.ts`, `src/app/page.tsx`, `tests/api.test.mjs`, `package.json`, `README.md`, `java-14.md` (dhe skedarët e vjetër Expo u lëvizën jashtë `src/app` si rezervë).
- **Linku i demonstrimit:** [PLOTËSO: Vendos URL-në e publikuar në Vercel dhe linkun e repository-t në GitHub.]

## Çfarë mbetet për përmirësim
- **Kufizimi / gabimi:** Testet aktuale te `tests/api.test.mjs` mbulojnë rrugët pa sesion dhe ID të pavlefshme, ndërsa skenarët me sesion të autentifikuar (pranim i suksesshëm, refuzim kur nuk ka vende të lira dhe refuzim për rol/pronësi pa leje) mbeten për t'u mbuluar më plotësisht në teste të automatizuara (përveç provës manuale/me kolegun).
- **Hapi i ardhshëm:** Përfundimi i verifikimit në telefon dhe me kolegun, shtimi i testeve për rastet me rol/sesione ose *mock* të kontrolluar, dhe dorëzimi i linkut të repository-t te Java 14 (me `rikontrollo` nëse kontrolli automatik kërkon korrigjim).

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Përdora AI për të identifikuar arsyen e gabimit te `next build` (skedarët e vjetër Expo/React Native), për të zgjidhur konfliktin e portës `3005` dhe për të strukturuar testet dhe draftin e raportit `java-14.md`. Verifikova vetë ekzekutimin e komandave në PowerShell (`npm test`, `npm run build`), kontrollova skedarët në projekt dhe do të verifikoj vetë publikimin në Vercel, pamjen në telefon dhe testimin me kolegun.
