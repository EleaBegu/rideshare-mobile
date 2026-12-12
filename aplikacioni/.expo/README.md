# RideShare

Aplikacion web/mobil (Next.js 14, TypeScript) i lidhur me databazën serverless Neon, me të dhëna fiktive për demonstrim dhe ushtrime.

## Variablat e mjedisit
Mos publikoni sekrete, çelësa API apo `DATABASE_URL` në repository.
- Vendosni variablat e nevojshme të mjedisit (p.sh. `DATABASE_URL` dhe çfarëdolloj çelësi/sekreti tjetër që kërkon projekti) në skedarin lokal `.env.local` (i cili injorohet nga Git) dhe në **Environment Variables** kur publikoni në Vercel.

## Nisja lokale
Nga dosja e projektit (`aplikacioni`):

```bash
npm install
npm run dev