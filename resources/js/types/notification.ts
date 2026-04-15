export interface Notification {
    id: number;
    user_id: number;
    type: string;
    title: string;
    message: string;
    data: Record<string, any> | null;
    is_read: boolean;
    read_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface NotificationFilters {
    type?: string;
    status?: string;
    search?: string;
}

export interface NotificationsResponse {
    data: Notification[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}
