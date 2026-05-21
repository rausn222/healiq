// Simplified Notification Type (from API)

import { ApiNotification } from "@/controllers/useNotifications";

export interface CBUPayload {
    cbu_code: string;
    brand: string;
    status: string;
    business_group: string;
}

export interface BulkPayload {
    cbus: CBUPayload[];
    batch_id: string;
    cbu_count: number;
    new_planner_email: string;
    old_planner_email?: string;
}

export interface SimpleNotification extends ApiNotification {
    // Extends ApiNotification which now includes category and payload
}
// Category config 

export type Category = "all" | "lifecycle" | "bulk" | "assignment" | "finance";