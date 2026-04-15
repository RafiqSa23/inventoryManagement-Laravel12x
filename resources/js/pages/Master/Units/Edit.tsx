import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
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
import AppLayout from '@/layouts/app-layout';

interface Unit {
    id: number;
    name: string;
    abbreviation: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface UnitFormData {
    name: string;
    abbreviation: string;
    is_active: boolean;
}

interface Props {
    unit: Unit;
}

export default function UnitsEdit({ unit }: Props) {
    const { data, setData, put, processing, errors } = useForm<UnitFormData>({
        name: unit.name,
        abbreviation: unit.abbreviation,
        is_active: unit.is_active,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/units/${unit.id}`);
    };

    const handleInputChange = (
        field: keyof UnitFormData,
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
            <Head title="Edit Unit" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/units">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Unit</h1>
                        <p className="text-muted-foreground">
                            Update unit information
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <Card>
                            <form onSubmit={handleSubmit}>
                                <CardHeader>
                                    <CardTitle>Unit Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">
                                            Unit Name{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Example: Pieces, Box, Kilogram"
                                            className={
                                                errors.name
                                                    ? 'border-red-500'
                                                    : ''
                                            }
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="abbreviation">
                                            Abbreviation{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="abbreviation"
                                            value={data.abbreviation}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'abbreviation',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Example: Pcs, Box, Kg"
                                            maxLength={20}
                                            className={
                                                errors.abbreviation
                                                    ? 'border-red-500'
                                                    : ''
                                            }
                                        />
                                        {errors.abbreviation && (
                                            <p className="text-sm text-red-500">
                                                {errors.abbreviation}
                                            </p>
                                        )}
                                    </div>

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
                                            Active (unit can be used for items)
                                        </Label>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end space-x-2">
                                    <Button variant="outline" asChild>
                                        <Link href="/units">Cancel</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing
                                            ? 'Updating...'
                                            : 'Update Unit'}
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
                                        Unit ID
                                    </p>
                                    <p className="font-mono text-sm">
                                        #{unit.id}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Current Status
                                    </p>
                                    <Badge
                                        variant={
                                            unit.is_active
                                                ? 'default'
                                                : 'secondary'
                                        }
                                    >
                                        {unit.is_active ? 'Active' : 'Inactive'}
                                    </Badge>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Created At
                                    </p>
                                    <p className="text-sm">
                                        {formatDate(unit.created_at)}
                                    </p>
                                </div>
                                {unit.updated_at !== unit.created_at && (
                                    <div className="space-y-2">
                                        <p className="text-sm text-muted-foreground">
                                            Last Updated
                                        </p>
                                        <p className="text-sm">
                                            {formatDate(unit.updated_at)}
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
