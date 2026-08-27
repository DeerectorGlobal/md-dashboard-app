import { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

export function DashboardShell({ title, children }: { title: string; children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <header className="shell-header">
        <div>
          <strong>{title}</strong>
          {user?.outlet && <span className="muted"> · {user.outlet.name}</span>}
        </div>
        <div className="shell-user">
          <span>{user?.name}</span>
          <button onClick={logout}>Log out</button>
        </div>
      </header>
      <main className="shell-content">{children}</main>
    </div>
  );
}
