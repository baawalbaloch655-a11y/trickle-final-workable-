<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('roles', function (Blueprint $table) {
            $table->enum('type', ['admin', 'employee'])->default('admin')->after('name');
        });

        // Classify existing seeded roles
        DB::table('roles')->whereIn('name', ['Super Admin', 'Recruiting Admin', 'Hiring Manager'])
            ->update(['type' => 'admin']);

        DB::table('roles')->whereIn('name', ['Employee', 'Manager', 'Interviewer'])
            ->update(['type' => 'employee']);
    }

    public function down(): void
    {
        Schema::table('roles', function (Blueprint $table) {
            $table->dropColumn('type');
        });
    }
};
