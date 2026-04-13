<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('role_id')->nullable()->constrained('roles')->nullOnDelete();
        });

        // Migrate existing roles to the new table
        $users = DB::table('users')->get();
        foreach ($users as $user) {
            if (!empty($user->role)) {
                $roleName = ucwords(str_replace('_', ' ', $user->role));
                
                $role = DB::table('roles')
                    ->where('company_id', $user->company_id)
                    ->where('name', $roleName)
                    ->first();
                    
                if (!$role) {
                    $roleId = DB::table('roles')->insertGetId([
                        'company_id' => $user->company_id,
                        'name' => $roleName,
                        'permissions' => json_encode([
                            'allow_everything' => $user->role === 'super_admin' ? true : false
                        ]),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                } else {
                    $roleId = $role->id;
                }
                
                DB::table('users')->where('id', $user->id)->update(['role_id' => $roleId]);
            }
        }
        
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->nullable();
        });
        
        $users = DB::table('users')->join('roles', 'users.role_id', '=', 'roles.id')
            ->select('users.id', 'roles.name')->get();
            
        foreach ($users as $user) {
            $roleStr = str_replace(' ', '_', strtolower($user->name));
            DB::table('users')->where('id', $user->id)->update(['role' => $roleStr]);
        }
        
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);
            $table->dropColumn('role_id');
        });
    }
};
