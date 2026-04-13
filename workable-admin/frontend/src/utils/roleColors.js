export const getRoleBadgeVariant = (role) => {
  switch (role) {
    case 'super_admin': return 'purple';
    case 'admin': return 'blue';
    case 'recruiting_admin': return 'blue';
    case 'manager': return 'green';
    case 'hiring_manager': return 'green';
    case 'interviewer': return 'yellow';
    case 'contributor': return 'indigo';
    case 'reviewer': return 'orange';
    case 'employee': return 'gray';
    case 'external_recruiter': return 'pink';
    default: return 'gray';
  }
};

export const formatRoleName = (role) => {
  if (!role) return '';
  return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

export const getStatusBadgeVariant = (status) => {
  switch (status) {
    case 'active': return 'green';
    case 'inactive': return 'gray';
    case 'pending': return 'yellow';
    default: return 'gray';
  }
};
