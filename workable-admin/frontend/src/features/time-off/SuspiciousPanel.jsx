import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSuspiciousTimeOff } from '../../api/timeoff';
import { AlertCircle, Clock, ShieldAlert, ArrowRight } from 'lucide-react';

export default function SuspiciousPanel({ onReviewEmployee, onReviewRequest }) {
  const { data, isLoading } = useQuery({
    queryKey: ['time-off-suspicious'],
    queryFn: getSuspiciousTimeOff,
  });

  if (isLoading) return <div className="p-8 text-center text-sm text-gray-500 animate-pulse bg-red-50/50 border-b border-red-100">Scanning activity...</div>;
  if (!data) return null;

  const totalFlags = data.total_flags || 0;

  if (totalFlags === 0) {
    return (
      <div className="bg-emerald-50 border-b border-emerald-100 p-8 text-center flex flex-col items-center">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-3">
          <ShieldAlert className="w-6 h-6 text-emerald-600" />
        </div>
        <h3 className="text-emerald-900 font-medium text-lg">System clean</h3>
        <p className="text-emerald-700 text-sm mt-1">No suspicious activity or excessive leave patterns detected.</p>
      </div>
    );
  }

  return (
    <div className="bg-red-50/30 border-b border-red-100/50 block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <h2 className="text-xl font-bold text-gray-900 leading-tight">Attention Required: {totalFlags} flags detected</h2>
        </div>

        <div className="space-y-8">
          
          {/* A. OVERUSE ALERTS */}
          {data.overuse?.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                Leave Entitlement Overuse ({data.overuse.length})
              </h3>
              <p className="text-sm text-gray-500 mb-4">Employees who have used more than 80% of their annual leave entitlement.</p>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.overuse.map((flag, idx) => (
                  <div key={idx} className="bg-white rounded-lg shadow-sm border border-red-200 overflow-hidden hover:border-red-300 transition-colors">
                    <div className="p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-medium text-gray-600">
                          {flag.employee.first_name[0]}{flag.employee.last_name[0]}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{flag.employee.first_name} {flag.employee.last_name}</h4>
                          <p className="text-xs text-gray-500">{flag.employee.job_title}</p>
                        </div>
                      </div>
                      
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="font-medium text-gray-700">Usage</span>
                        <span className="font-bold text-red-600">{flag.percentage}% ({flag.used_days}/{flag.entitlement})</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mb-4">
                        <div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${Math.min(flag.percentage, 100)}%` }}></div>
                      </div>

                      <button 
                        onClick={() => onReviewEmployee(flag.employee.id)}
                        className="w-full text-center text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 py-2 rounded transition-colors flex justify-center items-center gap-1"
                      >
                        Review requests <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* B. LONG REQUESTS */}
          {data.long_requests?.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-500" />
                Extended Single Requests ({data.long_requests.length})
              </h3>
              <p className="text-sm text-gray-500 mb-4">Individual requests longer than 10 consecutive working days.</p>
              
              <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.long_requests.map((item) => (
                      <tr key={item.request.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.request.employee.first_name} {item.request.employee.last_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{item.request.type}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">{item.request.days_count} days</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${item.request.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                            {item.request.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => onReviewRequest(item.request)} className="text-indigo-600 hover:text-indigo-900 font-medium">Review</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* C. REVOKED HISTORY */}
          {data.revoked?.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500" />
                Recent Confirmed Misuse ({data.revoked.length})
              </h3>
              <p className="text-sm text-gray-500 mb-4">Leave instances historically revoked by admins.</p>
              
              <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Misuse Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revoked By</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.revoked.map((item) => (
                      <tr key={item.request.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.request.employee.first_name} {item.request.employee.last_name}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 italic max-w-lg truncate">
                          "{item.request.revoke_reason}"
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.request.revoked_by ? `${item.request.revoked_by.first_name} ${item.request.revoked_by.last_name}` : 'Unknown'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
}
