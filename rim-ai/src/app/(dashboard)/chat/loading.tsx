export default function ChatLoading() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-muted" />
        <div className="w-48 h-4 rounded-lg bg-muted" />
      </div>
    </div>
  );
}
