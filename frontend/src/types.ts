export type Role = "MD" | "OUTLET_STAFF" | "DISTRIBUTION_STAFF" | "ADMIN";

export type OutletType = "RETAIL" | "DIGITAL" | "DISTRIBUTION";

export interface Outlet {
  id: string;
  name: string;
  type: OutletType;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  monthlyTarget: number | null;
  outlet: Outlet | null;
}

export interface Visitor {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  company?: string;
}

export interface Footfall {
  totalWalkIns: number;
  totalBuyers: number;
  visitors: Visitor[];
}

export interface SalesEntry {
  id: string;
  outletId: string;
  submittedById: string;
  date: string;
  orders: number;
  totalAmount: number;
  createdAt: string;
}

export interface FootfallEntry {
  id: string;
  outletId: string;
  submittedById: string;
  date: string;
  totalWalkIns: number;
  totalBuyers: number;
  visitors: (Visitor & { id: string })[];
  createdAt: string;
}

export interface CallActivity {
  morningAttempt: number;
  morningSuccess: number;
  noonAttempt: number;
  noonSuccess: number;
  afternoonAttempt: number;
  afternoonSuccess: number;
}

export interface CallActivityEntry extends CallActivity {
  id: string;
  outletId: string;
  submittedById: string;
  date: string;
  createdAt: string;
}

export const CALL_PERIOD_TARGETS: { period: "morning" | "noon" | "afternoon"; label: string; target: number }[] = [
  { period: "morning", label: "Morning", target: 20 },
  { period: "noon", label: "Noon", target: 15 },
  { period: "afternoon", label: "Afternoon", target: 15 },
];

export interface PlatformSales {
  whatsappAmount: number;
  instagramAmount: number;
  websiteAmount: number;
}

export interface PlatformSalesEntry extends PlatformSales {
  id: string;
  outletId: string;
  submittedById: string;
  date: string;
  createdAt: string;
}

export const PLATFORM_CHANNELS: { key: keyof PlatformSales; label: string }[] = [
  { key: "whatsappAmount", label: "WhatsApp" },
  { key: "instagramAmount", label: "Instagram" },
  { key: "websiteAmount", label: "Website" },
];

export type ProductCategory = "BED" | "BATH" | "HOME_SCENT";

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "BED", label: "Bed" },
  { value: "BATH", label: "Bath" },
  { value: "HOME_SCENT", label: "Home Scent" },
];

export interface InventoryMovement {
  id: string;
  category: ProductCategory;
  quantity: number;
  destinationOutletId: string;
  destinationOutlet: { id: string; name: string };
  submittedById: string;
  date: string;
  createdAt: string;
}

export type TaskStatus = "NOT_STARTED" | "IN_PROGRESS" | "BLOCKED" | "DONE";

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "BLOCKED", label: "Blocked" },
  { value: "DONE", label: "Done" },
];

export interface AssignableUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  outlet: { id: string; name: string } | null;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  assignedTo: { id: string; name: string; email: string };
  createdBy: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface OutletSalesSummary {
  outletId: string;
  outletName: string;
  outletType: OutletType;
  totalAmount: number;
  orders: number;
  entryCount: number;
}

export interface DigitalAssociateSummary {
  userId: string;
  name: string;
  totalAmount: number;
  orders: number;
  target: number | null;
}

export interface SalesSummary {
  from: string;
  to: string;
  companyTotal: number;
  totalOrders: number;
  byOutlet: OutletSalesSummary[];
  byDigitalAssociate: DigitalAssociateSummary[];
}

export interface InventoryCategorySummary {
  category: ProductCategory;
  quantity: number;
}

export interface InventoryDestinationSummary {
  outletId: string;
  outletName: string;
  quantity: number;
}

export interface InventorySummary {
  from: string;
  to: string;
  totalQuantity: number;
  byCategory: InventoryCategorySummary[];
  byDestination: InventoryDestinationSummary[];
}

export type StaffRole = "OUTLET_STAFF" | "DISTRIBUTION_STAFF";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  outletId: string | null;
  outlet: { id: string; name: string; type: OutletType } | null;
  monthlyTarget: number | null;
  isActive: boolean;
  createdAt: string;
}

export type AuditEntryType = "SALES" | "FOOTFALL" | "INVENTORY_MOVEMENT" | "CALL_ACTIVITY" | "PLATFORM_SALES";

export const AUDIT_ENTRY_TYPE_LABELS: Record<AuditEntryType, string> = {
  SALES: "Sales",
  FOOTFALL: "Footfall",
  INVENTORY_MOVEMENT: "Inventory Movement",
  CALL_ACTIVITY: "Call Activity",
  PLATFORM_SALES: "Platform Sales",
};

export interface AuditEntry {
  type: AuditEntryType;
  id: string;
  date: string;
  createdAt: string;
  outletId: string;
  outletName: string;
  submittedById: string;
  submittedByName: string;
  summary: string;
}
