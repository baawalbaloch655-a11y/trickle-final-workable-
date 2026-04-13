import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rolesApi } from '../../api/roles';
import { Card } from '../../components/ui/Card';
import { useToastStore } from '../../store/toastStore';
import { Shield, Users, Plus, Edit2, Trash2, CheckCircle } from 'lucide-react';

const PERMISSION_GROUPS = [
  {
    group: 'Recruiting',
    permissions: [
      { id: 'create_jobs',       label: 'Create & publish jobs',     description: 'Post new job openings and manage listings' },
      { id: 'view_candidates',   label: 'View all candidates',        description: 'Access candidate profiles and applications' },
      { id: 'move_stages',       label: 'Move candidate stages',      description: 'Advance or reject candidates in the pipeline' },
      { id: 'send_offers',       label: 'Send offer letters',         description: 'Create and send offer letters to candidates' },
      { id: 'email_candidates',  label: 'Email candidates',           description: 'Send messages directly to candidates' },
      { id: 'view_salary',       label: 'View salary details',        description: 'See compensation and salary information' },
      { id: 'buy_job_ads',       label: 'Buy job ads',                description: 'Purchase sponsored job board placements' },
      { id: 'background_checks', label: 'Background checks',          description: 'Initiate and view background check results' },
    ],
  },
  {
    group: 'HR & People',
    permissions: [
      { id: 'hr_records',      label: 'View & manage HR records', description: 'Access employee files and HR data' },
      { id: 'approve_timeoff', label: 'Approve time off',          description: 'Review and approve leave requests' },
      { id: 'payroll',         label: 'Manage payroll',            description: 'Access payroll data and run payroll' },
    ],
  },
  {
    group: 'System & Admin',
    permissions: [
      { id: 'manage_users',     label: 'Manage users & roles',  description: 'Create, edit and assign roles to users' },
      { id: 'account_settings', label: 'Account settings',       description: 'Edit company profile and system settings' },
      { id: 'reports',          label: 'View reports',           description: 'Access hiring, HR and analytics reports' },
      { id: 'billing',          label: 'Billing',                description: 'Manage subscriptions and payment methods' },
      { id: 'export_data',      label: 'Export data',            description: 'Download data exports (CSV, Excel, PDF)' },
    ],
  },
];

const PERMISSION_KEYS = PERMISSION_GROUPS.flatMap(g => g.permissions);

const ROLE_TYPE_CONFIG = {
  admin: {
    label: 'Admin / User Roles',
    sublabel: 'Users who manage the system — recruiters, managers, admins',
    icon: Shield,
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-700',
    badgeLabel: 'Admin Role',
  },
  employee: {
    label: 'Employee Roles',
    sublabel: 'Staff with limited access — employees, interviewers, team leads',
    icon: Users,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-700',
    badgeLabel: 'Employee Role',
  },
};

