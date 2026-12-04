import StudyWorkspace from "@/components/academic/StudyWorkspace";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudyWorkspace key={id} id={id} />;
}
