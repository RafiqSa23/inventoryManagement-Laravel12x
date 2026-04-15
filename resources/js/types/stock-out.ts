export interface Customer {
    id: number;
    code: string;
    name: string;
}

export interface Item {
    id: number;
    code: string;
    name: string;
    current_stock: number;
    unit?: {
        id: number;
        name: string;
        abbreviation: string;
    };
}

export interface StockOutDetail {
    id: number;
    stock_out_id: number;
    item_id: number;
    quantity: number;
    selling_price: number;
    subtotal: number;
    notes: string | null;
    item?: Item;
}

export interface StockOut {
    id: number;
    transaction_number: string;
    transaction_date: string;
    customer_id: number | null;
    customer?: Customer;
    transaction_type: string;
    status: 'draft' | 'completed' | 'cancelled';
    notes: string | null;
    total_amount: number;
    created_by: number;
    createdBy?: { id: number; name: string };
    completed_by: number | null;
    completedBy?: { id: number; name: string };
    completed_at: string | null;
    created_at: string;
    updated_at: string;
    details?: StockOutDetail[];
}

export interface StockOutFormData {
    transaction_date: string;
    customer_id: string;
    transaction_type: string;
    notes: string;
    items: StockOutItemForm[];
}

export interface StockOutItemForm {
    item_id: number;
    quantity: number;
    selling_price: number;
    notes: string;
}

export interface StockOutsResponse {
    data: StockOut[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface StockOutFilters {
    search?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
}
