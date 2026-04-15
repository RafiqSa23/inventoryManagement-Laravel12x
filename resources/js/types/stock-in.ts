// Tipe untuk Stock In Detail
export interface StockInDetail {
    id: number;
    stock_in_id: number;
    item_id: number;
    quantity: number;
    purchase_price: number;
    subtotal: number;
    notes: string | null;
    created_at: string;
    updated_at: string;
    item?: {
        id: number;
        code: string;
        name: string;
        category_id: number;
        unit_id: number;
        current_stock: number;
        category?: { name: string };
        unit?: { name: string; abbreviation: string };
    };
}

// Tipe untuk Stock In
export interface StockIn {
    id: number;
    transaction_number: string;
    transaction_date: string;
    supplier_id: number | null;
    transaction_type: string;
    status: 'draft' | 'completed' | 'cancelled';
    notes: string | null;
    total_amount: number;
    created_by: number;
    completed_by: number | null;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    supplier?: {
        id: number;
        code: string;
        company_name: string;
    };
    createdBy?: {
        id: number;
        name: string;
    };
    completedBy?: {
        id: number;
        name: string;
    };
    details?: StockInDetail[];
}

// Tipe untuk Form Item
export interface StockInItemForm {
    item_id: number;
    quantity: number;
    purchase_price: number;
    notes: string;
}

// Tipe untuk Form Stock In
export interface StockInFormData {
    transaction_date: string;
    supplier_id: string | number;
    transaction_type: string;
    notes: string;
    items: StockInItemForm[];
}

// Tipe untuk Filter
export interface StockInFilters {
    search?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
}

// Tipe untuk Response
export interface StockInsResponse {
    data: StockIn[];
    current_page: number;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

// Tipe untuk Item Select
export interface ItemSelect {
    id: number;
    code: string;
    name: string;
    current_stock: number;
    unit?: {
        name: string;
        abbreviation: string;
    };
}
