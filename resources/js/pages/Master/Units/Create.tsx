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
import AppLayout from '@/layouts/app-layout';

interface UnitFormData {
    name: string;
    abbreviation: string;
    is_active: boolean;
}

export default function UnitsCreate() {
    const { data, setData, post, processing, errors } = useForm<UnitFormData>({
        name: '',
        abbreviation: '',
        is_active: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/units');
    };

    const handleInputChange = (
        field: keyof UnitFormData,
        value: string | boolean,
    ) => {
        setData(field, value);
    };

    return (
        <AppLayout>
            <Head title="Create Unit" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/units">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Create Unit</h1>
                        <p className="text-muted-foreground">
                            Add a new unit for inventory items
                        </p>
                    </div>
                </div>

                <Card>
                    <form onSubmit={handleSubmit}>
                        <CardHeader>
                            <CardTitle>Unit Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Unit Name{' '}
                                    <span className="text-red-500">*</span>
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
                                        errors.name ? 'border-red-500' : ''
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
                                    <span className="text-red-500">*</span>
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
                                        handleInputChange('is_active', checked)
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
                                {processing ? 'Saving...' : 'Save Unit'}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}
