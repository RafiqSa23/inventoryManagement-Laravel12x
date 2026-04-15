import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowLeft, Save, User, Mail, Phone, MapPin } from 'lucide-react';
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

interface Customer {
    id: number;
    code: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface CustomerFormData {
    name: string;
    email: string;
    phone: string;
    address: string;
    is_active: boolean;
}

interface Props {
    customer: Customer;
}

export default function CustomersEdit({ customer }: Props) {
    const { data, setData, put, processing, errors } =
        useForm<CustomerFormData>({
            name: customer.name,
            email: customer.email || '',
            phone: customer.phone || '',
            address: customer.address || '',
            is_active: customer.is_active,
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/customers/${customer.id}`);
    };

    const handleInputChange = (
        field: keyof CustomerFormData,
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
            <Head title="Edit Customer" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/customers">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Customer</h1>
                        <p className="text-muted-foreground">
                            Update customer information
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <Card>
                            <form onSubmit={handleSubmit}>
                                <CardHeader>
                                    <CardTitle>Customer Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Code Display */}
                                    <div className="rounded-lg bg-muted p-3">
                                        <p className="text-sm text-muted-foreground">
                                            Customer Code
                                        </p>
                                        <p className="font-mono text-lg font-medium">
                                            {customer.code}
                                        </p>
                                    </div>

                                    {/* Name */}
                                    <div className="space-y-2">
                                        <Label htmlFor="name">
                                            Customer Name{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Enter customer name"
                                                className={`pl-9 ${errors.name ? 'border-red-500' : ''}`}
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="text-sm text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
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
                                                    placeholder="customer@email.com"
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
                                            Active (customer can be used for
                                            stock out transactions)
                                        </Label>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end space-x-2">
                                    <Button variant="outline" asChild>
                                        <Link href="/customers">Cancel</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing
                                            ? 'Updating...'
                                            : 'Update Customer'}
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
                                        Customer ID
                                    </p>
                                    <p className="font-mono text-sm">
                                        #{customer.id}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Current Status
                                    </p>
                                    <Badge
                                        variant={
                                            customer.is_active
                                                ? 'default'
                                                : 'secondary'
                                        }
                                    >
                                        {customer.is_active
                                            ? 'Active'
                                            : 'Inactive'}
                                    </Badge>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Created At
                                    </p>
                                    <p className="text-sm">
                                        {formatDate(customer.created_at)}
                                    </p>
                                </div>
                                {customer.updated_at !==
                                    customer.created_at && (
                                    <div className="space-y-2">
                                        <p className="text-sm text-muted-foreground">
                                            Last Updated
                                        </p>
                                        <p className="text-sm">
                                            {formatDate(customer.updated_at)}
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
