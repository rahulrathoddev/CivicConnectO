export type UserRole = "CITIZEN" | "ADMIN";

export type ComplaintCategory =
  | "Road and pothole problems"
  | "Garbage management"
  | "Water supply issues"
  | "Drainage problems"
  | "Streetlight problems"
  | "Other civic issues";

export type ComplaintPriority = "Low" | "Medium" | "High";

export type ComplaintStatus = "Pending" | "In Progress" | "Resolved";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface StatusHistoryItem {
  id: string;
  complaintId: string;
  status: ComplaintStatus;
  remarks: string | null;
  updatedBy: string;
  createdAt: string;
}

export interface ComplaintItem {
  id: string;
  title: string;
  category: ComplaintCategory;
  location: string;
  description: string;
  imageUrl: string | null;
  incidentDate: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  adminRemarks: string | null;
  aiAssisted: boolean;
  userId: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  statusHistory?: StatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AiImproveResponse {
  title: string;
  category: ComplaintCategory;
  description: string;
  priority: ComplaintPriority;
  summaryNote?: string;
}
