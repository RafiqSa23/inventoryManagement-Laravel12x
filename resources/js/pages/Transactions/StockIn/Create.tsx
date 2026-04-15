import { Head, useForm, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    Plus,
    Trash2,
    Package,
    AlertCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';

// Tipe data
interface Supplier {
    id: number;
    code: string;
    company_name: string;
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

interface StockInItem {
    item_id: number;
    quantity: number;
    purchase_price: number;
    notes: string;
    item_name?: string;
    item_code?: string;
    subtotal?: number;
}

interface StockInFormData {
    transaction_date: string;
    supplier_id: string;
    transaction_type: string;
    notes: string;
    items: StockInItem[];
}

interface Props {
    suppliers: Supplier[];
    items?: Item[];
}

export default function StockInCreate({ suppliers, items = [] }: Props) {
    const [itemSearch, setItemSearch] = useState('');
    const [showItemDropdown, setShowItemDropdown] = useState<number | null>(
        null,
    );
    const [availableItems, setAvailableItems] = useState<Item[]>(items);

    const { data, setData, post, processing, errors } =
        useForm<StockInFormData>({
            transaction_date: new Date().toISOString().split('T')[0],
            supplier_id: '',
            transaction_type: 'purchase',
            notes: '',
            items: [{ item_id: 0, quantity: 0, purchase_price: 0, notes: '' }],
        });

    // Filter items based on search
    const getFilteredItems = (search: string) => {
        if (!search) return availableItems;
        return availableItems.filter(
            (item) =>
                item.code.toLowerCase().includes(search.toLowerCase()) ||
                item.name.toLowerCase().includes(search.toLowerCase()),
        );
    };

    // Add new item row
    const handleAddItem = () => {
        setData('items', [
            ...data.items,
            { item_id: 0, quantity: 0, purchase_price: 0, notes: '' },
        ]);
    };

    // Remove item row
    const handleRemoveItem = (index: number) => {
        const newItems = data.items.filter((_, i) => i !== index);
        setData('items', newItems);
    };

    // Update item field
    const handleItemChange = (
        index: number,
        field: keyof StockInItem,
        value: string | number,
    ) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };

        // If item_id changed, fetch item details
        if (field === 'item_id' && value) {
            const selectedItem = availableItems.find(
                (item) => item.id === Number(value),
            );
            if (selectedItem) {
                newItems[index].item_name = selectedItem.name;
                newItems[index].item_code = selectedItem.code;
            }
        }

        // Calculate subtotal
        if (field === 'quantity' || field === 'purchase_price') {
            const quantity =
                field === 'quantity' ? Number(value) : newItems[index].quantity;
            const price =
                field === 'purchase_price'
                    ? Number(value)
                    : newItems[index].purchase_price;
            newItems[index].subtotal = quantity * price;
        }

        setData('items', newItems);
    };

    // Calculate total amount
    const totalAmount = data.items.reduce((sum, item) => {
        const subtotal = (item.quantity || 0) * (item.purchase_price || 0);
        return sum + subtotal;
    }, 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate at least one item
        const hasValidItem = data.items.some(
            (item) =>
                item.item_id && item.quantity > 0 && item.purchase_price > 0,
        );

        if (!hasValidItem) {
            alert('Minimal satu item harus diisi dengan lengkap');
            return;
        }

        post('/stock-in');
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    return (
        <AppLayout>
            <Head title="Create Stock In" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/stock-in">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Create Stock In</h1>
                        <p className="text-muted-foreground">
                            Record incoming stock transaction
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
                                            <Label htmlFor="supplier_id">
                                                Supplier{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>
                                            <select
                                                id="supplier_id"
                                                value={data.supplier_id}
                                                onChange={(e) =>
                                                    setData(
                                                        'supplier_id',
                                                        e.target.value,
                                                    )
                                                }
                                                className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none ${
                                                    errors.supplier_id
                                                        ? 'border-red-500'
                                                        : ''
                                                }`}
                                            >
                                                <option value="">
                                                    Select Supplier
                                                </option>
                                                {suppliers.map((supplier) => (
                                                    <option
                                                        key={supplier.id}
                                                        value={supplier.id}
                                                    >
                                                        {supplier.code} -{' '}
                                                        {supplier.company_name}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.supplier_id && (
                                                <p className="text-sm text-red-500">
                                                    {errors.supplier_id}
                                                </p>
                                            )}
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
                                            <option value="purchase">
                                                Purchase (Pembelian)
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
                                    {data.items.map((item, index) => (
                                        <div
                                            key={index}
                                            className="space-y-3 rounded-lg border p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-medium">
                                                    Item {index + 1}
                                                </h4>
                                                {data.items.length > 1 && (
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
                                                        {availableItems.map(
                                                            (i) => (
                                                                <option
                                                                    key={i.id}
                                                                    value={i.id}
                                                                >
                                                                    {i.code} -{' '}
                                                                    {i.name}{' '}
                                                                    (Stok:{' '}
                                                                    {
                                                                        i.current_stock
                                                                    }{' '}
                                                                    {
                                                                        i.unit
                                                                            ?.abbreviation
                                                                    }
                                                                    )
                                                                </option>
                                                            ),
                                                        )}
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

                                                {/* Purchase Price */}
                                                <div className="space-y-1 md:col-span-3">
                                                    <Label>
                                                        Purchase Price{' '}
                                                        <span className="text-red-500">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="1000"
                                                        value={
                                                            item.purchase_price ||
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            handleItemChange(
                                                                index,
                                                                'purchase_price',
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
                                                                (item.purchase_price ||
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
                                    <div className="rounded-lg bg-muted p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-lg font-semibold">
                                                Total Amount:
                                            </span>
                                            <span className="text-xl font-bold text-green-600">
                                                {formatCurrency(totalAmount)}
                                            </span>
                                        </div>
                                    </div>

                                    {data.items.length === 0 && (
                                        <Alert>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>
                                                Click "Add Item" to add items to
                                                this transaction.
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
                                            Transaction number will be generated
                                            automatically after saving. Complete
                                            the transaction after verifying all
                                            items to update stock.
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                                        <AlertCircle className="mb-2 h-5 w-5" />
                                        <p className="font-medium">
                                            Important Notes:
                                        </p>
                                        <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
                                            <li>
                                                Stock will not be updated until
                                                transaction is Completed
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
                                                Purchase price will update
                                                item's last purchase price
                                            </li>
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Summary Card */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Transaction Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Total Items:
                                        </span>
                                        <span className="font-medium">
                                            {data.items.length}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Total Quantity:
                                        </span>
                                        <span className="font-medium">
                                            {data.items.reduce(
                                                (sum, item) =>
                                                    sum + (item.quantity || 0),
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
                                                {formatCurrency(totalAmount)}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="mt-6 flex justify-end space-x-2">
                        <Button variant="outline" asChild>
                            <Link href="/stock-in">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Saving...' : 'Save as Draft'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
