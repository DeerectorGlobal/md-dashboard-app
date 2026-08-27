import { PLATFORM_CHANNELS } from "../types";
import { formatNaira } from "../lib/format";
import { selectOnFocus } from "../lib/dom";

export interface PlatformSalesDraft {
  whatsappAmount: string;
  instagramAmount: string;
  websiteAmount: string;
}

export const EMPTY_PLATFORM_SALES_DRAFT: PlatformSalesDraft = {
  whatsappAmount: "0",
  instagramAmount: "0",
  websiteAmount: "0",
};

interface Props {
  value: PlatformSalesDraft;
  onChange: (value: PlatformSalesDraft) => void;
  totalAmount: number;
}

function n(raw: string): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function PlatformSalesSection({ value, onChange, totalAmount }: Props) {
  function update(field: keyof PlatformSalesDraft, raw: string) {
    onChange({ ...value, [field]: raw });
  }

  const breakdownTotal = PLATFORM_CHANNELS.reduce((sum, c) => sum + n(value[c.key]), 0);
  const matchesTotal = Math.abs(breakdownTotal - totalAmount) < 0.01;

  return (
    <fieldset className="footfall-section">
      <legend>Platform performance — sales by channel</legend>

      <table className="visitor-table">
        <thead>
          <tr>
            <th>Channel</th>
            <th>Total sales value (₦)</th>
          </tr>
        </thead>
        <tbody>
          {PLATFORM_CHANNELS.map((c) => (
            <tr key={c.key}>
              <td>{c.label}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={value[c.key]}
                  onChange={(e) => update(c.key, e.target.value)}
                  onFocus={selectOnFocus}
                />
              </td>
            </tr>
          ))}
          <tr>
            <td>
              <strong>Total</strong>
            </td>
            <td>{formatNaira(breakdownTotal)}</td>
          </tr>
        </tbody>
      </table>

      {!matchesTotal && (
        <p className="error">
          Doesn't match total sales amount ({formatNaira(totalAmount)}) — adjust the breakdown before saving.
        </p>
      )}
    </fieldset>
  );
}
