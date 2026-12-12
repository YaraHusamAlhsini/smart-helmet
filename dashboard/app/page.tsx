import LiveClock from "../components/LiveClock";
import LiveFleet from "../components/LiveFleet";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-medium text-brand">Live fleet overview</h1>
              <p className="text-sm text-muted">Find all riders here</p>
            </div>
            <LiveClock />
          </div>

          <div className="mt-6">
            <LiveFleet />
          </div>
        </main>
      </div>
    </div>
  );
}