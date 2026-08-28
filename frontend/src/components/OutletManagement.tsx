import { FormEvent, useEffect, useState } from "react";
import { createOutlet, renameOutlet, setOutletActive } from "../api/admin";
import { fetchOutlets } from "../api/outlets";
import { ApiError } from "../api/client";
import { Outlet, OutletType } from "../types";

const OUTLET_TYPE_LABELS: Record<OutletType, string> = {
  RETAIL: "Retail",
  DIGITAL: "Digital",
  DISTRIBUTION: "Distribution",
};

export function OutletManagement() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [type, setType] = useState<OutletType>("RETAIL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  function loadOutlets() {
    setLoading(true);
    fetchOutlets({ includeInactive: true })
      .then(({ outlets }) => setOutlets(outlets))
      .finally(() => setLoading(false));
  }

  useEffect(loadOutlets, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createOutlet({ name, type });
      setName("");
      loadOutlets();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create outlet");
    } finally {
      setSubmitting(false);
    }
  }

  function startRename(outlet: Outlet) {
    setRenamingId(outlet.id);
    setRenameValue(outlet.name);
  }

  async function handleRename(id: string) {
    await renameOutlet(id, renameValue);
    setRenamingId(null);
    loadOutlets();
  }

  async function toggleActive(outlet: Outlet) {
    await setOutletActive(outlet.id, !outlet.isActive);
    loadOutlets();
  }

  return (
    <>
      <form className="entry-form" onSubmit={handleCreate}>
        <h2>Create outlet</h2>

        <div className="field-row">
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Type
            <select value={type} onChange={(e) => setType(e.target.value as OutletType)}>
              <option value="RETAIL">Retail</option>
              <option value="DIGITAL">Digital</option>
              <option value="DISTRIBUTION">Distribution</option>
            </select>
          </label>
        </div>

        {error && <div className="error">{error}</div>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Create outlet"}
        </button>
      </form>

      <section className="history">
        <h2>Outlets</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {outlets.map((o) => (
                <tr key={o.id}>
                  <td>
                    {renamingId === o.id ? (
                      <input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} />
                    ) : (
                      o.name
                    )}
                  </td>
                  <td>{OUTLET_TYPE_LABELS[o.type]}</td>
                  <td>
                    <span className={`status-badge ${o.isActive ? "status-active" : "status-inactive"}`}>
                      {o.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="actions-cell">
                    {renamingId === o.id ? (
                      <>
                        <button type="button" className="secondary" onClick={() => handleRename(o.id)}>
                          Save
                        </button>
                        <button type="button" className="secondary" onClick={() => setRenamingId(null)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="secondary" onClick={() => startRename(o)}>
                          Rename
                        </button>
                        <button type="button" className="secondary" onClick={() => toggleActive(o)}>
                          {o.isActive ? "Deactivate" : "Reactivate"}
                        </button>
                      </>
                    )}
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
