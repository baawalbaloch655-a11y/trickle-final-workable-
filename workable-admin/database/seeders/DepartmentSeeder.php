<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = ['Engineering', 'Product', 'Marketing', 'Sales', 'HR'];
        $id = 1;
        foreach ($departments as $dept) {
            DB::table('departments')->insert([
                'id' => $id++,
                'company_id' => 1,
                'name' => $dept,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
