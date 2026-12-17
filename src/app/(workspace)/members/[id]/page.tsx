import { Suspense } from "react";
import { MemberDetailView } from "./member-detail-view";

export default function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <div className="h-6 w-32 rounded-lg bg-surface-muted" />
          <div className="h-12 w-72 rounded-xl bg-surface-muted" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-72 rounded-2xl bg-surface-muted lg:col-span-4" />
            <div className="h-72 rounded-2xl bg-surface-muted lg:col-span-8" />
          </div>
        </div>
      }
    >
      <MemberDetailLoader params={params} />
    </Suspense>
  );
}

async function MemberDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MemberDetailView memberId={id} />;
}
