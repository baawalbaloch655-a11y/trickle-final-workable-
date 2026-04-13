import { apiClient } from './axios';

export const getPortalDashboard  = ()      => apiClient.get('/portal/dashboard').then(r => r.data);
export const getLeaveBalance     = (year)  => apiClient.get('/portal/leave-balance', { params: { year } }).then(r => r.data);
export const requestTimeOff      = (data)  => apiClient.post('/portal/time-off', data).then(r => r.data);
export const approveTimeOff      = (id)    => apiClient.patch(`/portal/time-off/${id}/approve`).then(r => r.data);
export const rejectTimeOff       = (id, reason) => apiClient.patch(`/portal/time-off/${id}/reject`, { reason }).then(r => r.data);
export const getTeamCalendar     = (month, year) => apiClient.get('/portal/team-calendar', { params: { month, year } }).then(r => r.data);
export const getWhosIn           = ()      => apiClient.get('/portal/whos-in').then(r => r.data);
export const getHolidays         = (year, country) => apiClient.get('/portal/holidays', { params: { year, country } }).then(r => r.data);
export const getTimesheet        = (month, year, employeeId) => apiClient.get('/portal/timesheet', { params: { month, year, employee_id: employeeId } }).then(r => r.data);
export const getProfile          = ()      => apiClient.get('/portal/profile').then(r => r.data);
export const clockIn             = ()      => apiClient.post('/portal/clock-in').then(r => r.data);
export const clockOut            = ()      => apiClient.post('/portal/clock-out').then(r => r.data);
export const getDirectory        = (search) => apiClient.get('/portal/directory', { params: { search } }).then(r => r.data);
export const broadcastHoliday    = (data)   => apiClient.post('/portal/broadcast-holiday', data).then(r => r.data);
export const getAttendanceRecords = (params) => apiClient.get('/portal/attendance', { params }).then(r => r.data);
export const approveAttendance    = (id)     => apiClient.patch(`/portal/attendance/${id}/approve`).then(r => r.data);
