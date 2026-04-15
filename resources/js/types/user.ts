export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff' | 'manager';
    is_active: boolean;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    stock_ins_count?: number;
    stock_outs_count?: number;
}

export interface UserFormData {
    name: string;
    email: string;
    password?: string;
    password_confirmation?: string;
    role: string;
    is_active: boolean;
}

export interface UserFilters {
    search?: string;
    role?: string;
    status?: string;
}

export interface UsersResponse {
    data: User[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}
