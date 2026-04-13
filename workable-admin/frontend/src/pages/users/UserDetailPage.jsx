import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '../../api/users';
import { rolesApi } from '../../api/roles';
import { useAuthStore } from '../../store/authStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    User, Mail, Phone, Globe, MapPin,
    Briefcase, Calendar, Clock, Lock,
    ShieldCheck, Activity, Key, UserX,
    Edit2, Send, ChevronLeft, MoreHorizontal,
    Monitor, Tablet, Smartphone, Trash2,
    CheckCircle, XCircle, FileText, Star,
    ChevronRight, ExternalLink, Award,
    Laptop, Building2
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { getRoleBadgeVariant, formatRoleName, getStatusBadgeVariant } from '../../utils/roleColors';
import { EditUserModal } from '../../components/users/EditUserModal';
import { ResetPasswordModal } from '../../components/users/ResetPasswordModal';
import { useToastStore } from '../../store/toastStore';


function PermValue({ value }) {
  if (value === true) return (
    <span className="flex items-center gap-1.5 text-[11px] text-[#27500A] font-medium bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
      <CheckCircle size={10} />
      Yes
    </span>
  );
  if (value === 'readonly') return (
    <span className="text-[11px] text-[#0C447C] font-medium bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 italic">Read only</span>
  );
  if (value === 'limited' || value === 'own_only') return (
    <span className="text-[11px] text-[#633806] font-medium bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 italic">
      {value === 'own_only' ? 'Own only' : 'Limited'}
    </span>
  );
  return <span className="text-[11px] text-gray-300 font-medium">— No</span>;
}

function DetailRow({ label, value, accent }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider italic">{label}</span>
      <span className={`text-xs font-black italic ${accent ? accent : 'text-gray-800'}`}>{value || '—'}</span>
    </div>
  );
}

