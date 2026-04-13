import React, { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { usersApi } from '../../api/users';
import { commonApi } from '../../api/common';
import { rolesApi } from '../../api/roles';
import { useToastStore } from '../../store/toastStore';
import { Button } from '../ui/Button';

export const CreateUserModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ 
    first_name: '', 
    last_name: '', 
    email: '', 
    email: '', 
    role_id: '', 
    department_id: '', 
    location_id: '' 
  });
  const queryClient = useQueryClient();
  const addToast = useToastStore(s => s.addToast);

  const { data: departments, isLoading: isLoadingDepts } = useQuery({
    queryKey: ['departments'],
    queryFn: commonApi.getDepartments,
    enabled: isOpen
  });

  const { data: locations, isLoading: isLoadingLocs } = useQuery({
    queryKey: ['locations'],
    queryFn: commonApi.getLocations,
    enabled: isOpen
  });

  const { data: roles = [], isLoading: isLoadingRoles } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getRoles,
    enabled: isOpen
  });

  const mutation = useMutation({
    mutationFn: usersApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      addToast('User created successfully');
      setFormData({ first_name: '', last_name: '', email: '', role_id: '', department_id: '', location_id: '' });
      onClose();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to create user';
      addToast(msg, 'error');
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Create User</h2>
        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-4">
          <input className="border border-gray-300 p-2 w-full rounded focus:ring-purple-500 focus:border-purple-500" placeholder="First Name" required value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} />
          <input className="border border-gray-300 p-2 w-full rounded focus:ring-purple-500 focus:border-purple-500" placeholder="Last Name" required value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} />
          <input className="border border-gray-300 p-2 w-full rounded focus:ring-purple-500 focus:border-purple-500" type="email" placeholder="Email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          
          <select className="border border-gray-300 p-2 w-full rounded focus:ring-purple-500 focus:border-purple-500" required value={formData.role_id} onChange={e => setFormData({...formData, role_id: e.target.value})}>
            <option value="" disabled>Select Role...</option>
            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>

          <select className="border border-gray-300 p-2 w-full rounded focus:ring-purple-500 focus:border-purple-500" required value={formData.department_id} onChange={e => setFormData({...formData, department_id: e.target.value})}>
            <option value="" disabled>Select Department</option>
            {departments?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>

          <select className="border border-gray-300 p-2 w-full rounded focus:ring-purple-500 focus:border-purple-500" required value={formData.location_id} onChange={e => setFormData({...formData, location_id: e.target.value})}>
            <option value="" disabled>Select Location</option>
            {locations?.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
            <Button type="submit" disabled={mutation.isPending || isLoadingDepts || isLoadingLocs || isLoadingRoles}>
              {mutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
