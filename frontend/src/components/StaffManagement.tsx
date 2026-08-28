import { FormEvent, useEffect, useState } from "react";
import { createStaffUser, fetchStaffUsers, setUserActive, updateStaffUser } from "../api/admin";
import { fetchOutlets } from "../api/outlets";
import { ApiError } from "../api/client";
import { formatNaira } from "../lib/format";
import { selectOnFocus } from "../lib/dom";
import { Outlet, StaffRole, StaffUser } from "../types";

function n(raw: string): number | undefined {
  if (raw.trim() === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "OUTLET_STAFF" as StaffRole,
  outletId: "",
  monthlyTarget: "",
};

export function StaffManagement() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function loadUsers() {
    setLoading(true);
    fetchStaffUsers()
      .then(({ users }) => setUsers(users))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchOutlets().then(({ outlets }) => setOutlets(outlets));
    loadUsers();
  }, []);

  const relevantOutlets = outlets.filter((o) =>
    form.role === "OUTLET_STAFF" ? o.type === "RETAIL" || o.type === "DIGITAL" : o.type === "DISTRIBUTION",
  );
  const selectedOutlet = outlets.find((o) => o.id === form.outletId);
  const showTargetHint = form.role === "OUTLET_STAFF" && selectedOutlet?.type !== "DIGITAL";

  function startEdit(user: StaffUser) {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      outletId: user.outletId ?? "",
      monthlyTarget: user.monthlyTarget !== null ? String(user.monthlyTarget) : "",
    });
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (editingId) {
        await updateStaffUser(editingId, {
          name: form.name,
          email: form.email,
          password: form.password || undefined,
          role: form.role,
          outletId: form.outletId || null,
          monthlyTarget: n(form.monthlyTarget) ?? null,
        });
      } else {
        await createStaffUser({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          outletId: form.outletId || undefined,
          monthlyTarget: n(form.monthlyTarget),
        });
      }
      cancelEdit();
      loadUsers();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save staff account");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(user: StaffUser) {
    await setUserActive(user.id, !user.isActive);
    loadUsers();
  }

  return (
    <>
      <form className="entry-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit staff account" : "Create staff account"}</h2>

        <div className="field-row">
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            {editingId ? "New password (optional)" : "Password"}
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={8}
              required={!editingId}
            />
          </label>
        </div>

        <div className="field-row">
          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole, outletId: "" })}
            >
              <option value="OUTLET_STAFF">Outlet Staff</option>
              <option value="DISTRIBUTION_STAFF">Distribution Staff</option>
            </select>
          </label>
          <label>
            Outlet
            <select value={form.outletId} onChange={(e) => setForm({ ...form, outletId: e.target.value })}>
              <option value="">None</option>
              {relevantOutlets.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Monthly target (₦, optional)
            <input
              type="number"
              min={0}
              value={form.monthlyTarget}
              onChange={(e) => setForm({ ...form, monthlyTarget: e.target.value })}
              onFocus={selectOnFocus}
            />
          </label>
        </div>

        {showTargetHint && <p className="hint">Typically only set for Digital CS Associates.</p>}

        {error && <div className="error">{error}</div>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : editingId ? "Save changes" : "Create account"}
        </button>
        {editingId && (
          <button type="button" className="secondary" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      <section className="history">
        <h2>Staff accounts</h2>
        {loading ? (
          <p>Loading...</p>
        ) : users.length === 0 ? (
          <p className="muted">No staff accounts yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Outlet</th>
                <th>Monthly target</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role === "OUTLET_STAFF" ? "Outlet Staff" : "Distribution Staff"}</td>
                  <td>{u.outlet ? u.outlet.name : "-"}</td>
                  <td>{u.monthlyTarget !== null ? formatNaira(u.monthlyTarget) : "-"}</td>
                  <td>
                    <span className={`status-badge ${u.isActive ? "status-active" : "status-inactive"}`}>
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button type="button" className="secondary" onClick={() => startEdit(u)}>
                      Edit
                    </button>
                    <button type="button" className="secondary" onClick={() => toggleActive(u)}>
                      {u.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
