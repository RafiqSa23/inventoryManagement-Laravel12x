import { Head, useForm, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    Building2,
    User,
    Mail,
    Phone,
    MapPin,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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

interface Supplier {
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
}

interface SupplierFormData {
    company_name: string;
    contact_name: string;
    email: string;
    phone: string;
    address: string;
    is_active: boolean;
}

interface Props {
    supplier: Supplier;
}

export default function SuppliersEdit({ supplier }: Props) {
    const { data, setData, put, processing, errors } =
        useForm<SupplierFormData>({
            company_name: supplier.company_name,
            contact_name: supplier.contact_name || '',
            email: supplier.email || '',
            phone: supplier.phone || '',
            address: supplier.address || '',
            is_active: supplier.is_active,
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/suppliers/${supplier.id}`);
    };

    const handleInputChange = (
        field: keyof SupplierFormData,
        value: string | boolean,
    ) => {
        setData(field, value);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AppLayout>
            <Head title="Edit Supplier" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/suppliers">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Supplier</h1>
                        <p className="text-muted-foreground">
                            Update supplier information
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <Card>
                            <form onSubmit={handleSubmit}>
                                <CardHeader>
                                    <CardTitle>Supplier Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Code Display */}
                                    <div className="rounded-lg bg-muted p-3">
                                        <p className="text-sm text-muted-foreground">
                                            Supplier Code
                                        </p>
                                        <p className="font-mono text-lg font-medium">
                                            {supplier.code}
                                        </p>
                                    </div>

                                    {/* Company Name */}
                                    <div className="space-y-2">
                                        <Label htmlFor="company_name">
                                            Company Name{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <Building2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                id="company_name"
                                                value={data.company_name}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        'company_name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Enter company name"
                                                className={`pl-9 ${errors.company_name ? 'border-red-500' : ''}`}
                                            />
                                        </div>
                                        {errors.company_name && (
                                            <p className="text-sm text-red-500">
                                                {errors.company_name}
                                            </p>
                                        )}
                                    </div>

                                    {/* Contact Person */}
                                    <div className="space-y-2">
                                        <Label htmlFor="contact_name">
                                            Contact Person
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                id="contact_name"
                                                value={data.contact_name}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        'contact_name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Enter contact person name"
                                                className="pl-9"
                                            />
                                        </div>
                                    </div>

                                    {/* Email and Phone */}
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <div className="relative">
                                                <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    value={data.email}
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            'email',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="supplier@company.com"
                                                    className="pl-9"
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="text-sm text-red-500">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone</Label>
                                            <div className="relative">
                                                <Phone className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    id="phone"
                                                    value={data.phone}
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            'phone',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="+62 123 4567 890"
                                                    className="pl-9"
                                                />
                                            </div>
                                            {errors.phone && (
                                                <p className="text-sm text-red-500">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="space-y-2">
                                        <Label htmlFor="address">Address</Label>
                                        <div className="relative">
                                            <MapPin className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                                            <Textarea
                                                id="address"
                                                value={data.address}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        'address',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Enter complete address"
                                                className="min-h-[100px] pl-9"
                                            />
                                        </div>
                                    </div>

                                    {/* Active Status */}
                                    <div className="flex items-center space-x-2 pt-2">
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(checked) =>
                                                handleInputChange(
                                                    'is_active',
                                                    checked,
                                                )
                                            }
                                        />
                                        <Label htmlFor="is_active">
                                            Active (supplier can be used for
                                            stock in transactions)
                                        </Label>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end space-x-2">
                                    <Button variant="outline" asChild>
                                        <Link href="/suppliers">Cancel</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing
                                            ? 'Updating...'
                                            : 'Update Supplier'}
                                    </Button>
                                </CardFooter>
                            </form>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>System Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Supplier ID
                                    </p>
                                    <p className="font-mono text-sm">
                                        #{supplier.id}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Current Status
                                    </p>
                                    <Badge
                                        variant={
                                            supplier.is_active
                                                ? 'default'
                                                : 'secondary'
                                        }
                                    >
                                        {supplier.is_active
                                            ? 'Active'
                                            : 'Inactive'}
                                    </Badge>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Created At
                                    </p>
                                    <p className="text-sm">
                                        {formatDate(supplier.created_at)}
                                    </p>
                                </div>
                                {supplier.updated_at !==
                                    supplier.created_at && (
                                    <div className="space-y-2">
                                        <p className="text-sm text-muted-foreground">
                                            Last Updated
                                        </p>
                                        <p className="text-sm">
                                            {formatDate(supplier.updated_at)}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
