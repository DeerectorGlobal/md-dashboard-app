import { useEffect, useState } from "react";
import { fetchAuditTrail, fetchStaffUsers } from "../api/admin";
import { fetchOutlets } from "../api/outlets";
import { computeRange, RangeMode } from "../lib/dateRange";
import { todayIsoDate } from "../lib/format";
import { AUDIT_ENTRY_TYPE_LABELS, AuditEntry, Outlet, StaffUser } from "../types";

const RANGE_OPTIONS: { value: RangeMode; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export function AuditTrailViewer() {
  const [mode, setMode] = useState<RangeMode>("week");
  const [anchor, setAnchor] = useState(todayIsoDate());
  const [outletId, setOutletId] = useState("");
  const [userId, setUserId] = useState("");

  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const { from, to } = computeRange(anchor, mode);

  useEffect(() => {
    fetchOutlets({ includeInactive: true }).then(({ outlets }) => setOutlets(outlets));
    fetchStaffUsers().then(({ users }) => setUsers(users));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchAuditTrail({ from, to, outletId: outletId || undefined, userId: userId || undefined })
      .then(({ entries, totalCount }) => {
        setEntries(entries);
        setTotalCount(totalCount);
      })
      .finally(() => setLoading(false));
  }, [from, to, outletId, userId]);

  return (
    <section className="entry-form dashboard-section">
      <h2>Audit trail</h2>

      <div className="field-row">
        <div className="range-toggle">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={opt.value === mode ? "range-btn active" : "range-btn"}
              onClick={() => setMode(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <label>
          Anchor date
          <input type="date" value={anchor} onChange={(e) => setAnchor(e.target.value)} />
        </label>
        <label>
          Outlet
          <select value={outletId} onChange={(e) => setOutletId(e.target.value)}>
            <option value="">All outlets</option>
            {outlets.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          User
          <select value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">All users</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="hint">
        {from === to ? from : `${from} to ${to}`} — showing {entries.length} of {totalCount} entries
      </p>

      {loading ? (
        <p>Loading...</p>
      ) : entries.length === 0 ? (
        <p className="muted">No entries in this range.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Outlet</th>
              <th>Submitted by</th>
              <th>Summary</th>
              <th>Logged at</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={`${e.type}-${e.id}`}>
                <td>{e.date}</td>
                <td>{AUDIT_ENTRY_TYPE_LABELS[e.type]}</td>
                <td>{e.outletName}</td>
                <td>{e.submittedByName}</td>
                <td>{e.summary}</td>
                <td>{new Date(e.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
