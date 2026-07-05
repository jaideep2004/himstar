import { ContestEditorPage } from "@/components/contest-editor-page";

export default async function EditContestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ContestEditorPage contestId={id} />;
}
