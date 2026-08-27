import { Role } from "./types";

export function roleHomePath(role: Role): string {
  switch (role) {
    case "MD":
      return "/md";
    case "OUTLET_STAFF":
      return "/outlet";
    case "DISTRIBUTION_STAFF":
      return "/distribution";
    case "ADMIN":
      return "/admin";
  }
}