function RoleCard({ role, onEdit, onDelete, isDeleting }) {
  const cfg = ROLE_TYPE_CONFIG[role.type] || ROLE_TYPE_CONFIG.employee;
  const Icon = cfg.icon;
  const activePerms = Object.keys(role.permissions || {}).filter(k => role.permissions[k]).length;

  return (
    <div className="p-5 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className={`p-2.5 ${cfg.iconBg} rounded-xl ${cfg.iconColor}`}>
          <Icon size={20} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-gray-900 uppercase italic">{role.name}</h3>
            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${cfg.badgeBg} ${cfg.badgeText}`}>
              {cfg.badgeLabel}
            </span>
          </div>
          <p className="text-xs text-gray-400 font-medium mt-0.5">
            {role.users_count || 0} user(s) assigned · {activePerms} permission{activePerms !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(role)}
          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
        >
          <Edit2 size={16} />
        </button>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to delete this role?')) onDelete(role.id);
          }}
          disabled={isDeleting}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

function RoleGroup({ type, roles, onEdit, onDelete, isDeleting }) {
  const cfg = ROLE_TYPE_CONFIG[type];
  if (!roles.length) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-2 px-1">
        <p className="text-xs font-black uppercase tracking-widest text-gray-500">{cfg.label}</p>
        <span className="text-[10px] text-gray-400 font-medium">— {cfg.sublabel}</span>
      </div>
      <Card className="overflow-hidden">
        <div className="divide-y divide-gray-50">
          {roles.map(role => (
            <RoleCard
              key={role.id}
              role={role}
              onEdit={onEdit}
              onDelete={onDelete}
              isDeleting={isDeleting}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function RolesPermissionsPage() {
  const queryClient = useQueryClient();
  const addToast = useToastStore(s => s.addToast);
  const [editingRole, setEditingRole] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getRoles,
  });

  const saveMutation = useMutation({
    mutationFn: (roleData) =>
      roleData.id ? rolesApi.updateRole(roleData.id, roleData) : rolesApi.createRole(roleData),
    onSuccess: () => {
      queryClient.invalidateQueries(['roles']);
      addToast(editingRole?.id ? 'Role updated' : 'Role created', 'success');
      setEditingRole(null);
      setIsCreating(false);
    },
    onError: () => addToast('Failed to save role', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => rolesApi.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['roles']);
      addToast('Role deleted', 'success');
    },
    onError: (err) => addToast(err.response?.data?.message || 'Failed to delete role', 'error'),
  });

  const handleEdit = (role) => {
    setEditingRole({ ...role, permissions: role.permissions || {}, type: role.type || 'employee' });
    setIsCreating(false);
  };

  const handleCreate = () => {
    setEditingRole({ name: '', type: 'employee', permissions: {} });
    setIsCreating(true);
  };

  const togglePermission = (key) => {
    setEditingRole(prev => ({
      ...prev,
      permissions: { ...prev.permissions, [key]: !prev.permissions[key] },
    }));
  };

  const adminRoles    = roles.filter(r => r.type === 'admin');
  const employeeRoles = roles.filter(r => r.type === 'employee' || !r.type);

  if (isLoading) return <div className="p-8 animate-pulse text-gray-400 italic font-medium">Loading roles...</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-gray-900 italic tracking-tight uppercase">Roles & Permissions</h1>
          <p className="text-sm text-gray-500 font-medium italic mt-1">Manage system access levels and create custom roles.</p>
        </div>
        {!editingRole && (
          <button
            onClick={handleCreate}
            className="btn btn-primary flex items-center gap-2 uppercase tracking-wide text-xs"
          >
            <Plus size={16} /> Create Role
          </button>
        )}
      </div>

      {!editingRole ? (
        <div className="space-y-6">
          <RoleGroup
            type="admin"
            roles={adminRoles}
            onEdit={handleEdit}
            onDelete={(id) => deleteMutation.mutate(id)}
            isDeleting={deleteMutation.isPending}
          />
          <RoleGroup
            type="employee"
            roles={employeeRoles}
            onEdit={handleEdit}
            onDelete={(id) => deleteMutation.mutate(id)}
            isDeleting={deleteMutation.isPending}
          />
        </div>
      ) : (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-black text-gray-900 uppercase italic">
              {isCreating ? 'Create New Role' : `Edit — ${editingRole.name}`}
            </h2>
            <button
              onClick={() => { setEditingRole(null); setIsCreating(false); }}
              className="text-xs font-bold text-gray-400 hover:text-gray-600 uppercase transition-all"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-6">
            {/* Role Name + Type row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest italic mb-2 block">Role Name</label>
                <input
                  type="text"
                  value={editingRole.name}
                  onChange={(e) => setEditingRole(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 transition-all placeholder:text-gray-300"
                  placeholder="e.g. Senior Recruiter"
                />
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest italic mb-2 block">Role Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(ROLE_TYPE_CONFIG).map(([value, cfg]) => {
                    const Icon = cfg.icon;
                    const selected = editingRole.type === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setEditingRole(prev => ({ ...prev, type: value }))}
                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 text-left transition-all ${
                          selected
                            ? 'border-purple-500 bg-purple-50/40'
                            : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg ${selected ? 'bg-purple-100' : cfg.iconBg}`}>
                          <Icon size={14} className={selected ? 'text-purple-600' : cfg.iconColor} />
                        </div>
                        <div>
                          <p className={`text-[11px] font-black uppercase italic ${selected ? 'text-purple-900' : 'text-gray-600'}`}>
                            {value === 'admin' ? 'Admin / User' : 'Employee'}
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium">
                            {value === 'admin' ? 'Manages system' : 'Limited access'}
                          </p>
                        </div>
                        {selected && <CheckCircle size={15} className="text-purple-500 ml-auto shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Permissions */}
            <div className="space-y-5">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest italic block">Permissions</label>
              {PERMISSION_GROUPS.map(({ group, permissions }) => (
                <div key={group}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-purple-500 mb-2 pl-1">{group}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {permissions.map(perm => (
                      <div
                        key={perm.id}
                        onClick={() => togglePermission(perm.id)}
                        className={`flex items-start justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          editingRole.permissions[perm.id]
                            ? 'border-purple-500 bg-purple-50/30'
                            : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <div className="flex-1 min-w-0 pr-3">
                          <p className={`text-sm font-bold italic ${editingRole.permissions[perm.id] ? 'text-purple-900' : 'text-gray-700'}`}>
                            {perm.label}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5 font-medium">{perm.description}</p>
                        </div>
                        {editingRole.permissions[perm.id] ? (
                          <CheckCircle className="text-purple-500 shrink-0 mt-0.5" size={20} />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-200 shrink-0 mt-0.5" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => saveMutation.mutate(editingRole)}
                disabled={saveMutation.isPending || !editingRole.name.trim()}
                className="btn btn-primary uppercase tracking-wide text-xs px-8"
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Role'}
              </button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
