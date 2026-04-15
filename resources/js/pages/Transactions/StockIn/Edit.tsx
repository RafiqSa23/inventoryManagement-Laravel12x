import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowLeft, Save, Plus, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';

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

interface StockInDetail {
    id: number;
    item_id: number;
    quantity: number;
    purchase_price: number;
    notes: string | null;
    item?: Item;
}

interface StockIn {
    id: number;
    transaction_number: string;
    transaction_date: string;
    supplier_id: number | null;
    supplier?: Supplier;
    transaction_type: string;
    status: string;
    notes: string | null;
    details: StockInDetail[];
}

interface StockInItemForm {
    item_id: number;
    quantity: number;
    purchase_price: number;
    notes: string;
}

interface StockInFormData {
    transaction_date: string;
    supplier_id: string;
    transaction_type: string;
    notes: string;
    items: StockInItemForm[];
}

interface Props {
    stockIn: StockIn;
    suppliers: Supplier[];
    items: Item[];
}

export default function StockInEdit({ stockIn, suppliers, items }: Props) {
    const { data, setData, put, processing, errors } = useForm<StockInFormData>(
        {
            transaction_date: stockIn.transaction_date,
            supplier_id: stockIn.supplier_id?.toString() || '',
            transaction_type: stockIn.transaction_type,
            notes: stockIn.notes || '',
            items: stockIn.details.map((detail) => ({
                item_id: detail.item_id,
                quantity: detail.quantity,
                purchase_price: detail.purchase_price,
                notes: detail.notes || '',
            })),
        },
    );

    const handleAddItem = () => {
        setData('items', [
            ...data.items,
            { item_id: 0, quantity: 0, purchase_price: 0, notes: '' },
        ]);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = data.items.filter((_, i) => i !== index);
        setData('items', newItems);
    };

    const handleItemChange = (
        index: number,
        field: keyof StockInItemForm,
        value: string | number,
    ) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setData('items', newItems);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const hasValidItem = data.items.some(
            (item) =>
                item.item_id && item.quantity > 0 && item.purchase_price > 0,
        );

        if (!hasValidItem) {
            alert('Minimal satu item harus diisi dengan lengkap');
            return;
        }

        put(`/stock-in/${stockIn.id}`);
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const totalAmount = data.items.reduce((sum, item) => {
        return sum + (item.quantity || 0) * (item.purchase_price || 0);
    }, 0);

    return (
        <AppLayout>
            <Head title={`Edit Stock In - ${stockIn.transaction_number}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/stock-in">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Stock In</h1>
                        <p className="text-muted-foreground">
                            Transaction: {stockIn.transaction_number}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 lg:grid-cols-3">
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
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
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
                                                        {items.map((i) => (
                                                            <option
                                                                key={i.id}
                                                                value={i.id}
                                                            >
                                                                {i.code} -{' '}
                                                                {i.name} (Stok:{' '}
                                                                {
                                                                    i.current_stock
                                                                }
                                                                )
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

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
                                                    />
                                                </div>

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
                                                    />
                                                </div>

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
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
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
                                            You can edit draft transactions.
                                            Complete after verifying all items.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-2">
                        <Button variant="outline" asChild>
                            <Link href="/stock-in">Cancel</Link>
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
