import { DashboardShell } from "../components/DashboardShell";
import { StaffManagement } from "../components/StaffManagement";
import { OutletManagement } from "../components/OutletManagement";
import { AuditTrailViewer } from "../components/AuditTrailViewer";

export function AdminDashboard() {
  return (
    <DashboardShell title="Admin">
      <StaffManagement />
      <OutletManagement />
      <AuditTrailViewer />
    </DashboardShell>
  );
}
