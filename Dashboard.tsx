import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Sidebar } from "./Sidebar";
import { DashboardOverview } from "./DashboardOverview";
import { PatientsView } from "./PatientsView";
import { DoctorsView } from "./DoctorsView";
import { AlertsView } from "./AlertsView";
import { ReportsView } from "./ReportsView";
import { Doc } from "../../convex/_generated/dataModel";

interface DashboardProps {
  doctor: Doc<"doctors"> | null;
}

export function Dashboard({ doctor }: DashboardProps) {
  const [activeView, setActiveView] = useState("dashboard");

  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardOverview doctor={doctor} />;
      case "patients":
        return <PatientsView doctor={doctor} />;
      case "doctors":
        return <DoctorsView />;
      case "alerts":
        return <AlertsView doctor={doctor} />;
      case "reports":
        return <ReportsView />;
      default:
        return <DashboardOverview doctor={doctor} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar activeView={activeView} onViewChange={setActiveView} doctor={doctor} />
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
}
