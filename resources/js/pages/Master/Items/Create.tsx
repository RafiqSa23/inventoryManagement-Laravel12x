import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { Category, Unit } from '@/types/item';

interface Props {
    categories: Category[];
    units: Unit[];
}

export default function ItemsCreate({ categories, units }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        category_id: '',
        unit_id: '',
        description: '',
        minimum_stock: 10,
        selling_price: 0,
        is_active: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/items');
    };

    const formatPrice = (value: number) => {
        return new Intl.NumberFormat('id-ID').format(value);
    };

    return (
        <AppLayout>
            <Head title="Create Item" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/items">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Create Item</h1>
                        <p className="text-muted-foreground">
                            Add a new item to inventory
                        </p>
                    </div>
                </div>

                <Card>
                    <form onSubmit={handleSubmit}>
                        <CardHeader>
                            <CardTitle>Item Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                {/* Code will be auto-generated */}

                                {/* Name */}
                                <div className="space-y-2">
                                    <Label htmlFor="name">
                                        Name{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder="Enter item name"
                                        className={
                                            errors.name ? 'border-red-500' : ''
                                        }
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-red-500">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                {/* Category */}
                                <div className="space-y-2">
                                    <Label htmlFor="category_id">
                                        Category{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <select
                                        id="category_id"
                                        value={data.category_id}
                                        onChange={(e) =>
                                            setData(
                                                'category_id',
                                                e.target.value,
                                            )
                                        }
                                        className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
                                            errors.category_id
                                                ? 'border-red-500'
                                                : ''
                                        }`}
                                    >
                                        <option value="">
                                            Select Category
                                        </option>
                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category_id && (
                                        <p className="text-sm text-red-500">
                                            {errors.category_id}
                                        </p>
                                    )}
                                </div>

                                {/* Unit */}
                                <div className="space-y-2">
                                    <Label htmlFor="unit_id">
                                        Unit{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <select
                                        id="unit_id"
                                        value={data.unit_id}
                                        onChange={(e) =>
                                            setData('unit_id', e.target.value)
                                        }
                                        className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
                                            errors.unit_id
                                                ? 'border-red-500'
                                                : ''
                                        }`}
                                    >
                                        <option value="">Select Unit</option>
                                        {units.map((unit) => (
                                            <option
                                                key={unit.id}
                                                value={unit.id}
                                            >
                                                {unit.name} ({unit.abbreviation}
                                                )
                                            </option>
                                        ))}
                                    </select>
                                    {errors.unit_id && (
                                        <p className="text-sm text-red-500">
                                            {errors.unit_id}
                                        </p>
                                    )}
                                </div>

                                {/* Minimum Stock */}
                                <div className="space-y-2">
                                    <Label htmlFor="minimum_stock">
                                        Minimum Stock{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="minimum_stock"
                                        type="number"
                                        min="0"
                                        value={data.minimum_stock}
                                        onChange={(e) =>
                                            setData(
                                                'minimum_stock',
                                                parseInt(e.target.value) || 0,
                                            )
                                        }
                                        className={
                                            errors.minimum_stock
                                                ? 'border-red-500'
                                                : ''
                                        }
                                    />
                                    {errors.minimum_stock && (
                                        <p className="text-sm text-red-500">
                                            {errors.minimum_stock}
                                        </p>
                                    )}
                                </div>

                                {/* Selling Price */}
                                <div className="space-y-2">
                                    <Label htmlFor="selling_price">
                                        Selling Price (Rp){' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="selling_price"
                                        type="number"
                                        min="0"
                                        step="100"
                                        value={data.selling_price}
                                        onChange={(e) =>
                                            setData(
                                                'selling_price',
                                                parseFloat(e.target.value) || 0,
                                            )
                                        }
                                        className={
                                            errors.selling_price
                                                ? 'border-red-500'
                                                : ''
                                        }
                                    />
                                    {errors.selling_price && (
                                        <p className="text-sm text-red-500">
                                            {errors.selling_price}
                                        </p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Format:{' '}
                                        {formatPrice(data.selling_price)}
                                    </p>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Enter item description (optional)"
                                    rows={4}
                                />
                            </div>

                            {/* Active Status */}
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) =>
                                        setData('is_active', checked)
                                    }
                                />
                                <Label htmlFor="is_active">
                                    Active (item can be used in transactions)
                                </Label>
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-end space-x-2">
                            <Button variant="outline" asChild>
                                <Link href="/items">Cancel</Link>
                            </Button>
                            <Button type="submit" disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? 'Saving...' : 'Save Item'}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}
