import { FocusEvent } from "react";

export function selectOnFocus(e: FocusEvent<HTMLInputElement>): void {
  e.target.select();
}
