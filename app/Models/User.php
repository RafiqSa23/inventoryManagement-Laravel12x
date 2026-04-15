<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;


class User extends Authenticatable 
{   
    use HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    // ROLE CONSTANTS
    const ROLE_ADMIN = 'admin';
    const ROLE_STAFF = 'staff';
    const ROLE_MANAGER = 'manager';

    // ROLE CHECK METHODS
    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isStaff(): bool
    {
        return $this->role === self::ROLE_STAFF;
    }

    public function isManager(): bool
    {
        return $this->role === self::ROLE_MANAGER;
    }

    public function isActive(): bool
    {
        return $this->is_active;
    }

    // PERMISSION METHODS
    public function canManageUsers(): bool
    {
        return $this->isAdmin();
    }

    public function canManageMasterData(): bool
    {
        return $this->isAdmin() || $this->isStaff();
    }

    public function canManageTransactions(): bool
    {
        return $this->isAdmin() || $this->isStaff();
    }

    public function canViewReports(): bool
    {
        return $this->isAdmin() || $this->isStaff() || $this->isManager();
    }

    // RELATIONS
    public function createdCategories()
    {
        return $this->hasMany(\App\Models\Category::class, 'created_by');
    }

    public function updatedCategories()
    {
        return $this->hasMany(\App\Models\Category::class, 'updated_by');
    }

    public function stockIns()
    {
        return $this->hasMany(\App\Models\StockIn::class, 'created_by');
    }

    public function stockOuts()
    {
        return $this->hasMany(\App\Models\StockOut::class, 'created_by');
    }


    // SCOPES
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeRole($query, $role)
    {
        return $query->where('role', $role);
    }

    public function scopeAdmin($query)
    {
        return $query->where('role', self::ROLE_ADMIN);
    }

    public function scopeStaff($query)
    {
        return $query->where('role', self::ROLE_STAFF);
    }

    public function scopeManager($query)
    {
        return $query->where('role', self::ROLE_MANAGER);
    }
}
