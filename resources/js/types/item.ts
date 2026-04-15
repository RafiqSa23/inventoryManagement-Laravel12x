// Tipe untuk Category
export interface Category {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

// Tipe untuk Unit
export interface Unit {
    id: number;
    name: string;
    abbreviation: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

// Tipe untuk Item
export interface Item {
    id: number;
    code: string;
    name: string;
    category_id: number;
    unit_id: number;
    description: string | null;
    image_path: string | null;
    minimum_stock: number;
    current_stock: number;
    last_purchase_price: number;
    selling_price: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by?: {
        id: number;
        name: string;
    };
    updated_by?: {
        id: number;
        name: string;
    };
    category?: Category;
    unit?: Unit;
}

// Tipe untuk Form Create/Edit
export interface ItemFormData {
    name: string;
    category_id: string | number;
    unit_id: string | number;
    description: string;
    minimum_stock: number;
    selling_price: number;
    is_active: boolean;
}

// Tipe untuk Filter
export interface ItemFilters {
    search?: string;
    category_id?: string | number;
    status?: string;
    stock_status?: string;
}

// Tipe untuk Pagination
export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    links: PaginationLink[];
    path: string;
    per_page: number;
    to: number;
    total: number;
}

// Tipe untuk Response dari server
export interface ItemsResponse {
    data: Item[];
    links: PaginationLink[];
    meta: PaginationMeta;
}
