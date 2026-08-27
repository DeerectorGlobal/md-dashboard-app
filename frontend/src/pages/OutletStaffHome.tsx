import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "../components/DashboardShell";
import { FootfallSection } from "../components/FootfallSection";
import { CallActivitySection, CallActivityDraft, EMPTY_CALL_ACTIVITY_DRAFT } from "../components/CallActivitySection";
import {
  PlatformSalesSection,
  PlatformSalesDraft,
  EMPTY_PLATFORM_SALES_DRAFT,
} from "../components/PlatformSalesSection";
import { MyTasksSection } from "../components/MyTasksSection";
import { useAuth } from "../context/AuthContext";
import { createSalesEntry, fetchMySalesEntries } from "../api/salesEntries";
import { ApiError } from "../api/client";
import { formatNaira, todayIsoDate } from "../lib/format";
import { selectOnFocus } from "../lib/dom";
import {
  CallActivityEntry,
  CALL_PERIOD_TARGETS,
  FootfallEntry,
  PlatformSalesEntry,
  SalesEntry,
  Visitor,
} from "../types";

const DAILY_CALL_TARGET = CALL_PERIOD_TARGETS.reduce((sum, p) => sum + p.target, 0);

function n(raw: string): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function OutletStaffHome() {
  const { user } = useAuth();
  const isRetail = user?.outlet?.type === "RETAIL";
  const isDigital = user?.outlet?.type === "DIGITAL";

  const [date, setDate] = useState(todayIsoDate());
  const [orders, setOrders] = useState("0");
  const [totalAmount, setTotalAmount] = useState("0");
  const [totalWalkIns, setTotalWalkIns] = useState("0");
  const [totalBuyers, setTotalBuyers] = useState("0");
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [callActivity, setCallActivity] = useState<CallActivityDraft>(EMPTY_CALL_ACTIVITY_DRAFT);
  const [platformSales, setPlatformSales] = useState<PlatformSalesDraft>(EMPTY_PLATFORM_SALES_DRAFT);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [entries, setEntries] = useState<SalesEntry[]>([]);
  const [footfallHistory, setFootfallHistory] = useState<FootfallEntry[]>([]);
  const [callActivityHistory, setCallActivityHistory] = useState<CallActivityEntry[]>([]);
  const [platformSalesHistory, setPlatformSalesHistory] = useState<PlatformSalesEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  function loadHistory() {
    setLoadingHistory(true);
    fetchMySalesEntries()
      .then(({ entries, footfall, callActivity, platformSales }) => {
        setEntries(entries);
        setFootfallHistory(footfall);
        setCallActivityHistory(callActivity);
        setPlatformSalesHistory(platformSales);
      })
      .finally(() => setLoadingHistory(false));
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const dailyTarget = user?.monthlyTarget ? user.monthlyTarget / 28 : null;
  const totalAmountNum = n(totalAmount);
  const variance = dailyTarget !== null ? totalAmountNum - dailyTarget : null;
  const achievementPct = dailyTarget && dailyTarget > 0 ? (totalAmountNum / dailyTarget) * 100 : null;

  const platformBreakdownTotal = n(platformSales.whatsappAmount) + n(platformSales.instagramAmount) + n(platformSales.websiteAmount);
  const platformBreakdownMatches = Math.abs(platformBreakdownTotal - totalAmountNum) < 0.01;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      await createSalesEntry({
        date,
        orders: n(orders),
        totalAmount: totalAmountNum,
        footfall: isRetail ? { totalWalkIns: n(totalWalkIns), totalBuyers: n(totalBuyers), visitors } : undefined,
        callActivity: isDigital
          ? {
              morningAttempt: n(callActivity.morningAttempt),
              morningSuccess: n(callActivity.morningSuccess),
              noonAttempt: n(callActivity.noonAttempt),
              noonSuccess: n(callActivity.noonSuccess),
              afternoonAttempt: n(callActivity.afternoonAttempt),
              afternoonSuccess: n(callActivity.afternoonSuccess),
            }
          : undefined,
        platformSales: isDigital
          ? {
              whatsappAmount: n(platformSales.whatsappAmount),
              instagramAmount: n(platformSales.instagramAmount),
              websiteAmount: n(platformSales.websiteAmount),
            }
          : undefined,
      });
      setSuccess(`Entry for ${date} saved.`);
      setOrders("0");
      setTotalAmount("0");
      setTotalWalkIns("0");
      setTotalBuyers("0");
      setVisitors([]);
      setCallActivity(EMPTY_CALL_ACTIVITY_DRAFT);
      setPlatformSales(EMPTY_PLATFORM_SALES_DRAFT);
      loadHistory();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save entry");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell title="Outlet Staff">
      {isDigital && user?.monthlyTarget && (
        <div className="target-card">
          <div>
            <span className="muted">Monthly target</span>
            <strong>{formatNaira(user.monthlyTarget)}</strong>
          </div>
          <div>
            <span className="muted">Daily target</span>
            <strong>{formatNaira(user.monthlyTarget / 28)}</strong>
          </div>
        </div>
      )}

      <form className="entry-form" onSubmit={handleSubmit}>
        <h2>Daily sales entry</h2>

        <div className="field-row">
          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>
            Number of orders
            <input
              type="number"
              min={0}
              value={orders}
              onChange={(e) => setOrders(e.target.value)}
              onFocus={selectOnFocus}
              required
            />
          </label>
          <label>
            Total sales amount (₦)
            <input
              type="number"
              min={0}
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              onFocus={selectOnFocus}
              required
            />
          </label>
        </div>

        {isDigital && variance !== null && achievementPct !== null && (
          <p className="hint">
            Variance: {formatNaira(variance)} &middot; {achievementPct.toFixed(1)}% of today's target
          </p>
        )}

        {isRetail && (
          <FootfallSection
            totalWalkIns={totalWalkIns}
            totalBuyers={totalBuyers}
            visitors={visitors}
            onTotalWalkInsChange={setTotalWalkIns}
            onTotalBuyersChange={setTotalBuyers}
            onVisitorsChange={setVisitors}
          />
        )}

        {isDigital && (
          <PlatformSalesSection value={platformSales} onChange={setPlatformSales} totalAmount={totalAmountNum} />
        )}

        {isDigital && <CallActivitySection value={callActivity} onChange={setCallActivity} />}

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <button type="submit" disabled={submitting || (isDigital && !platformBreakdownMatches)}>
          {submitting ? "Saving..." : "Save entry"}
        </button>
      </form>

      <section className="history">
        <h2>Recent submissions</h2>
        {loadingHistory ? (
          <p>Loading...</p>
        ) : entries.length === 0 ? (
          <p className="muted">No entries yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Orders</th>
                <th>Total sales</th>
                {isRetail && <th>Walk-ins</th>}
                {isDigital && <th>Variance</th>}
                {isDigital && <th>By channel (WA / IG / Web)</th>}
                {isDigital && <th>Calls (success/target)</th>}
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const footfall = footfallHistory.find((f) => f.date === entry.date);
                const calls = callActivityHistory.find((c) => c.date === entry.date);
                const platforms = platformSalesHistory.find((p) => p.date === entry.date);
                const entryVariance = dailyTarget !== null ? entry.totalAmount - dailyTarget : null;
                const callsSuccess = calls
                  ? calls.morningSuccess + calls.noonSuccess + calls.afternoonSuccess
                  : null;
                return (
                  <tr key={entry.id}>
                    <td>{entry.date.slice(0, 10)}</td>
                    <td>{entry.orders}</td>
                    <td>{formatNaira(entry.totalAmount)}</td>
                    {isRetail && <td>{footfall ? footfall.totalWalkIns : "-"}</td>}
                    {isDigital && <td>{entryVariance !== null ? formatNaira(entryVariance) : "-"}</td>}
                    {isDigital && (
                      <td>
                        {platforms
                          ? `${formatNaira(platforms.whatsappAmount)} / ${formatNaira(platforms.instagramAmount)} / ${formatNaira(platforms.websiteAmount)}`
                          : "-"}
                      </td>
                    )}
                    {isDigital && (
                      <td>{callsSuccess !== null ? `${callsSuccess}/${DAILY_CALL_TARGET}` : "-"}</td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <MyTasksSection />
    </DashboardShell>
  );
}
