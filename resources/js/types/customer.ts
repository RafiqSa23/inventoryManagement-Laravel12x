// Tipe untuk Customer
export interface Customer {
    id: number;
    code: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

// Tipe untuk Form Customer
export interface CustomerFormData {
    name: string;
    email: string;
    phone: string;
    address: string;
    is_active: boolean;
}

// Tipe untuk Filter Customer
export interface CustomerFilters {
    search?: string;
    status?: string;
}
