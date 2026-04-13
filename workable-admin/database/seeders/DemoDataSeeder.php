<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();
        
        // 1. Create 10 employees
        $employeeIds = [];
        for ($i = 0; $i < 10; $i++) {
            $employeeIds[] = DB::table('employees')->insertGetId([
                'company_id' => 1,
                'department_id' => $faker->numberBetween(1, 5),
                'location_id' => $faker->numberBetween(1, 3),
                'first_name' => $faker->firstName,
                'last_name' => $faker->lastName,
                'email' => $faker->unique()->safeEmail,
                'phone' => $faker->phoneNumber,
                'employee_id' => 'EMP-' . str_pad($i + 1, 4, '0', STR_PAD_LEFT),
                'job_title' => $faker->jobTitle,
                'employment_type' => $faker->randomElement(['full_time', 'part_time', 'contract']),
                'hire_date' => $faker->dateTimeBetween('-2 years', 'now')->format('Y-m-d'),
                'status' => 'active',
                'salary' => $faker->randomFloat(2, 40000, 150000),
                'currency' => 'USD',
                'annual_leave_days' => 20.0,
                'used_annual_days' => $faker->randomFloat(1, 0, 15),
                'sick_leave_days' => 10.0,
                'used_sick_days' => $faker->randomFloat(1, 0, 5),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 2. Create 5 jobs (2 published, 2 draft, 1 closed)
        $statuses = ['published', 'published', 'draft', 'draft', 'closed'];
        $jobIds = [];
        foreach ($statuses as $status) {
            $title = $faker->jobTitle;
            $jobIds[] = DB::table('jobs')->insertGetId([
                'company_id' => 1,
                'department_id' => $faker->numberBetween(1, 5),
                'location_id' => $faker->numberBetween(1, 3),
                'title' => $title,
                'slug' => strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $title)) . '-' . rand(1000, 9999),
                'description' => '<p>' . implode('</p><p>', $faker->paragraphs(3)) . '</p>',
                'description_html' => '<p>' . implode('</p><p>', $faker->paragraphs(3)) . '</p>',
                'status' => $status,
                'employment_type' => $faker->randomElement(['full_time', 'part_time', 'contract', 'internship']),
                'remote_type' => $faker->randomElement(['on_site', 'remote', 'hybrid']),
                
                // Salary Additions
                'salary_min' => 60000,
                'salary_max' => 90000,
                'salary_currency' => 'USD',
                'show_salary' => $faker->boolean(80),
                'equity_details' => $faker->randomElement(['0.1% - 0.5%', 'None', 'RSUs dependent on level', '10,000 options']),

                // Experience / Logic
                'experience_min' => $faker->randomElement(['1 year', '3 years', '5 years']),
                'experience_max' => $faker->randomElement(['3 years', '5 years', '10+ years', '']),
                'education_level' => $faker->randomElement(['bachelor', 'master', 'high_school', '']),
                'skills_required' => json_encode([$faker->word, $faker->word, $faker->word]),
                'skills_nice_to_have' => json_encode([$faker->word, $faker->word]),

                // Arrays / Text
                'duties' => json_encode([$faker->sentence, $faker->sentence, $faker->sentence]),
                'requirements' => json_encode([$faker->sentence, $faker->sentence, $faker->sentence]),
                'nice_to_have' => json_encode([$faker->sentence, $faker->sentence]),
                'benefits' => json_encode(['Health Insurance', '401k Match', 'Remote Work Options', 'Gym Stipend']),

                // Timelines & Tracking
                'application_deadline' => $faker->dateTimeBetween('now', '+2 months')->format('Y-m-d'),
                'expected_start_date' => clone $faker->dateTimeBetween('+1 month', '+3 months'),
                'hiring_stages_count' => $faker->numberBetween(3, 5),
                'internal_code' => 'REQ-' . rand(100, 999),

                // Flags
                'visa_sponsorship' => $faker->boolean(20),
                'relocation_support' => $faker->boolean(30),
                'is_featured' => $faker->boolean(20),
                'is_urgent' => $faker->boolean(15),

                // Questions
                'application_questions' => json_encode([
                    'Why are you a good fit for this role?',
                    'What is your total years of experience?',
                    'How soon can you start?'
                ]),

                'created_by' => 1, // SuperAdmin
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 3. Create 20 candidates across jobs
        $candidateIds = [];
        for ($i = 0; $i < 20; $i++) {
            $candidateIds[] = DB::table('candidates')->insertGetId([
                'job_id' => $faker->randomElement($jobIds),
                'first_name' => $faker->firstName,
                'last_name' => $faker->lastName,
                'email' => $faker->unique()->safeEmail,
                'phone' => $faker->phoneNumber,
                'source' => $faker->randomElement(['job_board', 'referral', 'direct', 'ai_sourced', 'external_recruiter']),
                'stage' => $faker->randomElement(['applied', 'screening', 'interview', 'evaluation', 'offer', 'hired', 'rejected']),
                'rating' => $faker->numberBetween(1, 5),
                'created_at' => $faker->dateTimeBetween('-3 months', 'now')->format('Y-m-d H:i:s'),
                'updated_at' => now(),
            ]);
        }

        // 4. Create 5 interviews
        for ($i = 0; $i < 5; $i++) {
            DB::table('interviews')->insert([
                'candidate_id' => $faker->randomElement($candidateIds),
                'job_id' => $faker->randomElement($jobIds),
                'interviewer_id' => 1,
                'scheduled_at' => $faker->dateTimeBetween('now', '+2 weeks')->format('Y-m-d H:i:s'),
                'duration_minutes' => 60,
                'type' => $faker->randomElement(['phone', 'video', 'in_person', 'panel']),
                'status' => 'scheduled',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 5. Create 3 offers
        for ($i = 0; $i < 3; $i++) {
            DB::table('offers')->insert([
                'candidate_id' => $faker->randomElement($candidateIds),
                'job_id' => $faker->randomElement($jobIds),
                'created_by' => 1,
                'salary' => $faker->randomFloat(2, 60000, 100000),
                'currency' => 'USD',
                'start_date' => clone $faker->dateTimeBetween('+1 month', '+2 months'),
                'status' => 'draft',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 6. Create 15 Time-Off Requests and Audit Logs
        $statuses = ['pending', 'approved', 'rejected', 'cancelled'];
        for ($i = 0; $i < 15; $i++) {
            $status = $faker->randomElement($statuses);
            $isAdminCreated = $faker->boolean(20);
            $isOverridden = $faker->boolean(15);
            
            $timeOffId = DB::table('time_off_requests')->insertGetId([
                'employee_id' => $faker->randomElement($employeeIds),
                'company_id' => 1,
                'type' => $faker->randomElement(['annual', 'sick', 'unpaid', 'parental', 'other']),
                'start_date' => $faker->dateTimeBetween('-1 month', '+2 months')->format('Y-m-d'),
                'end_date' => $faker->dateTimeBetween('+2 months', '+3 months')->format('Y-m-d'),
                'days_count' => $faker->randomFloat(1, 1, 5),
                'status' => $status,
                'reason' => $faker->sentence(),
                'rejection_reason' => $status === 'rejected' ? $faker->sentence() : null,
                'is_admin_created' => $isAdminCreated,
                'admin_note' => ($isAdminCreated || $isOverridden) ? 'Seed generated override: ' . $faker->sentence() : null,
                'is_overridden' => $isOverridden,
                'override_reason' => $isOverridden ? 'Forced status change' : null,
                'original_status' => $isOverridden ? 'pending' : null,
                'revoked_at' => $status === 'cancelled' ? now() : null,
                'revoked_by' => $status === 'cancelled' ? 1 : null,
                'revoke_reason' => $status === 'cancelled' ? 'Cancelled via seed' : null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Synthesize Audit Log immediately for realism
            DB::table('time_off_audit_logs')->insert([
                'company_id' => 1,
                'time_off_request_id' => $timeOffId,
                'performed_by' => 1,
                'action' => $isAdminCreated ? 'created' : 'status_update',
                'previous_status' => 'pending',
                'new_status' => $status,
                'previous_data' => json_encode(['status' => 'pending']),
                'new_data' => json_encode(['status' => $status]),
                'note' => $faker->sentence(),
                'ip_address' => '127.0.0.1',
                'created_at' => now(),
            ]);
        }
    }
}
