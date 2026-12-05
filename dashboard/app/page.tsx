import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6">
          <h1 className="text-3xl font-medium text-brand">Live fleet overview</h1>
          <p className="text-sm text-muted">Find all riders here</p>

          <div className="mt-6 grid h-[480px] place-items-center rounded-3xl border border-line bg-white text-muted">
            Map goes here (next step)
          </div>
        </main>
      </div>
    </div>
  );
}