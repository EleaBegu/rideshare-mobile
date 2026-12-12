[1mdiff --git a/aplikacioni/src/app/udhetimi/[id]/page.tsx b/aplikacioni/src/app/udhetimi/[id]/page.tsx[m
[1mindex 7166467..6aaea4a 100644[m
[1m--- a/aplikacioni/src/app/udhetimi/[id]/page.tsx[m
[1m+++ b/aplikacioni/src/app/udhetimi/[id]/page.tsx[m
[36m@@ -8,32 +8,44 @@[m [mexport default async function Detajet({[m
   params,[m
 }: { params: Promise<{ id: string }> }) {[m
   const { id } = await params;[m
[32m+[m
   let udhetim;[m
   try {[m
     udhetim = await gjejUdhetimin(id);[m
   } catch {[m
     return ([m
[31m-      <main>[m
[32m+[m[32m      <main className="trip-details">[m
         <h1>RideShare</h1>[m
         <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>[m
         <Link href="/">← Kthehu te lista</Link>[m
       </main>[m
     );[m
   }[m
[32m+[m
   if (!udhetim) notFound();[m
 [m
   return ([m
[31m-    <main>[m
[32m+[m[32m    <main className="trip-details">[m
       <Link href="/">← Kthehu te lista</Link>[m
[31m-      <h1>{udhetim.nisja} – {udhetim.destinacioni}</h1>[m
[31m-      <p>Ora: {udhetim.ora}</p>[m
[31m-      <p>Vendtakimi: {udhetim.vendtakimi}</p>[m
[31m-      <p>Vende të lira: {udhetim.vende}</p>[m
[31m-      {udhetim.vende > 0 ? ([m
[31m-        <Link className="action" href={`/udhetimi/${id}/kerkesa`}>[m
[31m-          Kërko vend[m
[31m-        </Link>[m
[31m-      ) : <button className="action" disabled>Nuk ka vende të lira</button>}[m
[32m+[m[32m      <h1>[m
[32m+[m[32m        {udhetim.nisja} – {udhetim.destinacioni}[m
[32m+[m[32m      </h1>[m
[32m+[m[32m      <div className="trip-meta">[m
[32m+[m[32m        <p>Ora: {udhetim.ora}</p>[m
[32m+[m[32m        <p>Vendtakimi: {udhetim.vendtakimi}</p>[m
[32m+[m[32m        <p>Vende të lira: {udhetim.vende}</p>[m
[32m+[m[32m      </div>[m
[32m+[m[32m      <div className="trip-actions">[m
[32m+[m[32m        {udhetim.vende > 0 ? ([m
[32m+[m[32m          <Link className="action" href={`/udhetimi/${id}/kerkesa`}>[m
[32m+[m[32m            Kërko vend[m
[32m+[m[32m          </Link>[m
[32m+[m[32m        ) : ([m
[32m+[m[32m          <button type="button" className="action" disabled aria-disabled="true">[m
[32m+[m[32m            Nuk ka vende të lira[m
[32m+[m[32m          </button>[m
[32m+[m[32m        )}[m
[32m+[m[32m      </div>[m
     </main>[m
   );[m
[31m-}[m
[32m+[m[32m}[m
\ No newline at end of file[m
