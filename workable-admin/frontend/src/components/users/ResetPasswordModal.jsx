import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Key, X, Lock } from 'lucide-react';
import { usersApi } from '../../api/users';
import { useToastStore } from '../../store/toastStore';

export const ResetPasswordModal = ({ isOpen, onClose, user }) => {
  const addToast = useToastStore(s => s.addToast);
  const [password, setPassword] = useState('');

  const resetMutation = useMutation({
    mutationFn: (newPassword) => usersApi.resetPassword(user.id, newPassword),
    onSuccess: (data) => {
      if (data.reset_token) {
        addToast(`Reset link generated: ${data.reset_token}`, 'success');
      } else {
        addToast('Password updated successfully', 'success');
      }
      onClose();
      setPassword('');
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to update password', 'error');
    }
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    resetMutation.mutate(password.trim() ? password : null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl w-full max-w-md shadow-premium border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
              <Key size={18} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 italic uppercase">Reset Password</h3>
              <p className="text-[11px] text-gray-500 font-medium italic">For {user?.full_name}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest italic">
              New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="password"
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-amber-100 focus:border-amber-400 outline-none transition-all placeholder:text-gray-300"
                placeholder="Enter new password (optional)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <p className="text-[11px] text-gray-500 italic mt-1.5 leading-relaxed">
              If you leave this empty, a <span className="font-bold text-gray-700">password reset link</span> will be generated instead. To explicitly set a new password, type it above.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 bg-white border border-gray-200 text-gray-700 text-sm font-black italic rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetMutation.isPending}
              className="flex-1 py-2 px-4 bg-amber-500 border border-amber-600 text-white text-sm font-black italic rounded-xl hover:bg-amber-600 focus:ring-4 focus:ring-amber-100 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase"
            >
              {resetMutation.isPending ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
