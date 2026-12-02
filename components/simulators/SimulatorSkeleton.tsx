export function SimulatorSkeleton() {
  return (
    <div role="status" aria-label="กำลังโหลดเครื่องจำลอง" className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="h-14 border-b border-line bg-surface-2" />
      <div className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_min(340px,36%)]">
        <div className="h-[240px] rounded-md bg-surface-2" />
        <div className="grid content-start gap-3">
          <div className="h-11 rounded-sm bg-surface-2" />
          <div className="h-16 rounded-sm bg-surface-2" />
          <div className="h-16 rounded-sm bg-surface-2" />
        </div>
      </div>
    </div>
  );
}
