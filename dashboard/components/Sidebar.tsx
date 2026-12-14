import type { ComponentType } from "react";
import {
  Cpu,
  Map as MapIcon,
  Package,
  Settings,
  TriangleAlert,
  Users,
} from "lucide-react";

type NavItem = {
  label: string;
  icon: ComponentType<{ size?: number }>;
  active?: boolean;
  badge?: number;
};

const items: NavItem[] = [
  { label: "Live Map", icon: MapIcon, active: true },
  { label: "Active Riders", icon: Users },
  { label: "Delivery Orders", icon: Package },
  { label: "Alerts & SOS", icon: TriangleAlert, badge: 2 },
  { label: "Device Diagnostics", icon: Cpu },
];

export default function Sidebar() {
  return (
    <aside className="flex w-[230px] shrink-0 flex-col border-r border-line bg-white px-4 py-6">
      <p className="mb-3 px-2 text-[11px] tracking-widest text-muted">WORKSPACE</p>

      <nav className="flex flex-col gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={
                "flex items-center gap-3 rounded-full px-4 py-3 text-sm " +
                (item.active ? "bg-brand font-medium text-white" : "text-ink")
              }
            >
              <Icon size={18} />
              <span className="flex-1 whitespace-nowrap">{item.label}</span>
              {item.badge ? (
                <span className="rounded-full bg-accent px-2 text-xs text-ink">
                  {item.badge}
                </span>
              ) : null}
            </div>
          );
        })}
      </nav>

      <p className="mt-auto mb-3 px-2 text-[11px] tracking-widest text-muted">
        FLEET HEALTH
      </p>
      <div className="rounded-2xl bg-panel-green p-4">
        <p className="text-sm font-medium text-ink-blue">All systems live</p>
        <p className="mt-1 text-xs text-olive-dark">Last sync 2 sec ago</p>
        <div className="mt-3 h-1.5 rounded-full bg-olive-track">
          <div className="h-1.5 w-[98.6%] rounded-full bg-olive" />
        </div>
        <p className="mt-2 text-xs font-medium text-olive-dark">98.6% uptime</p>
      </div>

      <div className="mt-8 px-2">
        <p className="text-sm font-medium text-ink">Zarqa</p>
        <p className="text-xs text-muted">Jordan</p>
        <div className="mt-6 flex items-center gap-3 text-sm text-ink">
          <Settings size={18} />
          Settings
        </div>
      </div>
    </aside>
  );
}