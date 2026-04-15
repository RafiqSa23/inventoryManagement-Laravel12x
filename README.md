# 📦 Inventory Management System

[![PHP Version](https://img.shields.io/badge/PHP-^8.2-777BB4?style=flat&logo=php&logoColor=white)](https://php.net)
[![Laravel Version](https://img.shields.io/badge/Laravel-12-FF2D20?style=flat&logo=laravel&logoColor=white)](https://laravel.com)
[![React Version](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=white)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

Sistem manajemen inventory berbasis web menggunakan Laravel 12, React 19, dan Inertia.js. Sistem ini membantu pencatatan stok, transaksi, dan laporan secara terstruktur.

---

## ✨ Fitur

### Master Data
- Kategori barang
- Satuan barang
- Data barang
- Supplier
- Customer
- Manajemen user berbasis role

### Transaksi
- Barang masuk
- Barang keluar
- Status transaksi
- Update stok otomatis
- Riwayat pergerakan stok
- Export dan print

### Laporan
- Dashboard real-time
- Laporan stok
- Laporan transaksi
- Export CSV
- Print laporan

### Notifikasi
- Stok rendah
- Status transaksi
- Mark as read
- Delete notifikasi

### Audit Log
- Aktivitas user
- IP address
- User agent
- Perubahan data
- Export log

---

## 🛠️ Tech Stack

### Backend
- Laravel 12
- PostgreSQL
- Laravel Sanctum
- Laravel Fortify
- Inertia.js

### Frontend
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts
- SweetAlert2

### Tools
- Vite
- ESLint
- Prettier
- Laravel Pint

---

## 📋 Prasyarat

- PHP 8.2
- Composer
- Node.js 18
- NPM 9
- PostgreSQL atau SQLite
- Git

---

## 🚀 Instalasi

### Clone Repo
```bash
git clone https://github.com/yourusername/inventory-management.git
cd inventory-management
```

### Install Dependency
```bash
composer install
npm install
```

### Setup Environment
```bash
cp .env.example .env
```

## 🔑 Login Default
| Role    | Email                                             | Password |
| ------- | ------------------------------------------------- | -------- |
| Admin   | [admin@example.com](mailto:admin@example.com)     | password |
| Staff   | [staff@example.com](mailto:staff@example.com)     | password |
| Manager | [manager@example.com](mailto:manager@example.com) | password |

## 🔐 Role
| Modul       | Admin | Staff | Manager |
| ----------- | ----- | ----- | ------- |
| Dashboard   | ✔     | ✔     | ✔       |
| Master Data | ✔     | View  | ✖       |
| Transaksi   | ✔     | ✔     | ✖       |
| Laporan     | ✔     | ✔     | ✔       |
| User        | ✔     | ✖     | ✖       |
| Audit Log   | ✔     | ✖     | ✖       |

 ## 👨‍💻 Author

Rafiq Setyo Aji

GitHub: https://github.com/RafiqSa23
