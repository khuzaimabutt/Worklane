import { Info } from "lucide-react";

export function SampleNotice() {
  return (
    <div role="status" data-testid="sample-notice" className="border-b border-amber-200 bg-amber-50 text-amber-900">
      <p className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-start gap-2 text-xs sm:text-sm">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
        <span>
          Showing sample data. The database is unavailable, so this is a saved snapshot of fictional listings, and
          sign-in and real ordering are switched off.
        </span>
      </p>
    </div>
  );
}
