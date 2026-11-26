# RideShare - Java 11

## Hapi 2: Përgjigjja ruan njoftimin

- Pranimi i shoferit dhe krijimi i njoftimit kryhen brenda një transaksioni të Neon.
- Tabela `njoftimet` lidhet me ID-në e kërkesës; kufizimi unik ndalon njoftim të dytë për të njëjtën
  kërkesë dhe përgjigje.
- Rruga GET vetëm lexon gjendjen; njoftimet krijohen vetëm gjatë pranimit.

## Hapi 3: Lista dhe të palexuarat

- `GET /api/njoftimet` merr profilin nga sesioni dhe kthen vetëm njoftimet e atij përdoruesi.
- Numri i palexuar llogaritet nga rreshtat pa `lexuar_ne`.
- Lista ruhet në databazë; përdor polling-un 5-sekondësh, ndërsa ID-të e reja shfaqen si toast vetëm pas
  ngarkimit fillestar dhe vetëm një herë gjatë sesionit të hapur.
- Hapja e njoftimit shfaq detajet e kërkesës `K-*` dhe shënon njoftimin `N-*` si të lexuar përmes POST.
- Butoni i kthimit hap listën e njoftimeve; historia qëndron në databazë pas rifreskimit, ndërsa numri
  i palexuar ulet.
- Nëse leximi i parë dështon offline, leximi i parë i suksesshëm pas rilidhjes shfaq njoftimet e reja
  si toast; ID-të ruhen në kujtesën e sesionit që polling-u pasues të mos shfaqë toast të dyfishtë.

## Verifikimi

- `npm run build` në dosjen `aplikacioni`: kaloi, përfshirë kontrollin e TypeScript.
- Me shoferen e kyçur dhe kërkesë testuese të përkohshme: pranimi i parë ktheu HTTP 200; përsëritja ktheu
  HTTP 409. Databaza tregoi kërkesë `accepted`, një ulje të vendeve dhe vetëm një njoftim.
- U kontrollua leximi me dy sesione udhëtarësh testues: secili merr vetëm njoftimin e vet; tentimi për të
  shënuar njoftimin e tjetrit ktheu HTTP 404.
- Pas shënimit si i lexuar, leximi tjetër mbajti njoftimin në listë, tregoi `unreadCount: 0` dhe ruajti
  `lexuar_ne`.
- U verifikua rrjedha e hapjes së detajit: API ktheu kërkesën e lidhur, shënimi si i lexuar mbeti pas
  rileximit dhe njoftimi vazhdoi të shfaqej në histori.
- Rasti i rilidhjes pas dështimit të leximit fillestar u mbulua me deduplikim sipas ID-së; prova
  vizuale me DevTools Offline dhe llogari reale mbetet për t'u ekzekutuar.
- Të dhënat e përkohshme u fshinë dhe vendet e udhëtimit 2 u kthyen në vlerën para testit: 1.

## Çfarë mbetet

Prova vizuale me shoqen dhe llogaritë e tyre reale nuk është kryer ende. Aplikacioni lokal është te
`http://localhost:3005`; shoferja duhet të qëndrojë e kyçur dhe udhëtarja të hyjë në dritare/shfletues
tjetër. Nëse përdor pajisje tjetër, nevojitet URL publike.
