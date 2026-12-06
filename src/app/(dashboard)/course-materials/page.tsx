import { CourseMaterialsWorkspace } from "@/components/course-materials/CourseMaterialsWorkspace";

type PageProps = {
  searchParams: Promise<{ packId?: string }>;
};

export default async function CourseMaterialsPage({ searchParams }: PageProps) {
  const { packId } = await searchParams;
  return <CourseMaterialsWorkspace initialPackId={packId} />;
}
