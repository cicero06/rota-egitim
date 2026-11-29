import { SEED_STUDENTS } from "@/data/seed-classroom";
import { ParentReportClient } from "@/components/parent/ParentReportClient";

export function generateStaticParams() {
  return SEED_STUDENTS.map((s) => ({ studentId: s.id }));
}

export default async function ParentReportPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  return <ParentReportClient studentId={studentId} />;
}
