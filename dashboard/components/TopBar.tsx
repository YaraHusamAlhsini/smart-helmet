import { Bell, ChevronDown, Search } from "lucide-react";

export default function TopBar() {
  return (
    <header className="flex h-[72px] items-center gap-5 bg-brand px-6 text-white">
      <span className="text-3xl font-semibold tracking-tight">helmet</span>
      <span className="text-xs tracking-wide">DISPATCH</span>
      <div className="h-8 w-px bg-white/25" />

      <span className="flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-ink">
        <span className="h-2.5 w-2.5 rounded-full bg-brand" />
        Fleet online
      </span>
      <span className="text-sm">24 active riders</span>

      <div className="mx-auto flex w-full max-w-md items-center gap-3 rounded-full bg-white/15 px-5 py-2.5 text-sm text-white/80">
        <Search size={18} />
        Search Rider or Order ID
        <span className="ml-auto text-xs">⌘ K</span>
      </div>

      <div className="relative">
        <Bell size={22} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent" />
      </div>

      <div className="h-8 w-px bg-white/25" />

      <div className="flex items-center gap-4">
        <div className="text-right leading-tight">
          <p className="text-sm font-medium">Yara Husam</p>
          <p className="text-xs text-white/80">Dispatcher</p>
        </div>
        <ChevronDown size={18} />
      </div>
    </header>
  );
}