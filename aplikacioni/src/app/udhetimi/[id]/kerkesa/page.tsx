import GjendjaUdhetimi from "@/components/GjendjaUdhetimi";

export const dynamic = "force-dynamic";

export default async function Kerkesa({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GjendjaUdhetimi id={id} />;
}
