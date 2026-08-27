import { CALL_PERIOD_TARGETS } from "../types";
import { selectOnFocus } from "../lib/dom";

export interface CallActivityDraft {
  morningAttempt: string;
  morningSuccess: string;
  noonAttempt: string;
  noonSuccess: string;
  afternoonAttempt: string;
  afternoonSuccess: string;
}

export const EMPTY_CALL_ACTIVITY_DRAFT: CallActivityDraft = {
  morningAttempt: "0",
  morningSuccess: "0",
  noonAttempt: "0",
  noonSuccess: "0",
  afternoonAttempt: "0",
  afternoonSuccess: "0",
};

interface Props {
  value: CallActivityDraft;
  onChange: (value: CallActivityDraft) => void;
}

const DAILY_CALL_TARGET = CALL_PERIOD_TARGETS.reduce((sum, p) => sum + p.target, 0);

function n(raw: string): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Success beyond a period's target rolls forward and reduces the next period's
 * effective target (down to a floor of 0); falling short rolls forward too and
 * raises the next period's target — carried as a running (unfloored) cumulative
 * target-minus-success balance, floored only where displayed.
 */
function computeCascadedPeriods(value: CallActivityDraft) {
  let cumulativeBalance = 0;
  return CALL_PERIOD_TARGETS.map((p) => {
    const successField = `${p.period}Success` as keyof CallActivityDraft;
    const success = n(value[successField]);
    const effectiveTarget = Math.max(0, p.target + cumulativeBalance);
    cumulativeBalance = cumulativeBalance + p.target - success;
    const variance = Math.max(0, cumulativeBalance);
    return { ...p, successField, success, effectiveTarget, variance, balance: cumulativeBalance };
  });
}

// balance < 0 means they're net ahead of target (surplus, green); > 0 means behind (shortfall, red).
function varianceClass(balance: number): string {
  if (balance < 0) return "variance-green";
  if (balance > 0) return "variance-red";
  return "";
}

export function CallActivitySection({ value, onChange }: Props) {
  function update(field: keyof CallActivityDraft, raw: string) {
    onChange({ ...value, [field]: raw });
  }

  const periods = computeCascadedPeriods(value);
  const totalAttempt = n(value.morningAttempt) + n(value.noonAttempt) + n(value.afternoonAttempt);
  const totalSuccess = n(value.morningSuccess) + n(value.noonSuccess) + n(value.afternoonSuccess);
  const totalBalance = DAILY_CALL_TARGET - totalSuccess;
  const totalVariance = Math.max(0, totalBalance);

  return (
    <fieldset className="footfall-section">
      <legend>Call activity (daily target: {DAILY_CALL_TARGET} calls)</legend>

      <table className="visitor-table">
        <thead>
          <tr>
            <th>Period</th>
            <th>Target</th>
            <th>Attempt</th>
            <th>Success</th>
            <th>Variance (Target - Success)</th>
          </tr>
        </thead>
        <tbody>
          {periods.map((p) => {
            const attemptField = `${p.period}Attempt` as keyof CallActivityDraft;
            return (
              <tr key={p.period}>
                <td>{p.label}</td>
                <td>{p.effectiveTarget}</td>
                <td>
                  <input
                    type="number"
                    min={0}
                    value={value[attemptField]}
                    onChange={(e) => update(attemptField, e.target.value)}
                    onFocus={selectOnFocus}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min={0}
                    value={value[p.successField]}
                    onChange={(e) => update(p.successField, e.target.value)}
                    onFocus={selectOnFocus}
                  />
                </td>
                <td className={varianceClass(p.balance)}>{p.variance}</td>
              </tr>
            );
          })}
          <tr>
            <td>
              <strong>Total</strong>
            </td>
            <td>{DAILY_CALL_TARGET}</td>
            <td>{totalAttempt}</td>
            <td>{totalSuccess}</td>
            <td className={varianceClass(totalBalance)}>{totalVariance}</td>
          </tr>
        </tbody>
      </table>
    </fieldset>
  );
}
