import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, InfoIcon } from 'lucide-react';
import type { FormEventHandler } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';

interface CreateProps {
    errors?: Record<string, string>;
}

export default function Create({ errors = {} }: CreateProps) {
    const { data, setData, post, processing, reset } = useForm({
        name: '',
        description: '',
        is_active: true,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/categories', {
            preserveScroll: true,
            onSuccess: () => {
                reset('name', 'description');
            },
        });
    };

    return (
        <AppLayout>
            <Head title="Tambah Kategori" />

            <div className="flex flex-1 flex-col gap-6 p-6 pt-4">
                {/* Breadcrumb Navigation */}
                <nav className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Link
                        href="/dashboard"
                        className="transition-colors hover:text-foreground"
                    >
                        Dashboard
                    </Link>
                    <span>/</span>
                    <Link
                        href="/categories"
                        className="transition-colors hover:text-foreground"
                    >
                        Categories
                    </Link>
                    <span>/</span>
                    <span className="font-medium text-foreground">Add New</span>
                </nav>

                {/* Header dengan Tombol Kembali */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Add New Category
                        </h1>
                        <p className="text-muted-foreground">
                            Create categories to group inventory items
                        </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/categories">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            return
                        </Link>
                    </Button>
                </div>

                {/* Form Card */}
                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Category Information</CardTitle>
                            <CardDescription>
                                Fill in the category information completely and
                                correctly
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            {/* Nama Kategori */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="name"
                                    className="flex items-center gap-1"
                                >
                                    Category Name
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="Example: Elektronik, ATK, Furniture"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    disabled={processing}
                                    className={
                                        errors.name
                                            ? 'border-destructive ring-destructive/20'
                                            : ''
                                    }
                                    autoFocus
                                />
                                {errors.name ? (
                                    <p className="text-sm text-destructive">
                                        {errors.name}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Category names must be unique and cannot
                                        be the same as existing ones.
                                    </p>
                                )}
                            </div>

                            {/* Deskripsi */}
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Explain what this category is used for..."
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    disabled={processing}
                                    rows={4}
                                    className={
                                        errors.description
                                            ? 'border-destructive ring-destructive/20'
                                            : ''
                                    }
                                />
                                {errors.description ? (
                                    <p className="text-sm text-destructive">
                                        {errors.description}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Optional description, maximum 1000
                                        characters
                                    </p>
                                )}
                            </div>

                            {/* Status Active */}
                            <div className="flex items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                    <Label
                                        htmlFor="is_active"
                                        className="text-base font-medium"
                                    >
                                        Active Status
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Disable if the category is not to be
                                        used in transactions
                                    </p>
                                </div>
                                <Switch
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) =>
                                        setData('is_active', checked)
                                    }
                                    disabled={processing}
                                />
                            </div>

                            {/* Preview Card */}
                            {data.name && (
                                <div className="rounded-lg border bg-muted/50 p-4">
                                    <h4 className="mb-3 flex items-center gap-2 text-sm font-medium">
                                        <InfoIcon className="h-4 w-4 text-muted-foreground" />
                                        Category Preview
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium">
                                                Name:
                                            </span>
                                            <span className="text-sm">
                                                {data.name}
                                            </span>
                                            {data.is_active ? (
                                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-400">
                                                    Inactive
                                                </span>
                                            )}
                                        </div>
                                        {data.description && (
                                            <div className="flex gap-2">
                                                <span className="text-sm font-medium">
                                                    Description:
                                                </span>
                                                <p className="text-sm text-muted-foreground">
                                                    {data.description}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>

                        <CardFooter className="flex justify-between border-t px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.history.back()}
                                disabled={processing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="min-w-[120px]"
                            >
                                {processing ? (
                                    <>
                                        <span className="mr-2 animate-spin">
                                            ⏳
                                        </span>
                                        Save...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Category
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>

                    {/* Tips Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                💡 Tips Pengisian
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                                <li>
                                    Gunakan nama yang jelas dan mudah dipahami
                                    oleh semua staff
                                </li>
                                <li>
                                    Contoh kategori yang baik: Elektronik, ATK
                                    (Alat Tulis Kantor), Furniture, Sembako
                                </li>
                                <li>
                                    Kategori yang tidak aktif tidak akan muncul
                                    di pilihan saat transaksi
                                </li>
                                <li>
                                    Deskripsi membantu staff memahami jenis
                                    barang yang termasuk dalam kategori ini
                                </li>
                                <li>
                                    Setelah tersimpan, kategori dapat diedit
                                    atau dinonaktifkan kembali
                                </li>
                            </ul>
                        </CardContent>
                    </Card>

                    {/* Alert Info */}
                    <Alert>
                        <InfoIcon className="h-4 w-4" />
                        <AlertTitle>Informasi</AlertTitle>
                        <AlertDescription>
                            Kategori yang sudah dibuat dapat digunakan untuk
                            mengelompokkan barang. Pastikan penamaan konsisten
                            untuk memudahkan pencarian nantinya.
                        </AlertDescription>
                    </Alert>
                </form>
            </div>
        </AppLayout>
    );
}
