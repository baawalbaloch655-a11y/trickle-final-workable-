<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkSchedule extends Model
{
    protected $fillable = [
        'company_id', 'day_of_week', 'start_time', 'end_time', 'break_minutes', 'is_working_day',
    ];

    protected $casts = [
        'is_working_day' => 'boolean',
        'break_minutes'  => 'integer',
        'day_of_week'    => 'integer',
    ];

    const DAY_LABELS = [
        1 => 'Monday', 2 => 'Tuesday', 3 => 'Wednesday',
        4 => 'Thursday', 5 => 'Friday', 6 => 'Saturday', 7 => 'Sunday',
    ];

    public function company() { return $this->belongsTo(Company::class); }

    /** Expected net working minutes (gross hours - break) */
    public function getExpectedMinutesAttribute(): int
    {
        if (!$this->is_working_day) return 0;
        [$sh, $sm] = explode(':', substr($this->start_time, 0, 5));
        [$eh, $em] = explode(':', substr($this->end_time, 0, 5));
        $gross = ((int)$eh * 60 + (int)$em) - ((int)$sh * 60 + (int)$sm);
        return max(0, $gross - (int)$this->break_minutes);
    }
}
