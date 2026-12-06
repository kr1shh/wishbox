export function OrDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
      <span>{label}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}
