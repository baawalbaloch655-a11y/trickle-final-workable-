import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { usersApi } from '../../api/users';
import { commonApi } from '../../api/common';
import { rolesApi } from '../../api/roles';
import { useToastStore } from '../../store/toastStore';
import { Button } from '../ui/Button';
import SkillsTagInput from '../ui/SkillsTagInput';
import { X, User, Briefcase, Globe, Shield, MapPin, Mail } from 'lucide-react';

export const EditUserModal = ({ isOpen, onClose, user }) => {
  const [formData, setFormData] = useState({ 
    first_name: '', last_name: '', email: '', role_id: '', status: '',
    phone: '', city: '', country: '', timezone: 'UTC',
    date_of_birth: '', nationality: '', gender: '', languages: '',
    linkedin_url: '', github_url: '', portfolio_url: '',
    job_title: '', employee_id: '', manager_id: '', hire_date: '',
    contract_type: 'Full-time', salary: '', salary_currency: 'USD',
    notice_period_days: '0', years_of_experience: '',
    education: '', specialization: '', skills: [],
    department_id: '', location_id: ''
  });

  const queryClient = useQueryClient();
  const addToast = useToastStore(s => s.addToast);

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: commonApi.getDepartments,
    enabled: isOpen
  });

  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: commonApi.getLocations,
    enabled: isOpen
  });

  const { data: usersData } = useQuery({
    queryKey: ['users-list-simple'],
    queryFn: () => usersApi.getUsers({ per_page: 100 }),
    enabled: isOpen
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getRoles,
    enabled: isOpen
  });

  const users = usersData?.data || [];

  useEffect(() => {
    if (user) {
      setFormData({ 
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        role_id: user.role_id || '',
        status: user.status || 'pending',
        phone: user.phone || '',
        city: user.city || '',
        country: user.country || '',
        timezone: user.timezone || 'UTC',
        date_of_birth: user.date_of_birth || '',
        nationality: user.nationality || '',
        gender: user.gender || '',
        languages: user.languages || '',
        linkedin_url: user.linkedin_url || '',
        github_url: user.github_url || '',
        portfolio_url: user.portfolio_url || '',
        job_title: user.job_title || '',
        employee_id: user.employee_id || '',
        manager_id: user.manager_id || '',
        hire_date: user.hire_date || '',
        contract_type: user.contract_type || 'Full-time',
        salary: user.salary || '',
        salary_currency: user.salary_currency || 'USD',
        notice_period_days: user.notice_period_days || '0',
        years_of_experience: user.years_of_experience || '',
        education: user.education || '',
        specialization: user.specialization || '',
        skills: user.skills || [],
        department_id: user.department_assignments?.[0]?.department_id || '',
        location_id: user.department_assignments?.[0]?.location_id || ''
      });
    }
  }, [user]);

  const mutation = useMutation({
    mutationFn: (data) => usersApi.updateUser(user.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user', String(user.id)] });
      addToast('User profile updated successfully');
      onClose();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to update user';
      addToast(msg, 'error');
    }
  });

  if (!isOpen || !user) return null;

  const SectionHeader = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-4 mt-6 first:mt-0">
        <Icon size={16} className="text-purple-500" />
        <h3 className="text-sm font-black italic uppercase tracking-wider text-gray-900">{title}</h3>
    </div>
  );

  const Input = ({ label, ...props }) => (
    <div className="space-y-1">
        <label className="block text-[10px] font-black uppercase text-gray-400 italic">{label}</label>
        <input 
            className="w-full bg-gray-50 border-2 border-transparent focus:border-purple-200 focus:bg-white rounded-xl px-4 py-2 text-xs font-bold italic outline-none transition-all" 
            {...props} 
        />
    </div>
  );

  const Select = ({ label, options, ...props }) => (
    <div className="space-y-1">
        <label className="block text-[10px] font-black uppercase text-gray-400 italic">{label}</label>
        <select 
            className="w-full bg-gray-50 border-2 border-transparent focus:border-purple-200 focus:bg-white rounded-xl px-4 py-2 text-xs font-bold italic outline-none transition-all appearance-none" 
            {...props}
        >
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden border border-white/20">
        <div className="p-8 pb-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black italic uppercase tracking-tight text-gray-900">Edit Professional Profile</h2>
            <p className="text-xs text-gray-400 font-medium italic mt-1">Updating details for {user.full_name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400 hover:text-gray-900">
            <X size={20} />
          </button>
        </div>

        <form 
            onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} 
            className="flex-1 overflow-y-auto px-8 py-4 space-y-2 no-scrollbar"
        >
          <SectionHeader icon={User} title="Personal Details" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" required value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} />
            <Input label="Last Name" required value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} />
            <Input label="Email Address" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            <Input label="Phone Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <Input label="City" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            <Input label="Country" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} />
            <Input label="Date of Birth" type="date" value={formData.date_of_birth} onChange={e => setFormData({...formData, date_of_birth: e.target.value})} />
            <Input label="Nationality" value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})} />
            <Select label="Gender" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} options={[
                { value: '', label: 'Select Gender' },
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Non-binary', label: 'Non-binary' },
                { value: 'Prefer not to say', label: 'Prefer not to say' }
            ]} />
            <Input label="Languages" placeholder="e.g. English, Spanish" value={formData.languages} onChange={e => setFormData({...formData, languages: e.target.value})} />
          </div>

          <SectionHeader icon={Briefcase} title="Work & Organization" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Job Title" value={formData.job_title} onChange={e => setFormData({...formData, job_title: e.target.value})} />
            <Input label="Employee ID" placeholder="EMP-000" value={formData.employee_id} onChange={e => setFormData({...formData, employee_id: e.target.value})} />
            
            <Select 
                label="Department" 
                required 
                value={formData.department_id} 
                onChange={e => setFormData({...formData, department_id: e.target.value})} 
                options={[
                    { value: '', label: 'Select Department' },
                    ...(departments?.map(d => ({ value: d.id, label: d.name })) || [])
                ]} 
            />
            <Select 
                label="Primary Location" 
                required 
                value={formData.location_id} 
                onChange={e => setFormData({...formData, location_id: e.target.value})} 
                options={[
                    { value: '', label: 'Select Location' },
                    ...(locations?.map(l => ({ value: l.id, label: l.name })) || [])
                ]} 
            />
            
            <Select 
                label="Reporting Manager" 
                value={formData.manager_id} 
                onChange={e => setFormData({...formData, manager_id: e.target.value})} 
                options={[
                    { value: '', label: 'No Manager (Top level)' },
                    ...users.filter(u => u.id !== user.id).map(u => ({ value: u.id, label: `${u.first_name} ${u.last_name}` }))
                ]} 
            />
            <Input label="Hire Date" type="date" value={formData.hire_date} onChange={e => setFormData({...formData, hire_date: e.target.value})} />
            
            <Select label="Contract Type" value={formData.contract_type} onChange={e => setFormData({...formData, contract_type: e.target.value})} options={[
                { value: 'Full-time', label: 'Full-time' },
                { value: 'Part-time', label: 'Part-time' },
                { value: 'Contract', label: 'Contract' },
                { value: 'Internship', label: 'Internship' }
            ]} />
            <div className="grid grid-cols-2 gap-2">
                <Input label="Salary" type="number" value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} />
                <Select label="Currency" value={formData.salary_currency} onChange={e => setFormData({...formData, salary_currency: e.target.value})} options={[
                    { value: 'USD', label: 'USD' },
                    { value: 'EUR', label: 'EUR' },
                    { value: 'GBP', label: 'GBP' },
                    { value: 'CAD', label: 'CAD' }
                ]} />
            </div>
          </div>

          <SectionHeader icon={Globe} title="Professional Links" />
          <div className="space-y-3">
            <Input label="LinkedIn URL" placeholder="https://linkedin.com/in/..." value={formData.linkedin_url} onChange={e => setFormData({...formData, linkedin_url: e.target.value})} />
            <Input label="GitHub URL" placeholder="https://github.com/..." value={formData.github_url} onChange={e => setFormData({...formData, github_url: e.target.value})} />
            <Input label="Portfolio / Website" placeholder="https://..." value={formData.portfolio_url} onChange={e => setFormData({...formData, portfolio_url: e.target.value})} />
          </div>

          <SectionHeader icon={Shield} title="System Role & Expertise" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="System Role" value={formData.role_id} onChange={e => setFormData({...formData, role_id: e.target.value})} options={[
              { value: '', label: 'Select Role...' },
              ...roles.map(r => ({ value: r.id, label: r.name }))
            ]} />
            <Select label="Account Status" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'pending', label: 'Pending' }
            ]} />
          </div>
          
          <div className="pt-4">
            <label className="block text-[10px] font-black uppercase text-gray-400 italic mb-2">Technical Skills & Expertise</label>
            <SkillsTagInput 
                tags={formData.skills} 
                setTags={(skills) => setFormData({...formData, skills})} 
            />
          </div>
        </form>

        <div className="p-8 pt-4 flex justify-end space-x-3 bg-gray-50/50">
          <Button variant="ghost" onClick={onClose} type="button" className="font-bold italic uppercase scale-90">Cancel</Button>
          <Button 
            onClick={() => mutation.mutate(formData)}
            disabled={mutation.isPending}
            className="btn btn-primary px-8 font-black italic uppercase scale-90"
          >
            {mutation.isPending ? 'Syncing...' : 'Update Profile'}
          </Button>
        </div>
      </div>
    </div>
  );
};
