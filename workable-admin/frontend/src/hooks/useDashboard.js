import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getDashboard, approveTimeOff, rejectTimeOff } from '../api/dashboard';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
    refetchInterval: 30000,
    staleTime: 10000,
  });
}

export function useApproveTimeOff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => approveTimeOff(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
  });
}

export function useRejectTimeOff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => rejectTimeOff(id, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
  });
}
