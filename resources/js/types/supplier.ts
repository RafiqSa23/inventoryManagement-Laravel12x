// Tipe untuk Supplier
export interface Supplier {
    id: number;
    code: string;
    company_name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

// Tipe untuk Form Supplier
export interface SupplierFormData {
    company_name: string;
    contact_name: string;
    email: string;
    phone: string;
    address: string;
    is_active: boolean;
}

// Tipe untuk Filter Supplier
export interface SupplierFilters {
    search?: string;
    status?: string;
}
