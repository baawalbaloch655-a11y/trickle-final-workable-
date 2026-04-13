<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CompanySeeder::class,
            DepartmentSeeder::class,
            LocationSeeder::class,
            SuperAdminSeeder::class,
            RolesPermissionsSeeder::class,
            AssignSuperAdminRoleSeeder::class,
            PublicHolidaySeeder::class,
            DemoDataSeeder::class,
        ]);
    }
}