export const UserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToast = useToastStore(s => s.addToast);

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [showSalary, setShowSalary] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const { data: detailData, isLoading, error } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersApi.getUser(id)
  });

  const { data: availableRoles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getRoles
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (tokenId) => usersApi.revokeSession(id, tokenId),
    onSuccess: () => {
      queryClient.invalidateQueries(['user', id]);
      addToast('Session revoked', 'success');
    }
  });

  const revokeAllSessionsMutation = useMutation({
    mutationFn: () => usersApi.revokeAllSessions(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['user', id]);
      addToast('All sessions revoked', 'success');
    }
  });

  const saveNotesMutation = useMutation({
    mutationFn: (notes) => usersApi.saveNotes(id, notes),
    onMutate: () => setSavingNotes(true),
    onSuccess: () => {
      setSavingNotes(false);
      setLastSaved(new Date());
    }
  });

  const { user: authUser } = useAuthStore();

  const changeRoleMutation = useMutation({
    mutationFn: (role_id) => usersApi.updateUser(id, { role_id }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user', id]);
      addToast('Role updated successfully', 'success');
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to update role';
      addToast(msg, 'error');
    },
  });

  const handleDeactivate = async () => {
    if (window.confirm(`Are you sure you want to deactivate ${user.first_name}?`)) {
      try {
        await usersApi.deactivateUser(id);
        addToast('User deactivated successfully');
        queryClient.invalidateQueries(['user', id]);
      } catch (err) {
        addToast('Failed to deactivate user', 'error');
      }
    }
  };

  if (isLoading) return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 animate-pulse p-8">
      <div className="space-y-4">
        <div className="h-64 bg-gray-100/50 rounded-2xl" />
        <div className="h-40 bg-gray-100/50 rounded-2xl" />
        <div className="h-32 bg-gray-100/50 rounded-2xl" />
      </div>
      <div className="space-y-6">
        <div className="h-10 bg-gray-100/50 rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-100/50 rounded-2xl" />)}
        </div>
        <div className="h-[500px] bg-gray-100/50 rounded-2xl" />
      </div>
    </div>
  );

  if (error || !detailData?.user) return (
    <div className="p-12 text-center">
      <Card className="max-w-md mx-auto p-8">
        <XCircle size={48} className="text-red-300 mx-auto mb-4" />
        <h2 className="text-xl font-black text-gray-900 italic uppercase">Failed to load profile</h2>
        <p className="text-gray-400 mt-2 font-medium italic text-sm">Make sure the user ID is correct and you have permission.</p>
        <button onClick={() => navigate('/users')} className="btn btn-secondary mt-6">Back to Users</button>
      </Card>
    </div>
  );

  const { user, assigned_jobs, stats, sessions } = detailData;

  const getRoleColor = (role) => {
    const map = {
        super_admin: { bg: '#EEEDFE', text: '#3C3489', gradient: 'from-[#EEEDFE] to-[#d8d6fd]' },
        recruiting_admin: { bg: '#E1F5EE', text: '#085041', gradient: 'from-[#E1F5EE] to-[#c3ead9]' },
        hiring_manager: { bg: '#E6F1FB', text: '#0C447C', gradient: 'from-[#E6F1FB] to-[#cce3f7]' },
        contributor: { bg: '#FAEEDA', text: '#633806', gradient: 'from-[#FAEEDA] to-[#f5ddb0]' },
        reviewer: { bg: '#FAECE7', text: '#712B13', gradient: 'from-[#FAECE7] to-[#f5d4ca]' },
        employee: { bg: '#EAF3DE', text: '#27500A', gradient: 'from-[#EAF3DE] to-[#d5e9be]' },
        external_recruiter: { bg: '#F1EFE8', text: '#444441', gradient: 'from-[#F1EFE8] to-[#e4e1d6]' }
    };
    return map[role] || { bg: '#F3F4F6', text: '#374151', gradient: 'from-gray-100 to-gray-200' };
  };

  const roleColor = getRoleColor(user.role?.name?.toLowerCase().replace(/ /g, '_'));

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'jobs', label: 'Assigned jobs' },
    { id: 'permissions', label: 'Permissions' },
    { id: 'sessions', label: 'Sessions' },
    { id: 'activity', label: 'Activity' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 animate-in fade-in duration-700">
      {/* SIDEBAR */}
      <div className="space-y-4">

        {/* Profile Card */}
        <div className="bg-white shadow-sm rounded-2xl border border-gray-100 overflow-hidden">
          {/* Banner */}
          <div
            className={`h-[72px] w-full bg-gradient-to-br ${roleColor.gradient}`}
          />
          {/* Avatar + Info */}
          <div className="px-6 pb-6 -mt-9 flex flex-col items-center text-center">
            <div
              className="h-[72px] w-[72px] rounded-2xl flex items-center justify-center text-xl font-black italic shadow-md ring-4 ring-white mb-3"
              style={{ backgroundColor: roleColor.bg, color: roleColor.text }}
            >
              {user.initials}
            </div>
            <h1 className="text-sm font-black text-gray-900 tracking-tight leading-tight">{user.full_name}</h1>
            <p className="text-[11px] text-gray-400 font-medium italic mt-0.5">{user.job_title || 'Employee'}</p>
            <div className="flex flex-wrap justify-center gap-1.5 mt-3">
              <Badge variant={getRoleBadgeVariant(user.role?.name)} className="px-2 py-0.5 text-[10px] font-black italic uppercase">
                {user.role?.name || 'No Role'}
              </Badge>
              <Badge variant={getStatusBadgeVariant(user.status)} className="px-2 py-0.5 text-[10px] font-black italic uppercase">
                {user.status}
              </Badge>
            </div>

            {/* Contact */}
            <div className="w-full mt-6 space-y-0">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 italic text-left">Contact</p>
              {[
                { label: 'Email', value: user.email, href: `mailto:${user.email}`, accent: 'text-purple-600' },
                { label: 'Phone', value: user.phone, mono: true },
                { label: 'Location', value: user.city ? `${user.city}, ${user.country}` : null },
                { label: 'Timezone', value: user.timezone || 'UTC' },
              ].map(({ label, value, href, accent, mono }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0 text-xs">
                  <span className="text-gray-400 font-medium">{label}</span>
                  {href ? (
                    <a href={href} className={`font-bold hover:underline truncate max-w-[140px] ${accent || 'text-gray-800'}`}>{value || '—'}</a>
                  ) : (
                    <span className={`font-bold italic truncate max-w-[140px] ${mono ? 'font-mono' : ''} text-gray-800`}>{value || '—'}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Social Links */}
            {(user.linkedin_url || user.github_url || user.portfolio_url) && (
              <div className="w-full mt-4 pt-4 border-t border-gray-50 flex gap-2 justify-end">
                {[
                  { icon: Globe, url: user.linkedin_url, label: 'LinkedIn' },
                  { icon: Activity, url: user.github_url, label: 'GitHub' },
                  { icon: ExternalLink, url: user.portfolio_url, label: 'Portfolio' },
                ].map((link) => link.url ? (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    title={link.label}
                    className="p-2 rounded-xl bg-gray-50 text-gray-400 hover:bg-purple-50 hover:text-purple-600 border border-gray-100 transition-all"
                  >
                    <link.icon size={14} />
                  </a>
                ) : null)}
              </div>
            )}
          </div>
        </div>

        {/* Work Info Card */}
        <Card className="p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 italic">Work info</p>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50/60 rounded-xl border border-gray-100">
              <Building2 size={15} className="text-teal-400 shrink-0" />
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider italic">Department</p>
                <p className="text-xs font-black text-teal-700 italic leading-tight mt-0.5">
                  {user.departmentAssignments?.[0]?.department?.name || 'Unassigned'}
                </p>
              </div>
            </div>
            <div className="space-y-0 px-1">
              {[
                { label: 'Employee ID', value: user.employee_id || 'EMP-000', mono: true },
                { label: 'Reports to', value: user.manager ? `${user.manager.first_name} ${user.manager.last_name}` : null, managerId: user.manager?.id },
                { label: 'Notice period', value: user.notice_period_days ? `${user.notice_period_days} days` : '—' },
              ].map(({ label, value, mono, managerId }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0 text-[11px]">
                  <span className="text-gray-400 font-medium">{label}</span>
                  {managerId ? (
                    <button onClick={() => navigate(`/users/${managerId}`)} className="font-black text-purple-600 hover:underline italic">
                      {value}
                    </button>
                  ) : (
                    <span className={`font-black italic ${mono ? 'font-mono' : ''} text-gray-800`}>{value || <span className="text-gray-300">—</span>}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button onClick={() => setIsEditModalOpen(true)} className="w-full btn btn-primary flex items-center justify-center gap-2 text-sm">
            <Edit2 size={15} /> Edit User
          </button>
          <button className="w-full btn btn-secondary flex items-center justify-center gap-2 text-sm">
            <Send size={15} /> Send Email
          </button>
          <button
            onClick={() => setIsResetModalOpen(true)}
            className="w-full btn btn-secondary flex items-center justify-center gap-2 text-sm text-amber-600 hover:text-amber-700 border-amber-100 hover:bg-amber-50"
          >
            <Key size={15} /> Reset Password
          </button>
          <button
            onClick={handleDeactivate}
            className="w-full btn btn-secondary flex items-center justify-center gap-2 text-sm border-red-100 text-red-500 hover:bg-red-50"
          >
            <UserX size={15} /> Deactivate User
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="space-y-5 min-w-0">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-gray-900 italic tracking-tight uppercase leading-none">{user.full_name}</h2>
            <p className="text-xs text-gray-400 font-medium italic mt-0.5">User profile · ID #{user.id}</p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-[11px] font-black text-gray-400 hover:text-purple-600 transition-all uppercase italic"
          >
            <ChevronLeft size={15} /> Back
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Jobs Assigned', val: stats.jobs_assigned, icon: Briefcase, iconColor: 'text-purple-400', iconBg: 'bg-purple-50' },
            { label: 'Candidates Reviewed', val: stats.candidates_reviewed, icon: User, iconColor: 'text-blue-400', iconBg: 'bg-blue-50' },
            { label: 'Interviews Conducted', val: stats.interviews_conducted, icon: Calendar, iconColor: 'text-teal-400', iconBg: 'bg-teal-50' },
            { label: 'Avg Eval Score', val: stats.avg_eval_score ? `${stats.avg_eval_score}/5` : null, icon: Award, iconColor: 'text-amber-400', iconBg: 'bg-amber-50' },
          ].map((stat, i) => (
            <Card key={i} className="p-4 cursor-default hover:shadow-premium transition-all group">
              <div className="flex items-start justify-between mb-3">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic leading-tight pr-2">{stat.label}</p>
                <div className={`p-1.5 rounded-lg ${stat.iconBg} shrink-0`}>
                  <stat.icon size={13} className={`${stat.iconColor}`} />
                </div>
              </div>
              <span className="text-2xl font-black italic tracking-tighter text-gray-900">{stat.val || '—'}</span>
            </Card>
          ))}
        </div>

        {/* Tab Bar */}
        <div className="flex gap-1 bg-gray-100/60 p-1 rounded-xl">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-3 text-[11px] font-black uppercase tracking-wider italic rounded-lg transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">

          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card title="Personal details">
                  <div className="space-y-0">
                    <DetailRow label="Full name" value={user.full_name} />
                    <DetailRow label="Date of birth" value={user.date_of_birth ? format(new Date(user.date_of_birth), 'MMM dd, yyyy') : null} />
                    <DetailRow label="Nationality" value={user.nationality} />
                    <DetailRow label="Gender" value={user.gender} />
                    <DetailRow label="Education" value={user.education} />
                    <DetailRow label="Languages" value={user.languages} />
                  </div>
                </Card>

                <Card title="Professional details">
                  <div className="space-y-0">
                    <DetailRow label="Experience" value={user.years_of_experience ? `${user.years_of_experience} yrs` : null} />
                    <DetailRow label="Specialization" value={user.specialization} />
                    <DetailRow label="Hire date" value={user.hire_date ? format(new Date(user.hire_date), 'MMM dd, yyyy') : null} />
                    <DetailRow label="Contract" value={user.contract_type || 'Full-time'} />
                    <DetailRow label="Notice period" value={user.notice_period_days ? `${user.notice_period_days} days` : null} />
                    <div className="flex justify-between items-center py-2.5">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider italic">Salary</span>
                      <div
                        className="flex items-center gap-2 cursor-pointer group"
                        onClick={() => setShowSalary(!showSalary)}
                      >
                        <span className={`text-xs font-black italic transition-all ${showSalary ? 'text-indigo-600' : 'text-gray-300'}`}>
                          {showSalary && user.salary
                            ? `${user.salary_currency || '$'} ${Number(user.salary).toLocaleString()}`
                            : '••••••••'}
                        </span>
                        <Lock size={11} className={`transition-colors ${showSalary ? 'text-purple-400' : 'text-gray-300'} group-hover:text-purple-400`} />
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              <Card title="Skills & expertise" titleRight={
                user.skills?.length > 0 && (
                  <span className="text-[10px] font-black text-gray-300 italic">{user.skills.length} skills</span>
                )
              }>
                <div className="flex flex-wrap gap-2 min-h-[32px]">
                  {user.skills?.length > 0 ? user.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-[#EEEDFE] text-[#3C3489] text-[10px] font-black uppercase tracking-tight rounded-full border border-purple-100 italic"
                    >
                      {skill}
                    </span>
                  )) : (
                    <p className="text-xs text-gray-300 font-bold italic">No skills added yet.</p>
                  )}
                </div>
              </Card>

              <Card title="Admin notes" titleRight={
                (savingNotes || lastSaved) && (
                  savingNotes
                    ? <span className="text-[10px] font-black italic text-gray-300 animate-pulse">Saving...</span>
                    : <span className="text-[10px] font-black italic text-emerald-500">Saved · {format(lastSaved, 'HH:mm')}</span>
                )
              }>
                <textarea
                  className="w-full min-h-[80px] bg-gray-50/50 rounded-xl border border-gray-100 focus:border-purple-200 focus:bg-white p-3 text-xs font-medium italic text-gray-700 outline-none transition-all placeholder:text-gray-300 resize-none"
                  placeholder="Add internal notes about this user profile..."
                  defaultValue={user.admin_notes}
                  onBlur={(e) => saveNotesMutation.mutate(e.target.value)}
                />
              </Card>
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="space-y-3">
              <div className="mb-2">
                <h3 className="text-sm font-black text-gray-900 italic tracking-tight uppercase">Assigned job positions</h3>
                <p className="text-xs text-gray-400 font-medium italic">Roles and recruitment responsibilities.</p>
              </div>
              {assigned_jobs?.length > 0 ? assigned_jobs.map(job => (
                <div
                  key={job.id}
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  className="p-4 bg-white rounded-2xl flex items-center justify-between group hover:shadow-premium hover:-translate-y-0.5 transition-all cursor-pointer border border-gray-100 hover:border-purple-100"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full shrink-0 ${job.status === 'published' ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                    <div>
                      <p className="text-sm font-black text-gray-900 italic uppercase leading-none mb-1">{job.title}</p>
                      <p className="text-[10px] text-gray-400 font-bold italic">
                        {job.department?.name} · {job.location?.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-[11px] font-black text-gray-300 uppercase italic">{job.candidates_count || 0} candidates</span>
                    <Badge variant={job.status === 'published' ? 'green' : 'gray'} className="italic uppercase text-[10px]">{job.status}</Badge>
                  </div>
                </div>
              )) : (
                <div className="py-24 text-center">
                  <div className="h-16 w-16 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
                    <Briefcase size={24} className="text-gray-200" />
                  </div>
                  <p className="text-sm font-black italic text-gray-300 uppercase">No job assignments found</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'permissions' && (() => {
            const isSelf = authUser?.id === user.id;
            const isSuperAdmin = user.role?.name?.toLowerCase() === 'super admin';
            // Role is locked if: viewing own profile, currently Super Admin, and no other super admin exists
            const otherSuperAdmins = availableRoles.length > 0; // will be checked via backend
            const roleLocked = isSelf && isSuperAdmin;

            return (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-gray-50/60 p-5 rounded-2xl border border-gray-100">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-2">Assigned Role</p>
                  <select
                    value={user.role_id || ''}
                    disabled={changeRoleMutation.isPending || roleLocked}
                    onChange={(e) => changeRoleMutation.mutate(e.target.value)}
                    className="text-sm font-black italic text-gray-900 bg-white border border-gray-200 rounded-xl px-3 py-2 pr-8 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
                  >
                    <option value="" disabled>Select Role...</option>
                    {availableRoles.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  {roleLocked && (
                    <p className="text-[10px] text-amber-600 font-bold italic mt-2 flex items-center gap-1">
                      🔒 You cannot change your own role as the only Super Admin. Assign another Super Admin first.
                    </p>
                  )}
                </div>
                <div className="text-right">
                  {changeRoleMutation.isPending ? (
                    <span className="text-[11px] font-black italic text-purple-400 animate-pulse">Saving...</span>
                  ) : (
                    <p className="text-[11px] text-gray-400 font-medium italic max-w-[200px]">
                      Permissions update instantly when role is changed.
                    </p>
                  )}
                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card title="Recruiting Access">
                  {[
                    ['Create and publish jobs', user.role?.permissions?.create_jobs],
                    ['View all candidates', user.role?.permissions?.view_candidates],
                    ['Move candidate stages', user.role?.permissions?.move_stages],
                    ['Send offer letters', user.role?.permissions?.send_offers],
                    ['Purchase premium job ads', user.role?.permissions?.buy_job_ads],
                    ['View salary details', user.role?.permissions?.view_salary],
                    ['Conduct background checks', user.role?.permissions?.background_checks],
                    ['Send emails to candidates', user.role?.permissions?.email_candidates],
                  ].map(([label, val], idx) => (
                    <div key={idx} className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0">
                      <span className="text-xs text-gray-600 font-medium italic">{label}</span>
                      <PermValue value={val} />
                    </div>
                  ))}
                </Card>

                <Card title="HR & Systems Access">
                  {[
                    ['Manage users & roles', user.role?.permissions?.manage_users],
                    ['Access account settings', user.role?.permissions?.account_settings],
                    ['View all HR records', user.role?.permissions?.hr_records],
                    ['Approve time off', user.role?.permissions?.approve_timeoff],
                    ['Manage payroll reports', user.role?.permissions?.payroll],
                    ['View reports (read only)', user.role?.permissions?.reports],
                    ['Access billing settings', user.role?.permissions?.billing],
                    ['Export data', user.role?.permissions?.export_data],
                  ].map(([label, val], idx) => (
                    <div key={idx} className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0">
                      <span className="text-xs text-gray-600 font-medium italic">{label}</span>
                      <PermValue value={val} />
                    </div>
                  ))}
                </Card>
                </div>
            </div>
            );
          })()}

          {activeTab === 'sessions' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 rounded-xl">
                    <ShieldCheck size={18} className="text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-gray-900 italic uppercase">Active Sessions</h3>
                    <p className="text-[11px] text-gray-400 font-medium italic">{sessions?.length || 0} active device{sessions?.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <button
                  onClick={() => revokeAllSessionsMutation.mutate()}
                  className="btn btn-secondary text-xs font-black text-red-500 hover:bg-red-50 border-red-100 italic uppercase"
                >
                  Revoke all
                </button>
              </div>

              <div className="space-y-2">
                {sessions?.length > 0 ? sessions.map((session, idx) => (
                  <div key={session.id} className="p-4 bg-white flex items-center justify-between rounded-2xl group transition-all border border-gray-100 hover:shadow-premium hover:border-purple-100">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gray-50 rounded-xl text-gray-300 group-hover:text-purple-500 group-hover:bg-purple-50 transition-all">
                        {session.name?.toLowerCase().includes('phone') ? <Smartphone size={18} /> : <Laptop size={18} />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-black text-gray-900 italic uppercase leading-none">{session.name || 'API Client'}</p>
                          {idx === 0 && <Badge variant="green" className="text-[9px] px-1.5 italic scale-90">Current</Badge>}
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold italic mt-1">
                          Last seen {formatDistanceToNow(new Date(session.last_used_at || session.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => revokeSessionMutation.mutate(session.id)}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      title="Revoke session"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )) : (
                  <div className="py-16 text-center">
                    <div className="h-14 w-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Laptop size={22} className="text-gray-200" />
                    </div>
                    <p className="text-sm font-black italic text-gray-300 uppercase">No active sessions</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-1 relative pl-7 before:absolute before:left-3 before:top-4 before:bottom-4 before:w-px before:bg-gray-100">
              {user.activity_logs?.length > 0 ? user.activity_logs.map(log => (
                <div key={log.id} className="relative group py-1">
                  <div className="absolute -left-[18px] top-3 h-3 w-3 rounded-full bg-white border-2 border-gray-200 z-10 group-hover:border-purple-400 group-hover:bg-purple-50 transition-all" />
                  <div className="bg-white border border-gray-100 group-hover:border-purple-50 p-3.5 rounded-xl transition-all">
                    <p className="text-xs text-gray-700 leading-relaxed italic font-medium">
                      {log.description}
                    </p>
                    <p className="text-[10px] text-gray-300 font-black uppercase mt-1.5 tracking-wider">
                      {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="py-20 text-center">
                  <div className="h-14 w-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Clock size={22} className="text-gray-200" />
                  </div>
                  <p className="text-sm font-black italic text-gray-300 uppercase">No activity yet</p>
                </div>
              )}

              {user.activity_logs?.length > 10 && (
                <div className="pt-6 text-center">
                  <button className="text-[11px] font-black italic text-purple-600 hover:text-purple-700 uppercase tracking-wider px-6 py-2 border border-purple-100 rounded-full hover:bg-purple-50 transition-all">
                    View full history
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={user}
        onSuccess={() => queryClient.invalidateQueries(['user', id])}
      />
      <ResetPasswordModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        user={user}
      />
    </div>
  );
};
