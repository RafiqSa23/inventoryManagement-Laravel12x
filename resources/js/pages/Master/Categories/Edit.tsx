// resources/js/Pages/Master/Categories/Edit.tsx
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import type { FormEventHandler } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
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
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

interface Category {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by?: {
        id: number;
        name: string;
    };
    updated_by?: {
        id: number;
        name: string;
    };
}

interface EditProps {
    category: Category;
    errors?: Record<string, string>;
}

export default function Edit({ category, errors = {} }: EditProps) {
    const { props } = usePage();
    const flash = (props as any).flash || {};

    const {
        data,
        setData,
        put,
        processing,
        errors: formErrors,
    } = useForm({
        name: category.name || '',
        description: category.description || '',
        is_active: category.is_active ?? true,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(`/categories/${category.id}`, {
            preserveScroll: true,
        });
    };

    // Format tanggal untuk display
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
            <Head title={`Edit Kategori: ${category.name}`} />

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
                        Kategori
                    </Link>
                    <span>/</span>
                    <span className="font-medium text-foreground">
                        Edit: {category.name}
                    </span>
                </nav>

                {/* Header dengan Tombol Kembali */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Edit Kategori
                        </h1>
                        <p className="text-muted-foreground">
                            Ubah informasi kategori yang sudah ada
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/categories">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Flash Message */}
                {flash.success && (
                    <Alert className="border-green-500 bg-green-50 dark:bg-green-950/20">
                        <AlertCircle className="h-4 w-4 text-green-600" />
                        <AlertTitle className="text-green-600">
                            Sukses!
                        </AlertTitle>
                        <AlertDescription className="text-green-600">
                            {flash.success}
                        </AlertDescription>
                    </Alert>
                )}

                {flash.error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error!</AlertTitle>
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}

                {/* Form Card */}
                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Informasi Kategori</CardTitle>
                                    <CardDescription>
                                        Edit informasi kategori dengan lengkap
                                        dan benar
                                    </CardDescription>
                                </div>
                                <Badge
                                    variant={
                                        category.is_active
                                            ? 'default'
                                            : 'secondary'
                                    }
                                >
                                    {category.is_active
                                        ? 'Aktif'
                                        : 'Tidak Aktif'}
                                </Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            {/* Info Metadata */}
                            <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground">
                                        ID Kategori:
                                    </span>
                                    <span className="ml-2 font-mono font-medium">
                                        {category.id}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        Dibuat:
                                    </span>
                                    <span className="ml-2">
                                        {formatDate(category.created_at)}
                                        {category.created_by && (
                                            <span className="text-muted-foreground">
                                                {' '}
                                                oleh {category.created_by.name}
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        Terakhir diupdate:
                                    </span>
                                    <span className="ml-2">
                                        {formatDate(category.updated_at)}
                                        {category.updated_by && (
                                            <span className="text-muted-foreground">
                                                {' '}
                                                oleh {category.updated_by.name}
                                            </span>
                                        )}
                                    </span>
                                </div>
                            </div>

                            <Separator />

                            {/* Nama Kategori */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="name"
                                    className="flex items-center gap-1"
                                >
                                    Nama Kategori
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="Contoh: Elektronik, ATK, Furniture"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    disabled={processing}
                                    className={
                                        formErrors.name
                                            ? 'border-destructive ring-destructive/20'
                                            : ''
                                    }
                                    autoFocus
                                />
                                {formErrors.name ? (
                                    <p className="text-sm text-destructive">
                                        {formErrors.name}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Nama kategori harus unik dan tidak boleh
                                        sama dengan yang sudah ada
                                    </p>
                                )}
                            </div>

                            {/* Deskripsi */}
                            <div className="space-y-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Jelaskan kategori ini digunakan untuk apa..."
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    disabled={processing}
                                    rows={4}
                                    className={
                                        formErrors.description
                                            ? 'border-destructive ring-destructive/20'
                                            : ''
                                    }
                                />
                                {formErrors.description ? (
                                    <p className="text-sm text-destructive">
                                        {formErrors.description}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Deskripsi opsional, maksimal 1000
                                        karakter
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
                                        Status Aktif
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Nonaktifkan jika kategori tidak ingin
                                        digunakan dalam transaksi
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
                            {(data.name !== category.name ||
                                data.description !== category.description ||
                                data.is_active !== category.is_active) && (
                                <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-950/20">
                                    <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-yellow-800 dark:text-yellow-400">
                                        <AlertCircle className="h-4 w-4" />
                                        Preview Perubahan
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">
                                                Nama:
                                            </span>
                                            <span className="text-muted-foreground line-through">
                                                {category.name}
                                            </span>
                                            <span className="text-yellow-800 dark:text-yellow-400">
                                                →
                                            </span>
                                            <span className="font-medium">
                                                {data.name}
                                            </span>
                                        </div>
                                        {data.description !==
                                            category.description && (
                                            <div className="flex gap-2">
                                                <span className="font-medium">
                                                    Deskripsi:
                                                </span>
                                                <span className="text-muted-foreground line-through">
                                                    {category.description ||
                                                        '-'}
                                                </span>
                                                <span className="text-yellow-800 dark:text-yellow-400">
                                                    →
                                                </span>
                                                <span>
                                                    {data.description || '-'}
                                                </span>
                                            </div>
                                        )}
                                        {data.is_active !==
                                            category.is_active && (
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">
                                                    Status:
                                                </span>
                                                <Badge
                                                    variant={
                                                        category.is_active
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {category.is_active
                                                        ? 'Aktif'
                                                        : 'Tidak Aktif'}
                                                </Badge>
                                                <span className="text-yellow-800 dark:text-yellow-400">
                                                    →
                                                </span>
                                                <Badge
                                                    variant={
                                                        data.is_active
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {data.is_active
                                                        ? 'Aktif'
                                                        : 'Tidak Aktif'}
                                                </Badge>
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
                                Batal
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
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Update Kategori
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>

                    {/* Tips Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                💡 Tips Edit
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                                <li>
                                    Pastikan nama kategori masih relevan dengan
                                    barang-barang di dalamnya
                                </li>
                                <li>
                                    Jika mengubah nama, pastikan tidak bentrok
                                    dengan kategori lain
                                </li>
                                <li>
                                    Menonaktifkan kategori tidak akan menghapus
                                    barang di dalamnya
                                </li>
                                <li>
                                    Kategori yang dinonaktifkan tidak akan
                                    muncul di pilihan saat transaksi baru
                                </li>
                                <li>
                                    Semua perubahan akan tercatat di audit log
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
