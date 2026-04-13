<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceRecord extends Model
{
    protected $fillable = [
        'employee_id',
        'company_id',
        'work_date',
        'clocked_in_at',
        'clocked_out_at',
        'status',
        'approval_status',
        'work_type',
        'worked_minutes',
        'total_break_minutes',
        'overtime_minutes',
        'location_name',
        'is_manual_entry',
        'admin_note',
    ];

    protected $casts = [
        'work_date'       => 'date',
        'clocked_in_at'   => 'datetime',
        'clocked_out_at'  => 'datetime',
        'is_manual_entry' => 'boolean',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function breaks()
    {
        return $this->hasMany(BreakRecord::class);
    }
}
