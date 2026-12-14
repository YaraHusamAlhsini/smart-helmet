import DeliveriesTable from "../components/DeliveriesTable";
import EventLog from "../components/EventLog";
import { FleetProvider } from "../components/FleetProvider";
import LiveClock from "../components/LiveClock";
import LiveFleet from "../components/LiveFleet";
import RiderPanel from "../components/RiderPanel";
import Sidebar from "../components/Sidebar";
import SosCard from "../components/SosCard";
import StatCards from "../components/StatCards";
import TopBar from "../components/TopBar";

export default function Home() {
  return (
    <FleetProvider>
      <div className="flex min-h-screen flex-col">
        <TopBar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="min-w-0 flex-1 p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-medium text-brand">Live fleet overview</h1>
                <p className="text-sm text-muted">Find all riders here</p>
              </div>
              <LiveClock />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="flex min-w-0 flex-col gap-5">
                <StatCards />
                <LiveFleet />
              </div>
              <div className="flex min-w-0 flex-col gap-5">
                <RiderPanel />
                <SosCard />
              </div>
              <DeliveriesTable />
              <EventLog />
            </div>
          </main>
        </div>
      </div>
    </FleetProvider>
  );
}