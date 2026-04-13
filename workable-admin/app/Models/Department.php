<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    protected $guarded = [];

    public function company() { return $this->belongsTo(Company::class); }
    public function parent() { return $this->belongsTo(Department::class, 'parent_id'); }
    public function children() { return $this->hasMany(Department::class, 'parent_id'); }
    public function jobs() { return $this->hasMany(Job::class); }
    public function employees() { return $this->hasMany(Employee::class); }
    public function userAssignments() { return $this->hasMany(UserDepartmentAssignment::class); }
}
