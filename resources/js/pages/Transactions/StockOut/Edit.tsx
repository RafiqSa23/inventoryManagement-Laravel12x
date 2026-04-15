import { Head, useForm, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    Plus,
    Trash2,
    Package,
    AlertCircle,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';

interface Customer {
    id: number;
    code: string;
    name: string;
}

interface Item {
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

interface StockOutDetail {
    id: number;
    item_id: number;
    quantity: number;
    selling_price: number;
    notes: string | null;
    item?: Item;
}

interface StockOut {
    id: number;
    transaction_number: string;
    transaction_date: string;
    customer_id: number | null;
    customer?: Customer;
    transaction_type: string;
    status: string;
    notes: string | null;
    details: StockOutDetail[];
}

interface StockOutItemForm {
    item_id: number;
    quantity: number;
    selling_price: number;
    notes: string;
}

interface StockOutFormData {
    transaction_date: string;
    customer_id: string;
    transaction_type: string;
    notes: string;
    items: StockOutItemForm[];
}

interface Props {
    stockOut: StockOut;
    customers: Customer[];
    items: Item[];
}

export default function StockOutEdit({ stockOut, customers, items }: Props) {
    // Guard clause untuk menghindari error jika data undefined
    const safeStockOut = stockOut || {
        details: [],
        transaction_number: '',
        transaction_date: '',
        customer_id: null,
        transaction_type: 'sales',
        notes: '',
    };
    const safeCustomers = customers || [];
    const safeItems = items || [];

    // Inisialisasi form data dengan safe values
    const { data, setData, put, processing, errors } =
        useForm<StockOutFormData>({
            transaction_date:
                safeStockOut.transaction_date ||
                new Date().toISOString().split('T')[0],
            customer_id: safeStockOut.customer_id?.toString() || '',
            transaction_type: safeStockOut.transaction_type || 'sales',
            notes: safeStockOut.notes || '',
            items: (safeStockOut.details || []).map((detail) => ({
                item_id: detail.item_id,
                quantity: detail.quantity,
                selling_price: detail.selling_price,
                notes: detail.notes || '',
            })),
        });

    // Jika tidak ada items, tambahkan satu baris kosong
    const hasItems = data.items && data.items.length > 0;
    const itemsList = data.items || [];

    const handleAddItem = () => {
        setData('items', [
            ...itemsList,
            { item_id: 0, quantity: 0, selling_price: 0, notes: '' },
        ]);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = itemsList.filter((_, i) => i !== index);
        setData('items', newItems);
    };

    const handleItemChange = (
        index: number,
        field: keyof StockOutItemForm,
        value: string | number,
    ) => {
        const newItems = [...itemsList];
        newItems[index] = { ...newItems[index], [field]: value };
        setData('items', newItems);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const hasValidItem = itemsList.some(
            (item) =>
                item.item_id && item.quantity > 0 && item.selling_price > 0,
        );

        if (!hasValidItem) {
            Swal.fire(
                'Error',
                'Minimal satu item harus diisi dengan lengkap',
                'error',
            );
            return;
        }

        put(`/stock-out/${safeStockOut.id}`);
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const totalAmount = itemsList.reduce((sum, item) => {
        return sum + (item.quantity || 0) * (item.selling_price || 0);
    }, 0);

    return (
        <AppLayout>
            <Head
                title={`Edit Stock Out - ${safeStockOut.transaction_number || 'New'}`}
            />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/stock-out">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Stock Out</h1>
                        <p className="text-muted-foreground">
                            Transaction:{' '}
                            {safeStockOut.transaction_number ||
                                'New Transaction'}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main Form - 2 columns */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Transaction Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Transaction Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="transaction_date">
                                                Transaction Date{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>
                                            <Input
                                                id="transaction_date"
                                                type="date"
                                                value={data.transaction_date}
                                                onChange={(e) =>
                                                    setData(
                                                        'transaction_date',
                                                        e.target.value,
                                                    )
                                                }
                                                className={
                                                    errors.transaction_date
                                                        ? 'border-red-500'
                                                        : ''
                                                }
                                            />
                                            {errors.transaction_date && (
                                                <p className="text-sm text-red-500">
                                                    {errors.transaction_date}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="customer_id">
                                                Customer
                                            </Label>
                                            <select
                                                id="customer_id"
                                                value={data.customer_id}
                                                onChange={(e) =>
                                                    setData(
                                                        'customer_id',
                                                        e.target.value,
                                                    )
                                                }
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                            >
                                                <option value="">
                                                    Select Customer (Optional)
                                                </option>
                                                {safeCustomers.map(
                                                    (customer) => (
                                                        <option
                                                            key={customer.id}
                                                            value={customer.id}
                                                        >
                                                            {customer.code} -{' '}
                                                            {customer.name}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="transaction_type">
                                            Transaction Type{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <select
                                            id="transaction_type"
                                            value={data.transaction_type}
                                            onChange={(e) =>
                                                setData(
                                                    'transaction_type',
                                                    e.target.value,
                                                )
                                            }
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="sales">
                                                Sales (Penjualan)
                                            </option>
                                            <option value="return">
                                                Return (Retur)
                                            </option>
                                            <option value="adjustment">
                                                Adjustment (Penyesuaian)
                                            </option>
                                            <option value="other">
                                                Other (Lainnya)
                                            </option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="notes">Notes</Label>
                                        <Textarea
                                            id="notes"
                                            value={data.notes}
                                            onChange={(e) =>
                                                setData('notes', e.target.value)
                                            }
                                            placeholder="Additional notes..."
                                            rows={3}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Items Section */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Items</CardTitle>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleAddItem}
                                    >
                                        <Plus className="mr-2 h-4 w-4" /> Add
                                        Item
                                    </Button>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {safeItems.length === 0 && (
                                        <Alert>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>
                                                No items found. Please add items
                                                first in Master Data &gt; Items.
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    {itemsList.map((item, index) => (
                                        <div
                                            key={index}
                                            className="space-y-3 rounded-lg border p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-medium">
                                                    Item {index + 1}
                                                </h4>
                                                {itemsList.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleRemoveItem(
                                                                index,
                                                            )
                                                        }
                                                        className="text-red-500 hover:text-red-700"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>

                                            <div className="grid gap-3 md:grid-cols-12">
                                                {/* Item Select */}
                                                <div className="space-y-1 md:col-span-5">
                                                    <Label>
                                                        Item{' '}
                                                        <span className="text-red-500">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <select
                                                        value={
                                                            item.item_id || ''
                                                        }
                                                        onChange={(e) =>
                                                            handleItemChange(
                                                                index,
                                                                'item_id',
                                                                parseInt(
                                                                    e.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                                    >
                                                        <option value="">
                                                            Select Item
                                                        </option>
                                                        {safeItems.map((i) => (
                                                            <option
                                                                key={i.id}
                                                                value={i.id}
                                                            >
                                                                {i.code} -{' '}
                                                                {i.name} (Stok:{' '}
                                                                {
                                                                    i.current_stock
                                                                }{' '}
                                                                {i.unit
                                                                    ?.abbreviation ||
                                                                    ''}
                                                                )
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Quantity */}
                                                <div className="space-y-1 md:col-span-2">
                                                    <Label>
                                                        Quantity{' '}
                                                        <span className="text-red-500">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        value={
                                                            item.quantity || ''
                                                        }
                                                        onChange={(e) =>
                                                            handleItemChange(
                                                                index,
                                                                'quantity',
                                                                parseInt(
                                                                    e.target
                                                                        .value,
                                                                ) || 0,
                                                            )
                                                        }
                                                        placeholder="Qty"
                                                    />
                                                </div>

                                                {/* Selling Price */}
                                                <div className="space-y-1 md:col-span-3">
                                                    <Label>
                                                        Selling Price{' '}
                                                        <span className="text-red-500">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="1000"
                                                        value={
                                                            item.selling_price ||
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            handleItemChange(
                                                                index,
                                                                'selling_price',
                                                                parseFloat(
                                                                    e.target
                                                                        .value,
                                                                ) || 0,
                                                            )
                                                        }
                                                        placeholder="Price"
                                                    />
                                                </div>

                                                {/* Subtotal */}
                                                <div className="space-y-1 md:col-span-2">
                                                    <Label>Subtotal</Label>
                                                    <Input
                                                        type="text"
                                                        readOnly
                                                        value={formatCurrency(
                                                            (item.quantity ||
                                                                0) *
                                                                (item.selling_price ||
                                                                    0),
                                                        )}
                                                        className="bg-muted"
                                                    />
                                                </div>
                                            </div>

                                            {/* Item Notes */}
                                            <div className="space-y-1">
                                                <Label>Notes (Optional)</Label>
                                                <Input
                                                    placeholder="Item notes..."
                                                    value={item.notes}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            index,
                                                            'notes',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    {/* Total Amount */}
                                    {itemsList.length > 0 && (
                                        <div className="rounded-lg bg-muted p-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-lg font-semibold">
                                                    Total Amount:
                                                </span>
                                                <span className="text-xl font-bold text-green-600">
                                                    {formatCurrency(
                                                        totalAmount,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {itemsList.length === 0 &&
                                        safeItems.length > 0 && (
                                            <Alert>
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>
                                                    Click "Add Item" to add
                                                    items to this transaction.
                                                </AlertDescription>
                                            </Alert>
                                        )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar - 1 column */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                                        <Package className="mb-2 h-5 w-5" />
                                        <p className="font-medium">
                                            Transaction Status: Draft
                                        </p>
                                        <p className="mt-2 text-xs">
                                            Transaction number:{' '}
                                            <strong>
                                                {
                                                    safeStockOut.transaction_number
                                                }
                                            </strong>
                                        </p>
                                        <p className="mt-1 text-xs">
                                            Stock will be deducted after
                                            completing the transaction.
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                                        <AlertCircle className="mb-2 h-5 w-5" />
                                        <p className="font-medium">
                                            Important Notes:
                                        </p>
                                        <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
                                            <li>
                                                Stock validation will be done
                                                when completing
                                            </li>
                                            <li>
                                                You can edit draft transactions
                                                before completing
                                            </li>
                                            <li>
                                                Completed transactions cannot be
                                                edited or deleted
                                            </li>
                                            <li>
                                                Make sure stock is sufficient
                                                before completing
                                            </li>
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Transaction Summary */}
                            {itemsList.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>
                                            Transaction Summary
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Total Items:
                                            </span>
                                            <span className="font-medium">
                                                {itemsList.length}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Total Quantity:
                                            </span>
                                            <span className="font-medium">
                                                {itemsList.reduce(
                                                    (sum, item) =>
                                                        sum +
                                                        (item.quantity || 0),
                                                    0,
                                                )}
                                            </span>
                                        </div>
                                        <div className="mt-2 border-t pt-2">
                                            <div className="flex justify-between">
                                                <span className="font-semibold">
                                                    Grand Total:
                                                </span>
                                                <span className="text-lg font-bold text-green-600">
                                                    {formatCurrency(
                                                        totalAmount,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="mt-6 flex justify-end space-x-2">
                        <Button variant="outline" asChild>
                            <Link href="/stock-out">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Updating...' : 'Update Draft'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
