<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RolesPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // type: 'admin' = users who manage the system, 'employee' = staff with limited access
        $roles = [
            ['name' => 'Super Admin',      'type' => 'admin',    'permissions' => [
                'create_jobs' => true,  'view_candidates' => true,  'move_stages' => true,
                'send_offers' => true,  'buy_job_ads' => true,      'view_salary' => true,
                'background_checks' => true, 'email_candidates' => true,
                'manage_users' => true, 'account_settings' => true, 'hr_records' => true,
                'approve_timeoff' => true, 'payroll' => true, 'reports' => true,
                'billing' => true, 'export_data' => true,
            ]],
            ['name' => 'Recruiting Admin', 'type' => 'admin',    'permissions' => [
                'create_jobs' => true,  'view_candidates' => true,  'move_stages' => true,
                'send_offers' => true,  'buy_job_ads' => true,      'view_salary' => true,
                'background_checks' => true, 'email_candidates' => true,
                'manage_users' => false, 'account_settings' => false, 'hr_records' => false,
                'approve_timeoff' => false, 'payroll' => false, 'reports' => true,
                'billing' => false, 'export_data' => false,
            ]],
            ['name' => 'Hiring Manager',   'type' => 'admin',    'permissions' => [
                'create_jobs' => false, 'view_candidates' => true,  'move_stages' => true,
                'send_offers' => true,  'buy_job_ads' => false,     'view_salary' => true,
                'background_checks' => false, 'email_candidates' => true,
                'manage_users' => false, 'account_settings' => false, 'hr_records' => false,
                'approve_timeoff' => false, 'payroll' => false, 'reports' => false,
                'billing' => false, 'export_data' => false,
            ]],
            ['name' => 'Manager',          'type' => 'employee', 'permissions' => [
                'create_jobs' => false, 'view_candidates' => true,  'move_stages' => true,
                'send_offers' => false, 'buy_job_ads' => false,     'view_salary' => false,
                'background_checks' => false, 'email_candidates' => true,
                'manage_users' => false, 'account_settings' => false, 'hr_records' => false,
                'approve_timeoff' => true, 'payroll' => false, 'reports' => false,
                'billing' => false, 'export_data' => false,
            ]],
            ['name' => 'Employee',         'type' => 'employee', 'permissions' => [
                'create_jobs' => false, 'view_candidates' => false, 'move_stages' => false,
                'send_offers' => false, 'buy_job_ads' => false,     'view_salary' => false,
                'background_checks' => false, 'email_candidates' => false,
                'manage_users' => false, 'account_settings' => false, 'hr_records' => false,
                'approve_timeoff' => false, 'payroll' => false, 'reports' => false,
                'billing' => false, 'export_data' => false,
            ]],
            ['name' => 'Interviewer',      'type' => 'employee', 'permissions' => [
                'create_jobs' => false, 'view_candidates' => true,  'move_stages' => false,
                'send_offers' => false, 'buy_job_ads' => false,     'view_salary' => false,
                'background_checks' => false, 'email_candidates' => true,
                'manage_users' => false, 'account_settings' => false, 'hr_records' => false,
                'approve_timeoff' => false, 'payroll' => false, 'reports' => false,
                'billing' => false, 'export_data' => false,
            ]],
        ];

        $companyId = DB::table('companies')->first()?->id ?? 1;

        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(
                ['company_id' => $companyId, 'name' => $role['name']],
                [
                    'type'        => $role['type'],
                    'permissions' => json_encode($role['permissions']),
                    'updated_at'  => now(),
                    'created_at'  => now(),
                ]
            );
        }

        echo "Roles seeded successfully!\n";
    }
}
