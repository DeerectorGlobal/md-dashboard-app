import { useEffect, useState } from "react";
import { fetchInventorySummary, fetchSalesSummary } from "../api/dashboard";
import { computeRange, RangeMode } from "../lib/dateRange";
import { formatNaira, todayIsoDate } from "../lib/format";
import { InventorySummary, PRODUCT_CATEGORIES, SalesSummary } from "../types";

const RANGE_OPTIONS: { value: RangeMode; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export function SalesInventoryDashboard() {
  const [mode, setMode] = useState<RangeMode>("day");
  const [anchor, setAnchor] = useState(todayIsoDate());
  const [sales, setSales] = useState<SalesSummary | null>(null);
  const [inventory, setInventory] = useState<InventorySummary | null>(null);
  const [loading, setLoading] = useState(true);

  const { from, to } = computeRange(anchor, mode);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchSalesSummary(from, to), fetchInventorySummary(from, to)])
      .then(([salesRes, inventoryRes]) => {
        setSales(salesRes);
        setInventory(inventoryRes);
      })
      .finally(() => setLoading(false));
  }, [from, to]);

  return (
    <section className="entry-form dashboard-section">
      <h2>Company overview</h2>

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
      </div>

      <p className="hint">
        {from === to ? from : `${from} to ${to}`}
      </p>

      {loading || !sales || !inventory ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="target-card">
            <div>
              <span className="muted">Company-wide sales</span>
              <strong>{formatNaira(sales.companyTotal)}</strong>
            </div>
            <div>
              <span className="muted">Total orders</span>
              <strong>{sales.totalOrders}</strong>
            </div>
            <div>
              <span className="muted">Items moved from distribution</span>
              <strong>{inventory.totalQuantity}</strong>
            </div>
          </div>

          <h3>Sales by outlet</h3>
          {sales.byOutlet.length === 0 ? (
            <p className="muted">No sales entries in this range.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Outlet</th>
                  <th>Orders</th>
                  <th>Total sales</th>
                </tr>
              </thead>
              <tbody>
                {sales.byOutlet.map((o) => (
                  <tr key={o.outletId}>
                    <td>{o.outletName}</td>
                    <td>{o.orders}</td>
                    <td>{formatNaira(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {sales.byDigitalAssociate.length > 0 && (
            <>
              <h3>Digital — by CS Associate</h3>
              <table>
                <thead>
                  <tr>
                    <th>Associate</th>
                    <th>Orders</th>
                    <th>Total sales</th>
                    <th>Target (range)</th>
                    <th>% Achievement</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.byDigitalAssociate.map((a) => (
                    <tr key={a.userId}>
                      <td>{a.name}</td>
                      <td>{a.orders}</td>
                      <td>{formatNaira(a.totalAmount)}</td>
                      <td>{a.target !== null ? formatNaira(a.target) : "-"}</td>
                      <td>{a.target ? `${((a.totalAmount / a.target) * 100).toFixed(1)}%` : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <h3>Inventory movement by category</h3>
          {inventory.byCategory.length === 0 ? (
            <p className="muted">No inventory movements in this range.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {inventory.byCategory.map((c) => (
                  <tr key={c.category}>
                    <td>{PRODUCT_CATEGORIES.find((p) => p.value === c.category)?.label ?? c.category}</td>
                    <td>{c.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h3>Inventory movement by destination</h3>
          {inventory.byDestination.length === 0 ? (
            <p className="muted">No inventory movements in this range.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Outlet</th>
                  <th>Quantity received</th>
                </tr>
              </thead>
              <tbody>
                {inventory.byDestination.map((d) => (
                  <tr key={d.outletId}>
                    <td>{d.outletName}</td>
                    <td>{d.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}
