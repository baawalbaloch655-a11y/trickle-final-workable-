<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TimeOffRequest extends Model
{
    protected $fillable = [
        'employee_id', 'company_id', 'approver_id',
        'type', 'category', 'start_date', 'end_date',
        'days_count', 'half_day', 'half_day_period',
        'reason', 'status', 'rejection_reason',
        'approved_at', 'rejected_at', 'revoked_at', 'revoked_by', 'revoke_reason',
        'is_admin_created', 'created_by_admin', 'updated_by_admin', 'admin_note',
        'is_overridden', 'override_reason', 'original_status',
        'covering_employee', 'handover_completed',
    ];

    protected $casts = [
        'start_date'        => 'date',
        'end_date'          => 'date',
        'approved_at'       => 'datetime',
        'rejected_at'       => 'datetime',
        'revoked_at'        => 'datetime',
        'half_day'          => 'boolean',
        'is_admin_created'  => 'boolean',
        'is_overridden'     => 'boolean',
        'handover_completed'=> 'boolean',
        'days_count'        => 'float',
    ];

    const TYPE_LABELS = [
        'annual'   => 'Annual leave',
        'sick'     => 'Sick leave',
        'unpaid'   => 'Unpaid leave',
        'birthday' => 'Birthday leave',
        'parental' => 'Parental leave',
        'comp_off' => 'Comp off',
        'other'    => 'Other',
    ];

    const CATEGORY_MAP = [
        'annual'   => 'planned',
        'sick'     => 'unplanned',
        'unpaid'   => 'unplanned',
        'birthday' => 'special',
        'parental' => 'planned',
        'comp_off' => 'planned',
        'other'    => 'planned',
    ];

    // Core relations
    public function employee()      { return $this->belongsTo(Employee::class); }
    public function approver()      { return $this->belongsTo(User::class, 'approver_id'); }

    // Admin action relations — maps to actual DB columns
    public function approvedBy()    { return $this->belongsTo(User::class, 'approver_id'); }
    public function createdByAdmin(){ return $this->belongsTo(User::class, 'created_by_admin'); }
    public function updatedByAdmin(){ return $this->belongsTo(User::class, 'updated_by_admin'); }
    public function revokedBy()     { return $this->belongsTo(User::class, 'revoked_by'); }

    // Accessors
    public function getTypeLabelAttribute()  { return self::TYPE_LABELS[$this->type] ?? $this->type; }
    public function getIsUpcomingAttribute() { return $this->start_date >= today(); }
    public function getIsActiveAttribute()   { return today()->between($this->start_date, $this->end_date); }
}
