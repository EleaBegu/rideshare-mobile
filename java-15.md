# RideShare — Java 15

## Çfarë ndërtova
Këtë javë përmblodha dhe përgatita demonstrimin final të aplikacionit RideShare (Next.js 14, TypeScript, databaza serverless Neon) mbi bazën e punës së javëve të kaluara: heqjen e skedarëve të vjetër Expo/React Native nga `src/app`, zgjidhjen e konfliktit të portës `3005`, mbajtjen e 4 testeve në `tests/api.test.mjs`, përditësimin e `README.md` pa sekrete dhe strukturimin e rrjedhës së prezantimit (`problemi -> përdoruesi -> rrjedha reale`, një rast të vështirë dhe një vendim teknik me përmirësimin e radhës).

## Provat që bëra
### Prova 1: Demoja ka një fillim, veprim dhe rezultat të qartë.
- **Hapat:** [PLOTËSO: Shkruaj hapat e provës me kolegun — p.sh. nisja e demos/aplikacionit me të dhëna fiktive, hapja e listës dhe detajeve të udhëtimit, kryerja e një veprimi te kërkesat/paneli dhe kontrolli i rezultatit.]
- **Rezultati i pritur:** Demoja të ketë fillim të qartë (problemi dhe përdoruesi), veprim të dukshëm dhe rezultat të kuptueshëm pa gabime kritike.
- **Çfarë ndodhi:** [PLOTËSO: Shkruaj çfarë ndodhi realisht gjatë provës me kolegun, ose shëno nëse ndonjë hap dështoi.]

### Prova 2: Mund të shpjegoj kontributin tim pa lexuar kodin e AI-së.
- **Hapat:** [PLOTËSO: Shkruaj si e provuat me kolegun — p.sh. shpjegova me fjalët e mia arkitekturën e shkurtër, problemin e hasur te build/porti `3005`, testet e shtuara dhe rrjedhën e API-t pa lexuar tekstin/kodin e gjeneruar.]
- **Rezultati i pritur:** Të jem në gjendje të shpjegoj qartë çfarë ndërtova, pse u bënë ndryshimet dhe cilat janë kufizimet pa lexuar kodin e AI-së.
- **Çfarë ndodhi:** [PLOTËSO: Shkruaj çfarë ndodhi realisht gjatë provës me kolegun.]

### Prova 3: Raporti përmban linkun e demos dhe kufizimet e njohura.
- **Hapat:** Kontrollova skedarët `README.md`, `java-14.md` dhe `java-15.md` pranë njëri-tjetrit në repository për të verifikuar linkun e demos, kufizimet e njohura dhe mungesën e sekreteve.
- **Rezultati i pritur:** Raporti të ketë linkun e demos (nëse është publikuar) dhe kufizimet e njohura të shënuara qartë pa ekspozuar sekrete.
- **Çfarë ndodhi:** [PLOTËSO: Shkruaj çfarë ndodhi realisht pas verifikimit me kolegun — p.sh. nëse linku i demos dhe kufizimet u konfirmuan ose nëse u desh ndonjë plotsim.]

## Ku gjendet puna
- **Skedarët kryesorë:** `README.md`, `java-14.md`, `java-15.md`, `src/app/page.tsx`, `src/app/udhetimi/[id]/page.tsx`, `src/app/api/kerkesa/[id]/route.ts`, `src/lib/db.ts`, `tests/api.test.mjs`, `package.json`.
- **Linku i demonstrimit:** [PLOTËSO: Vendos URL-në e demos së publikuar dhe/ose linkun e repository-t në GitHub.]

## Çfarë mbetet për përmirësim
- **Kufizimi / gabimi:** Vendimi teknik kryesor u mbështet në refaktorimin e `getSql()` në `src/lib/db.ts`, validimin/transaksionet në `src/app/api/kerkesa/[id]/route.ts` dhe pastrimin e skedarëve të vjetër Expo; megjithatë, testet e automatizuara mbulojnë kryesisht rrugët pa sesion dhe ID të pavlefshme, ndërsa skenarët me sesion aktiv (pranim i suksesshëm, mungesë vendesh `409` dhe mungesë lejeje `403`) mbeten të mbështetur më shumë në verifikimin e kodit dhe provat manuale/me koleg.
- **Hapi i ardhshëm:** Zgjerimi i testeve të automatizuara për rastet me sesione/role të autentifikuara, përfundimi i verifikimit të plotë në pajisje/rrjet real dhe prezantimi i projektit sipas udhëzimit të profesorit.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Përdora AI për të identifikuar gabimet te `next build` (skedarët e vjetër Expo/React Native), për të zgjidhur konfliktin e portës `3005` gjatë `npm test`, për të rregulluar `README.md` pa sekrete dhe për të strukturuar draftet e `java-14.md` dhe `java-15.md`. Verifikova vetë ekzekutimin e komandave në PowerShell (`npm test`, `npm run build`), kontrollova skedarët në projekt dhe do të verifikoj vetë linkun e demos, provën me kolegun dhe shpjegimin e kontributit tim.

