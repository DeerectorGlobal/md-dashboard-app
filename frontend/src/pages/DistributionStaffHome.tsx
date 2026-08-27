import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "../components/DashboardShell";
import { MyTasksSection } from "../components/MyTasksSection";
import { createInventoryMovement, fetchMyInventoryMovements } from "../api/inventoryMovements";
import { fetchOutlets } from "../api/outlets";
import { ApiError } from "../api/client";
import { todayIsoDate } from "../lib/format";
import { selectOnFocus } from "../lib/dom";
import { InventoryMovement, Outlet, PRODUCT_CATEGORIES, ProductCategory } from "../types";

export function DistributionStaffHome() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [date, setDate] = useState(todayIsoDate());
  const [category, setCategory] = useState<ProductCategory>("BED");
  const [quantity, setQuantity] = useState("0");
  const [destinationOutletId, setDestinationOutletId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetchOutlets().then(({ outlets }) => {
      const retailOutlets = outlets.filter((o) => o.type === "RETAIL");
      setOutlets(retailOutlets);
      setDestinationOutletId((current) => current || retailOutlets[0]?.id || "");
    });
    loadHistory();
  }, []);

  function loadHistory() {
    setLoadingHistory(true);
    fetchMyInventoryMovements()
      .then(({ movements }) => setMovements(movements))
      .finally(() => setLoadingHistory(false));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const quantityNum = Number(quantity) || 0;
      await createInventoryMovement({ date, category, quantity: quantityNum, destinationOutletId });
      const outletName = outlets.find((o) => o.id === destinationOutletId)?.name ?? "outlet";
      const categoryLabel = PRODUCT_CATEGORIES.find((c) => c.value === category)?.label ?? category;
      setSuccess(`Logged ${quantityNum} ${categoryLabel} item(s) to ${outletName}.`);
      setQuantity("0");
      loadHistory();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save movement");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell title="Distribution Staff">
      <form className="entry-form" onSubmit={handleSubmit}>
        <h2>Log inventory movement</h2>

        <div className="field-row">
          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              onFocus={selectOnFocus}
              required
            />
          </label>
          <label>
            Destination outlet
            <select value={destinationOutletId} onChange={(e) => setDestinationOutletId(e.target.value)}>
              {outlets.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <button type="submit" disabled={submitting || !destinationOutletId}>
          {submitting ? "Saving..." : "Log movement"}
        </button>
      </form>

      <section className="history">
        <h2>Recent movements</h2>
        {loadingHistory ? (
          <p>Loading...</p>
        ) : movements.length === 0 ? (
          <p className="muted">No movements logged yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Destination</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id}>
                  <td>{m.date.slice(0, 10)}</td>
                  <td>{PRODUCT_CATEGORIES.find((c) => c.value === m.category)?.label ?? m.category}</td>
                  <td>{m.quantity}</td>
                  <td>{m.destinationOutlet.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <MyTasksSection />
    </DashboardShell>
  );
}
