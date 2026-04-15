<?php

namespace App\Exports;

use App\Models\Item;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use Illuminate\Http\Request;

class StockReportExport implements FromQuery, WithHeadings, WithMapping, WithStyles, WithColumnWidths
{
    protected $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function query()
    {
        $query = Item::with(['category:id,name', 'unit:id,name,abbreviation'])
            ->when($this->request->search, function ($q) {
                $q->where('code', 'like', '%' . $this->request->search . '%')
                  ->orWhere('name', 'like', '%' . $this->request->search . '%');
            })
            ->when($this->request->category_id, function ($q) {
                $q->where('category_id', $this->request->category_id);
            })
            ->when($this->request->stock_status, function ($q) {
                if ($this->request->stock_status === 'low') {
                    $q->where('current_stock', '<', 50);
                } elseif ($this->request->stock_status === 'warning') {
                    $q->where('current_stock', '<=', 10);
                } elseif ($this->request->stock_status === 'normal') {
                    $q->where('current_stock', '>', 50);
                }
            })
            ->orderBy('name', 'asc');

        return $query;
    }

    public function headings(): array
    {
        return [
            'NO',
            'KODE BARANG',
            'NAMA BARANG',
            'KATEGORI',
            'SATUAN',
            'STOK SAAT INI',
            'STOK MINIMAL',
            'HARGA BELI TERAKHIR',
            'HARGA JUAL',
            'NILAI STOK',
            'STATUS',
            'TANGGAL DIBUAT'
        ];
    }

    public function map($item): array
    {
        static $rowNumber = 0;
        $rowNumber++;
        
        // Determine stock status
        if ($item->current_stock == 0) {
            $status = 'HABIS';
        } elseif ($item->current_stock < 50) {
            $status = 'RENDAH';
        } elseif ($item->current_stock < 100) {
            $status = 'MENIPIS';
        } else {
            $status = 'NORMAL';
        }

        return [
            $rowNumber,
            $item->code,
            $item->name,
            $item->category->name ?? '-',
            $item->unit->abbreviation ?? '-',
            $item->current_stock,
            $item->minimum_stock,
            $item->last_purchase_price,
            $item->selling_price,
            $item->current_stock * $item->selling_price,
            $status,
            $item->created_at->format('d/m/Y'),
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 11, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '2C3E50']],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
            ],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 5,
            'B' => 15,
            'C' => 35,
            'D' => 20,
            'E' => 10,
            'F' => 12,
            'G' => 12,
            'H' => 18,
            'I' => 18,
            'J' => 18,
            'K' => 12,
            'L' => 15,
        ];
    }
}