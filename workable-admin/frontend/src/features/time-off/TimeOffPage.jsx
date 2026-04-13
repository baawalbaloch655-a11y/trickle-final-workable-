import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getTimeOffRequests, getSuspiciousTimeOff } from '../../api/timeoff';
import { Search, Plus, AlertCircle } from 'lucide-react';
import { useCompanyChannel } from '../../hooks/useCompanyChannel';
import CreateTimeOffModal from './CreateTimeOffModal';
import EditTimeOffModal from './EditTimeOffModal';
import TimeOffDetailDrawer from './TimeOffDetailDrawer';
import SuspiciousPanel from './SuspiciousPanel';
import { ApproveModal, RejectModal, RevokeModal, ReopenModal, CancelModal } from './ActionModals';

export default function TimeOffPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('pending');
  const [showSuspicious, setShowSuspicious] = useState(false);
  
  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isAdminCreated, setIsAdminCreated] = useState(false);
  const [isOverridden, setIsOverridden] = useState(false);
  const [employeeIdFilter, setEmployeeIdFilter] = useState('');

  // UI State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Action Modals State
  const [actionModals, setActionModals] = useState({
    approve: false, reject: false, revoke: false, reopen: false, cancel: false
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ['time-off', activeTab, debouncedSearch, typeFilter, dateFrom, dateTo, isAdminCreated, isOverridden, employeeIdFilter],
    queryFn: () => getTimeOffRequests({
      status: activeTab === 'all' || activeTab === 'admin-created' ? 'all' : activeTab,
      search: debouncedSearch,
      type: typeFilter,
      date_from: dateFrom,
      date_to: dateTo,
      is_admin_created: activeTab === 'admin-created' ? true : isAdminCreated || undefined,
      is_overridden: isOverridden || undefined,
      employee_id: employeeIdFilter || undefined,
    }),
  });

  // Fetch pending count across whole system
  const { data: pendingData } = useQuery({
    queryKey: ['time-off-pending-count'],
    queryFn: () => getTimeOffRequests({ status: 'pending' }),
  });

  // Fetch Suspicious count
  const { data: suspiciousData } = useQuery({
    queryKey: ['time-off-suspicious'],
    queryFn: getSuspiciousTimeOff,
  });

  const clearFilters = () => {
    setSearch(''); setTypeFilter(''); setDateFrom(''); setDateTo('');
    setIsAdminCreated(false); setIsOverridden(false); setEmployeeIdFilter('');
  };

  useCompanyChannel({
    onTimeoffCreated: (e) => {
      queryClient.invalidateQueries(['time-off']);
      queryClient.invalidateQueries(['time-off-pending-count']);
      // Should show toast: `New time-off request created`
    },
    onTimeoffUpdated: (e) => {
      queryClient.invalidateQueries(['time-off']);
      queryClient.invalidateQueries(['time-off-pending-count']);
      if (selectedRequest && selectedRequest.id === e.time_off_request_id) {
         queryClient.invalidateQueries(['time-off-audit', selectedRequest.id]);
      }
    }
  });

  const openAction = (action, request) => {
    setSelectedRequest(request);
    if (action === 'edit') setIsEditOpen(true);
    else if (action === 'view') setIsDrawerOpen(true);
    else setActionModals(prev => ({ ...prev, [action]: true }));
  };

  const closeActionModals = () => {
    setActionModals({ approve: false, reject: false, revoke: false, reopen: false, cancel: false });
    setIsEditOpen(false);
  };

  const tabs = [
    { id: 'pending', label: 'Pending' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
    { id: 'revoked', label: 'Revoked' },
    { id: 'admin-created', label: 'Admin-created' },
    { id: 'all', label: 'All Requests' },
  ];

  const getTypeColor = (type) => {
    switch(type) {
      case 'annual': return 'bg-blue-100 text-blue-800';
      case 'sick': return 'bg-amber-100 text-amber-800';
      case 'parental': return 'bg-purple-100 text-purple-800';
      case 'unpaid': return 'bg-gray-200 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'revoked': return 'bg-gray-100 text-gray-800 line-through';
      case 'cancelled': return 'bg-gray-100 text-gray-500';
      default: return 'bg-amber-100 text-amber-800';
    }
  };

  const renderActions = (request) => {
    return (
      <div className="flex gap-2 justify-end" onClick={e => e.stopPropagation()}>
        {request.status === 'pending' && (
          <>
            <button onClick={() => openAction('approve', request)} className="text-green-600 hover:text-green-900 font-medium">Approve</button>
            <button onClick={() => openAction('reject', request)} className="text-red-600 hover:text-red-900 font-medium whitespace-nowrap">Reject</button>
          </>
        )}
        {request.status === 'approved' && (
          <button onClick={() => openAction('revoke', request)} className="text-red-600 hover:text-red-900 font-medium text-xs border border-red-200 bg-red-50 px-2 py-1 rounded">Revoke</button>
        )}
        {request.status === 'rejected' && (
          <button onClick={() => openAction('reopen', request)} className="text-indigo-600 hover:text-indigo-900 font-medium">Reopen</button>
        )}
        <button onClick={() => openAction('edit', request)} className="text-gray-600 hover:text-gray-900">Edit</button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      
      {/* Top Bar */}
      <div className="bg-white px-8 py-6 border-b border-gray-200 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Time-off management</h1>
          {pendingData?.total > 0 && (
            <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-medium rounded-full">
              {pendingData.total} pending
            </span>
          )}
          {suspiciousData?.total_flags > 0 && (
            <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full flex items-center gap-1">
              <AlertCircle className="w-4 h-4" /> {suspiciousData.total_flags} flagged
            </span>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowSuspicious(!showSuspicious)}
            className={`px-4 py-2 text-sm font-medium rounded-md border ${showSuspicious ? 'bg-red-50 border-red-200 text-red-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
          >
            <AlertCircle className="w-4 h-4 inline mr-1" /> Suspicious activity
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Create request
          </button>
        </div>
      </div>

      {showSuspicious && (
        <SuspiciousPanel 
          onReviewEmployee={(id) => { setEmployeeIdFilter(id); setShowSuspicious(false); setActiveTab('all'); }} 
          onReviewRequest={(req) => { openAction('view', req); setShowSuspicious(false); }} 
        />
      )}

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-8">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === tab.id ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters */}
      <div className="px-8 py-4 bg-white border-b border-gray-200 flex items-center gap-4 text-sm flex-wrap shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search employee..."
            className="pl-9 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 w-64"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="py-2 border border-gray-300 rounded-md shadow-sm">
          <option value="">All Types</option>
          <option value="annual">Annual Leave</option>
          <option value="sick">Sick Leave</option>
          <option value="unpaid">Unpaid Leave</option>
          <option value="parental">Parental</option>
        </select>

        <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 p-1 rounded-md">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border-none bg-transparent text-sm py-1" />
          <span className="text-gray-400">→</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border-none bg-transparent text-sm py-1" />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isAdminCreated} onChange={e => setIsAdminCreated(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
          Admin-created only
        </label>
        
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isOverridden} onChange={e => setIsOverridden(e.target.checked)} className="rounded text-amber-600 focus:ring-amber-500 h-4 w-4" />
          Overridden only
        </label>
        
        {employeeIdFilter && (
          <span className="bg-indigo-50 text-indigo-700 px-2 py-1 flex items-center gap-1 rounded font-medium border border-indigo-200">
            Employee Filter Active <button onClick={() => setEmployeeIdFilter('')}><X className="w-3 h-3 hover:text-indigo-900" /></button>
          </span>
        )}

        {(search || typeFilter || dateFrom || dateTo || isAdminCreated || isOverridden) && (
          <button onClick={clearFilters} className="text-gray-500 hover:text-gray-700 border border-gray-300 bg-white px-3 py-1.5 rounded-md">Clear filters</button>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 p-8 overflow-auto">
        <div className="bg-white rounded-lg shadow ring-1 ring-black ring-opacity-5">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3.5 pl-4 pr-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-3 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-3 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                <th className="px-3 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                <th className="px-3 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-3 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                <th className="px-3 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="relative py-3.5 pl-3 pr-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {isLoading ? (
                <tr><td colSpan="8" className="py-10 text-center text-gray-500 animate-pulse">Loading requests...</td></tr>
              ) : data?.data?.length === 0 ? (
                <tr><td colSpan="8" className="py-10 text-center text-gray-500">No time-off requests found.</td></tr>
              ) : (
                data?.data?.map((request) => (
                  <tr key={request.id} onClick={() => openAction('view', request)} className="hover:bg-gray-50 cursor-pointer transition-colors">
                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium">
                          {request.employee?.first_name[0]}{request.employee?.last_name[0]}
                        </div>
                        <div className="ml-4">
                          <div className="font-medium text-gray-900">{request.employee?.first_name} {request.employee?.last_name}</div>
                          <div className="text-gray-500">{request.employee?.job_title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm">
                      <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 capitalize ${getTypeColor(request.type)}`}>
                        {request.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      {new Date(request.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric'})}
                      {' – '}
                      {new Date(request.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric'})}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 font-medium">
                      {request.days_count} days
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 uppercase ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                        {request.is_overridden && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500 text-white">
                            OVERRIDDEN
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${request.is_admin_created ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                        {request.is_admin_created ? 'Admin' : 'Self'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      {new Date(request.created_at).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm">
                      {renderActions(request)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination placeholder (assuming API returns pagination, but we just show a subtle note for now) */}
        {data?.total > 20 && (
          <div className="mt-4 text-sm text-gray-500 text-center">
            Showing {data.data.length} of {data.total} results. Standard pagination controls would be appended here.
          </div>
        )}
      </div>

      {/* Render Modals/Drawers */}
      <CreateTimeOffModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <EditTimeOffModal isOpen={isEditOpen} onClose={closeActionModals} request={selectedRequest} />
      <ApproveModal isOpen={actionModals.approve} onClose={closeActionModals} request={selectedRequest} />
      <RejectModal isOpen={actionModals.reject} onClose={closeActionModals} request={selectedRequest} />
      <RevokeModal isOpen={actionModals.revoke} onClose={closeActionModals} request={selectedRequest} />
      <ReopenModal isOpen={actionModals.reopen} onClose={closeActionModals} request={selectedRequest} />
      <CancelModal isOpen={actionModals.cancel} onClose={closeActionModals} request={selectedRequest} />
      
      <TimeOffDetailDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        request={selectedRequest} 
        onAction={(action, req) => { setIsDrawerOpen(false); openAction(action, req); }} 
      />
    </div>
  );
}
