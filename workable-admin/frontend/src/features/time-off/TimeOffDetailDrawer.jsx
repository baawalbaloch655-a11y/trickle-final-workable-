import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTimeOffAudit } from '../../api/timeoff';
import { X, CheckCircle, XCircle, AlertTriangle, Edit, RotateCcw, UserPlus, Fingerprint } from 'lucide-react';

export default function TimeOffDetailDrawer({ isOpen, onClose, request, onAction }) {
  const { data: auditLogs, isLoading: isAuditLoading } = useQuery({
    queryKey: ['time-off-audit', request?.id],
    queryFn: () => getTimeOffAudit(request.id),
    enabled: !!request?.id && isOpen,
  });

  if (!isOpen || !request) return null;

  const getActionIcon = (action) => {
    switch(action) {
      case 'created_on_behalf': return <UserPlus className="w-5 h-5 text-purple-500" />;
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'force_approved': return <CheckCircle className="w-5 h-5 text-green-600 fill-green-100" />;
      case 'force_rejected': return <XCircle className="w-5 h-5 text-red-600 fill-red-100" />;
      case 'revoked': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'reopened': return <RotateCcw className="w-5 h-5 text-amber-500" />;
      case 'edited': return <Edit className="w-5 h-5 text-blue-500" />;
      case 'cancelled': return <X className="w-5 h-5 text-gray-400" />;
      default: return <div className="w-2 h-2 rounded-full bg-gray-400" />;
    }
  };

  const getActionTitle = (log) => {
    const adminMode = log.performed_by?.first_name ? `${log.performed_by.first_name} ${log.performed_by.last_name}` : 'System';
    switch(log.action) {
      case 'created_on_behalf': return `Created on behalf by ${adminMode}`;
      case 'approved': return `Approved by ${adminMode}`;
      case 'rejected': return `Rejected by ${adminMode}`;
      case 'force_approved': return `Force approved by ${adminMode}`;
      case 'force_rejected': return `Force rejected by ${adminMode}`;
      case 'revoked': return `Revoked by ${adminMode}`;
      case 'reopened': return `Reopened to pending by ${adminMode}`;
      case 'edited': return `Edited by ${adminMode}`;
      case 'cancelled': return `Cancelled by ${adminMode}`;
      default: return log.action;
    }
  };

  const remainingAnnual = request?.employee_balance?.remaining_annual || 0;
  const usedAnnual = request?.employee_balance?.used_annual || 0;
  const totalAnnual = request?.employee_balance?.annual_entitlement || 20;
  const annualPerc = Math.min((usedAnnual / totalAnnual) * 100, 100);

  const usedSick = request?.employee_balance?.used_sick || 0;
  const totalSick = request?.employee_balance?.sick_entitlement || 10;
  const sickPerc = Math.min((usedSick / totalSick) * 100, 100);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-gray-500/75" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-xl flex flex-col h-full transform transition-transform border-l border-gray-200">
        
        {/* Header */}
        <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-lg font-medium text-indigo-700">
              {request.employee?.first_name[0]}{request.employee?.last_name[0]}
            </div>
            <div>
              <h2 className="text-lg font-medium text-gray-900 leading-tight">
                {request.employee?.first_name} {request.employee?.last_name}
              </h2>
              <p className="text-sm text-gray-500">{request.employee?.department?.name || 'Department'} · {request.employee?.job_title || 'Position'}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500 mt-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-8">
            
            {/* Request Summary */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium uppercase
                  ${request.status === 'approved' ? 'bg-green-100 text-green-800' :
                    request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    request.status === 'revoked' ? 'bg-gray-100 text-gray-800 line-through' :
                    request.status === 'cancelled' ? 'bg-gray-100 text-gray-500' :
                    'bg-amber-100 text-amber-800'}`}>
                  {request.status}
                </span>
                {request.is_overridden && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-amber-500 text-white">
                    OVERRIDDEN
                  </span>
                )}
                {request.is_admin_created && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-purple-500 text-white">
                    ADMIN CREATED
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 font-medium text-xs uppercase tracking-wider">Type</p>
                  <p className="mt-1 text-gray-900 capitalize font-medium">{request.type} Leave</p>
                </div>
                <div>
                  <p className="text-gray-500 font-medium text-xs uppercase tracking-wider">Duration</p>
                  <p className="mt-1 text-gray-900 font-medium">{request.days_count} working days</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500 font-medium text-xs uppercase tracking-wider">Date Range</p>
                  <p className="mt-1 text-gray-900">
                    {new Date(request.start_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    <span className="mx-2 text-gray-400">→</span>
                    {new Date(request.end_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                {request.reason && (
                  <div className="col-span-2">
                    <p className="text-gray-500 font-medium text-xs uppercase tracking-wider">Reason provided</p>
                    <p className="mt-1 text-gray-900 bg-gray-50 italic p-3 rounded-md border border-gray-100">{request.reason}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Balance Impact */}
            <section className="bg-slate-50 border border-slate-200 rounded-lg p-5">
              <h3 className="text-sm font-medium text-gray-900 mb-4">Current Employee Balance</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">Annual Leave</span>
                    <span className="text-gray-500">{usedAnnual}/{totalAnnual} days used ({remainingAnnual} left)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${annualPerc > 80 ? 'bg-red-500' : annualPerc > 60 ? 'bg-amber-500' : 'bg-blue-500'}`} 
                      style={{ width: `${annualPerc}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">Sick Leave</span>
                    <span className="text-gray-500">{usedSick}/{totalSick} days used</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-emerald-500" 
                      style={{ width: `${sickPerc}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Audit Trail Timeline */}
            <section>
              <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-gray-400" />
                Audit Trail
              </h3>

              {isAuditLoading ? (
                <div className="text-sm text-gray-500 text-center py-4 animate-pulse">Loading audit history...</div>
              ) : auditLogs && auditLogs.length > 0 ? (
                <div className="flow-root">
                  <ul className="-mb-8">
                    {auditLogs.map((log, logIdx) => (
                      <li key={log.id}>
                        <div className="relative pb-8">
                          {logIdx !== auditLogs.length - 1 ? (
                            <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                          ) : null}
                          <div className="relative flex space-x-3 items-start">
                            <div>
                              <span className="h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white bg-white">
                                {getActionIcon(log.action)}
                              </span>
                            </div>
                            <div className="flex flex-col min-w-0 flex-1 pt-1.5 space-y-1">
                              <div>
                                <p className="text-sm text-gray-900 font-medium">{getActionTitle(log)}</p>
                              </div>
                              {log.note && (
                                <div className="mt-1 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded p-2 italic">
                                  "{log.note}"
                                </div>
                              )}
                              <div className="flex justify-between items-center whitespace-nowrap text-[11px] text-gray-400 mt-1">
                                <span>{new Date(log.created_at).toLocaleString()}</span>
                                <span title="IP Address" className="font-mono">{log.ip_address}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-md border border-gray-100">No audit logs found for this request.</p>
              )}
            </section>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-gray-50 flex gap-2 overflow-x-auto">
          {request.status === 'pending' && (
            <>
              <button onClick={() => onAction('approve', request)} className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Approve</button>
              <button onClick={() => onAction('reject', request)} className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Reject</button>
              <button onClick={() => onAction('edit', request)} className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100">Edit</button>
              <button onClick={() => onAction('cancel', request)} className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50">Cancel</button>
            </>
          )}

          {request.status === 'approved' && (
            <>
              <button onClick={() => onAction('revoke', request)} className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Revoke</button>
              <button onClick={() => onAction('reject', request)} className="px-3 py-1.5 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700">Force Reject</button>
              <button onClick={() => onAction('edit', request)} className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100">Edit</button>
            </>
          )}

          {request.status === 'rejected' && (
            <>
              <button onClick={() => onAction('reopen', request)} className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Reopen</button>
              <button onClick={() => onAction('approve', request)} className="px-3 py-1.5 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700">Force Approve</button>
              <button onClick={() => onAction('edit', request)} className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100">Edit</button>
            </>
          )}
          
          {(request.status === 'revoked' || request.status === 'cancelled') && (
            <p className="text-sm text-gray-500 py-1.5">No further actions available.</p>
          )}
        </div>
      </div>
    </>
  );
}
