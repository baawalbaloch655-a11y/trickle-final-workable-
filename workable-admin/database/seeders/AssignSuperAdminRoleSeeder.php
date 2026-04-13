<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AssignSuperAdminRoleSeeder extends Seeder
{
    public function run(): void
    {
        // Get the Super Admin role ID
        $superAdminRole = DB::table('roles')->where('name', 'Super Admin')->first();

        if (!$superAdminRole) {
            echo "Super Admin role not found. Run RolesPermissionsSeeder first.\n";
            return;
        }

        // Assign Super Admin role to any user that currently has no role_id
        // or was previously the super_admin
        $updated = DB::table('users')
            ->whereNull('role_id')
            ->orWhere('role_id', $superAdminRole->id)
            ->limit(1)
            ->update(['role_id' => $superAdminRole->id]);

        // Also assign to user ID 1 (typically the first/super admin)
        DB::table('users')->where('id', 1)->update(['role_id' => $superAdminRole->id]);

        // Show all users and their roles
        $users = DB::table('users')
            ->leftJoin('roles', 'users.role_id', '=', 'roles.id')
            ->select('users.id', 'users.first_name', 'users.last_name', 'users.email', 'users.role_id', 'roles.name as role_name')
            ->get();

        foreach ($users as $u) {
            echo "User [{$u->id}] {$u->first_name} {$u->last_name} <{$u->email}> => Role: " . ($u->role_name ?? 'NONE') . " (role_id: {$u->role_id})\n";
        }
    }
}
