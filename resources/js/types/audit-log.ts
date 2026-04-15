export interface User {
    id: number;
    name: string;
    email: string;
}

export interface AuditLog {
    id: number;
    user_id: number | null;
    user?: User;
    action: string;
    module: string;
    record_id: number | null;
    old_values: Record<string, any> | null;
    new_values: Record<string, any> | null;
    ip_address: string | null;
    user_agent: string | null;
    created_at: string;
    updated_at: string;
}

export interface AuditLogFilters {
    search?: string;
    module?: string;
    action?: string;
    user_id?: string;
    date_from?: string;
    date_to?: string;
}

export interface AuditLogsResponse {
    data: AuditLog[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}
