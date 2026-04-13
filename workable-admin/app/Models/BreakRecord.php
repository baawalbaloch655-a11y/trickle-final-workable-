<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BreakRecord extends Model
{
    protected $fillable = [
        'attendance_record_id',
        'started_at',
        'ended_at',
        'duration_minutes',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at'   => 'datetime',
    ];

    public function attendanceRecord()
    {
        return $this->belongsTo(AttendanceRecord::class);
    }
}
