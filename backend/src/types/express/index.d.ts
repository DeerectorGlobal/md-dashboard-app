import { Role } from "@prisma/client";

export interface AuthUser {
  id: string;
  role: Role;
  outletId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
