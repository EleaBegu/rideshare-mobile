# RideShare — Java 9

## Çfarë ndërtova
Shtova ruajtjen e udhëtimeve të preferuara të lidhur me përdoruesin e kyçur dhe databazën Neon. Përdora kufizim unik (`UNIQUE`) për të shmangur kopjet dhe përditësim optimist të ndërfaqes (UI) me rikthim automatik (rollback) në rast gabimi.

## Provat që bëra
### Prova 1: Ruajtja e suksesshme mbetet pas rifreskimit.
- Hapat: Klikova `☆ Ruaj udhëtimin` te një udhëtim i paruajtur dhe rifreskova faqen.
- Pritshmëria: Ylli mbushet menjëherë, konfirmohet nga serveri dhe mbetet i ruajtur pas rifreskimit.
- Vëzhgimi: U shfaq `★ Po ruhet…`, u konfirmua me `★ I ruajtur` dhe mbeti i ruajtur pas rifreskimit dhe në Neon.

### Prova 2: Gabimi i serverit nuk lë një sukses të rremë në ekran.
- Hapat: Shkaktova një gabim të kontrolluar para shkrimit në databazë dhe klikova ruajtjen.
- Pritshmëria: Ndërfaqja rikthehet me yll bosh, numërues `0` dhe mesazhin `Provo përsëri`.
- Vëzhgimi: Pas dështimit të kërkesës, gjendja u kthye te vlerat fillestare; pas çaktivizimit të gabimit, ruajtja funksionoi.

### Prova 3: Klikimet e përsëritura nuk krijojnë kopje.
- Hapat: Klikova disa herë shpejt gjatë pritjes dhe rifreskova faqen.
- Pritshmëria: Të mos krijohen rreshta të dyfishtë për të njëjtin çift përdorues–udhëtim.
- Vëzhgimi: Butoni bllokoi klikimet e dyfishta dhe në Neon u ruajt vetëm një rresht i vetëm.

## Ku gjendet puna
- `aplikacioni/schema.sql` (tabela e preferimeve me `UNIQUE`)[cite: 1]
- `aplikacioni/src/lib/` (leximi dhe shkrimi i preferimeve në Neon)[cite: 1]
- `aplikacioni/src/components/` dhe `aplikacioni/src/app/` (butoni optimist dhe numëruesi)[cite: 1]

## Çfarë mbetet për përmirësim
Është realizuar vetëm shtimi te të preferuarat; heqja e preferimit mbetet si hap i ardhshëm.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Përdora AI për strukturimin e gjendjeve optimiste (rollback) dhe sintaksën SQL `ON CONFLICT`. Kodin e përshtata dhe e testova vetë në projekt.
