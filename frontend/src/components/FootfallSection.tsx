import { Visitor } from "../types";
import { selectOnFocus } from "../lib/dom";

interface Props {
  totalWalkIns: string;
  totalBuyers: string;
  visitors: Visitor[];
  onTotalWalkInsChange: (value: string) => void;
  onTotalBuyersChange: (value: string) => void;
  onVisitorsChange: (visitors: Visitor[]) => void;
}

const EMPTY_VISITOR: Visitor = { name: "", phone: "", email: "", address: "", company: "" };

export function FootfallSection({
  totalWalkIns,
  totalBuyers,
  visitors,
  onTotalWalkInsChange,
  onTotalBuyersChange,
  onVisitorsChange,
}: Props) {
  function updateVisitor(index: number, field: keyof Visitor, value: string) {
    const next = visitors.slice();
    next[index] = { ...next[index], [field]: value };
    onVisitorsChange(next);
  }

  function addVisitorRow() {
    onVisitorsChange([...visitors, { ...EMPTY_VISITOR }]);
  }

  function removeVisitorRow(index: number) {
    onVisitorsChange(visitors.filter((_, i) => i !== index));
  }

  return (
    <fieldset className="footfall-section">
      <legend>Footfall</legend>

      <div className="field-row">
        <label>
          Total walk-ins
          <input
            type="number"
            min={0}
            value={totalWalkIns}
            onChange={(e) => onTotalWalkInsChange(e.target.value)}
            onFocus={selectOnFocus}
            required
          />
        </label>
        <label>
          Walk-ins that bought
          <input
            type="number"
            min={0}
            max={totalWalkIns}
            value={totalBuyers}
            onChange={(e) => onTotalBuyersChange(e.target.value)}
            onFocus={selectOnFocus}
            required
          />
        </label>
      </div>

      <p className="hint">Optional: log visitor contact details below.</p>

      <table className="visitor-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Address</th>
            <th>Business / Company</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {visitors.map((visitor, index) => (
            <tr key={index}>
              <td>
                <input value={visitor.name ?? ""} onChange={(e) => updateVisitor(index, "name", e.target.value)} />
              </td>
              <td>
                <input value={visitor.phone ?? ""} onChange={(e) => updateVisitor(index, "phone", e.target.value)} />
              </td>
              <td>
                <input value={visitor.email ?? ""} onChange={(e) => updateVisitor(index, "email", e.target.value)} />
              </td>
              <td>
                <input
                  value={visitor.address ?? ""}
                  onChange={(e) => updateVisitor(index, "address", e.target.value)}
                />
              </td>
              <td>
                <input
                  value={visitor.company ?? ""}
                  onChange={(e) => updateVisitor(index, "company", e.target.value)}
                />
              </td>
              <td>
                <button type="button" onClick={() => removeVisitorRow(index)} aria-label="Remove row">
                  &times;
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" onClick={addVisitorRow} className="secondary">
        + Add visitor
      </button>
    </fieldset>
  );
}
