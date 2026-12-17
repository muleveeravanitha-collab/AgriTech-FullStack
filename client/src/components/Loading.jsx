import { Loader2 } from 'lucide-react';

export default function Loading({ label = 'Loading AgriTech data...', fullPage = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-charcoal-muted ${
        fullPage ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-forest" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
