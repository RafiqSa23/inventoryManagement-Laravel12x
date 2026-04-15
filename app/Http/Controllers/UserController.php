<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;

class UserController extends Controller
{
    public function index(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        $query = User::withTrashed()
            ->when($request->search, function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            })
            ->when($request->role, function ($q) use ($request) {
                $q->where('role', $request->role);
            })
            ->when($request->status, function ($q) use ($request) {
                if ($request->status === 'active') {
                    $q->where('is_active', true)->whereNull('deleted_at');
                } elseif ($request->status === 'inactive') {
                    $q->where('is_active', false)->whereNull('deleted_at');
                } elseif ($request->status === 'deleted') {
                    $q->whereNotNull('deleted_at');
                }
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Users/Index', [
            'users' => $query,
            'filters' => $request->only(['search', 'role', 'status']),
            'roles' => [
                'admin' => 'Administrator',
                'staff' => 'Staff',
                'manager' => 'Manager',
            ],
        ]);
    }

    public function create()
    {
        /** @var User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        return Inertia::render('Users/Create', [
            'roles' => [
                'staff' => 'Staff',
                'manager' => 'Manager',
            ],
        ]);
    }

    public function store(StoreUserRequest $request)
    {
        /** @var User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        $password = $request->password ?? 'password123';

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($password),
            'role' => $request->role,
            'is_active' => $request->boolean('is_active'),
        ]);

        return redirect()->route('users.index')
            ->with('success', 'User berhasil ditambahkan. Password default: password123');
    }

    // PERBAIKAN: Gunakan $id, bukan User $id
    public function show($id)
    {
        /** @var User $authUser */
        $authUser = Auth::user();
        abort_unless($authUser && $authUser->isAdmin(), 403);
        
        // Cek jika id adalah 'create'
        if ($id === 'create') {
            return redirect()->route('users.create');
        }
        
        $user = User::withTrashed()->findOrFail($id);
        $user->loadCount(['stockIns', 'stockOuts']);

        return Inertia::render('Users/Show', compact('user'));
    }

    // PERBAIKAN: Gunakan $id, bukan User $id
    public function edit($id)
    {
        /** @var User $authUser */
        $authUser = Auth::user();
        abort_unless($authUser && $authUser->isAdmin(), 403);
        
        // Cek jika id adalah 'create'
        if ($id === 'create') {
            return redirect()->route('users.create');
        }
        
        $user = User::findOrFail($id);
        
        // Prevent editing yourself
        if ($user->id === Auth::id()) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat mengedit akun Anda sendiri');
        }

        return Inertia::render('Users/Edit', [
            'user' => $user,
            'roles' => [
                'staff' => 'Staff',
                'manager' => 'Manager',
                'admin' => 'Administrator',
            ],
        ]);
    }

    // PERBAIKAN: Gunakan $id, bukan User $user
    public function update(UpdateUserRequest $request, $id)
    {
        /** @var User $authUser */
        $authUser = Auth::user();
        abort_unless($authUser && $authUser->isAdmin(), 403);
        
        $user = User::findOrFail($id);
        
        if ($user->id === Auth::id()) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat mengedit akun Anda sendiri');
        }

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
            'is_active' => $request->boolean('is_active'),
        ];

        // Update password if provided
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return redirect()->route('users.index')
            ->with('success', 'User berhasil diupdate');
    }

    // PERBAIKAN: Gunakan $id, bukan User $id
    public function destroy($id)
    {
        /** @var User $authUser */
        $authUser = Auth::user();
        abort_unless($authUser && $authUser->isAdmin(), 403);
        
        // Cek jika id adalah 'create'
        if ($id === 'create') {
            return redirect()->route('users.index')
                ->with('error', 'Invalid user ID');
        }
        
        $user = User::findOrFail($id);
        
        // Prevent deleting yourself
        if ($user->id === Auth::id()) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat menghapus akun Anda sendiri');
        }

        // Prevent deleting last admin
        $adminCount = User::where('role', 'admin')
            ->where('id', '!=', $user->id)
            ->whereNull('deleted_at')
            ->count();
        
        if ($user->isAdmin() && $adminCount === 0) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat menghapus admin terakhir');
        }

        $user->delete();

        return redirect()->route('users.index')
            ->with('success', 'User berhasil dihapus');
    }

    public function restore($id)
    {
        /** @var User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        $user = User::withTrashed()->findOrFail($id);
        $user->restore();

        return redirect()->route('users.index')
            ->with('success', 'User berhasil direstore');
    }

    public function forceDelete($id)
    {
        /** @var User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        $user = User::withTrashed()->findOrFail($id);
        
        // Prevent deleting yourself
        if ($user->id === Auth::id()) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat menghapus akun Anda sendiri');
        }

        $adminCount = User::where('role', 'admin')
            ->where('id', '!=', $user->id)
            ->whereNull('deleted_at')
            ->count();
        
        if ($user->isAdmin() && $adminCount === 0) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat menghapus admin terakhir');
        }

        $user->forceDelete();

        return redirect()->route('users.index')
            ->with('success', 'User berhasil dihapus permanen');
    }
}