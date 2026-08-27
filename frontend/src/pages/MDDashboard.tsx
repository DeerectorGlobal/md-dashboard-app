import { DashboardShell } from "../components/DashboardShell";
import { SalesInventoryDashboard } from "../components/SalesInventoryDashboard";
import { TaskManagement } from "../components/TaskManagement";

export function MDDashboard() {
  return (
    <DashboardShell title="MD Dashboard">
      <SalesInventoryDashboard />
      <TaskManagement />
    </DashboardShell>
  );
}
