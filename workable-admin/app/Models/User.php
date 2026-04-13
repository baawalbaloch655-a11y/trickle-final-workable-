<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'company_id', 'first_name', 'last_name', 'email', 'password',
        'role_id', 'status', 'avatar_url',
        // New profile fields:
        'phone', 'address', 'city', 'country', 'timezone',
        'date_of_birth', 'nationality', 'gender', 'languages',
        'linkedin_url', 'github_url', 'portfolio_url',
        'job_title', 'employee_id', 'manager_id', 'hire_date',
        'contract_type', 'salary', 'salary_currency',
        'notice_period_days', 'years_of_experience',
        'education', 'specialization', 'skills',
        'two_factor_enabled', 'sso_provider', 'admin_notes',
        'last_login_at',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'status' => 'string',
        'skills'             => 'array',
        'two_factor_enabled' => 'boolean',
        'date_of_birth'      => 'date',
        'hire_date'          => 'date',
        'last_login_at'      => 'datetime',
        'salary'             => 'decimal:2',
    ];

    protected $hidden = ['password', 'remember_token', 'salary'];

    // Relationships
    public function company() { return $this->belongsTo(Company::class); }

    public function manager() {
        return $this->belongsTo(User::class, 'manager_id');
    }

    public function role() {
        return $this->belongsTo(Role::class);
    }

    public function department() {
        return $this->hasOneThrough(
            Department::class,
            UserDepartmentAssignment::class,
            'user_id', 'id', 'id', 'department_id'
        );
    }

    public function departmentAssignments() {
        return $this->hasMany(UserDepartmentAssignment::class)
            ->with('department:id,name', 'location:id,name');
    }

    // Assigned jobs (jobs where this user is on the hiring team)
    public function assignedJobs() {
        // This depends on how hiring team is stored — adjust to match your schema
        return Job::whereHas('interviews', fn($q) => $q->where('interviewer_id', $this->id));
    }

    public function interviews() { return $this->hasMany(Interview::class, 'interviewer_id'); }

    public function activityLogs() {
        return $this->hasMany(ActivityLog::class)
            ->with('user:id,first_name,last_name')
            ->latest()
            ->limit(50);
    }

    public function isSuperAdmin() { 
        return optional($this->role)->name === 'Super Admin' || $this->role_id === 1; // Fallback or strict name match
    }

    public function getFullNameAttribute(): string {
        return "{$this->first_name} {$this->last_name}";
    }

    public function getInitialsAttribute(): string {
        return strtoupper(substr($this->first_name,0,1) . substr($this->last_name,0,1));
    }
}
