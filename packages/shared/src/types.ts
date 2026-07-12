import { requestStatuses, roles, riskLevels } from "./constants";

export type RequestStatus = (typeof requestStatuses)[number];
export type Role = (typeof roles)[number];
export type RiskLevel = (typeof riskLevels)[number];

export interface Profile {
  id: string;
  fullName: string;
  phone: string | null;
  postcode: string | null;
  role: Role;
  createdAt: string;
}

export interface ErrandRequest {
  id: string;
  customerId: string | null;
  trackingCode: string;
  customerName: string;
  customerPhone: string | null;
  requestType: string;
  pickupLocation: string;
  dropoffLocation: string;
  postcode: string;
  itemList: string;
  preferredTimeWindow: string;
  customerNotes: string | null;
  status: RequestStatus;
  riskLevel: RiskLevel;
  adminNotes: string | null;
  runnerId: string | null;
  runnerName: string | null;
  createdAt: string;
  updatedAt: string;
}
