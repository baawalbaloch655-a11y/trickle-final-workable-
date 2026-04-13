import { useAuthStore } from '../store/authStore';

/**
 * Returns true if the current user has the given permission.
 * Super Admin always returns true regardless of permission key.
 *
 * @param {string} permission - e.g. 'view_candidates', 'create_jobs'
 * @returns {boolean}
 */
export const usePermission = (permission) => {
    const { user } = useAuthStore();
    if (!user?.role) return false;
    if (user.role.name === 'Super Admin') return true;
    return user.role.permissions?.[permission] === true;
};

/**
 * Returns the full permissions object for the current user's role.
 * Super Admin gets all permissions set to true.
 */
export const usePermissions = () => {
    const { user } = useAuthStore();
    if (!user?.role) return {};
    if (user.role.name === 'Super Admin') {
        // Super Admin has all permissions
        const all = {};
        Object.keys(user.role.permissions ?? {}).forEach(k => { all[k] = true; });
        return all;
    }
    return user.role.permissions ?? {};
};

/**
 * Returns true if the current user is a Super Admin.
 */
export const useIsSuperAdmin = () => {
    const { user } = useAuthStore();
    return user?.role?.name === 'Super Admin';
};
