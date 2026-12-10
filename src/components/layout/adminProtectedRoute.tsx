import { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminStore } from '../../stores/adminStore';
import { canAccessAdminMenu, readRoleFromAdminToken } from '../../utils/adminRole';
import { reportError } from '../../utils/errorReport';

interface AdminProtectedRouteProps {
  children: ReactNode;
  /** 侧栏菜单 key；传入后按角色校验页面权限（仅体验层，接口鉴权仍以后端为准） */
  menuKey?: string;
}

/** 后台路由守卫：未登录跳转 /admin/login，角色无权访问时回驾驶舱 */
export function AdminProtectedRoute({ children, menuKey }: AdminProtectedRouteProps) {
  const token = useAdminStore((s) => s.token);
  const admin = useAdminStore((s) => s.admin);
  const location = useLocation();
  const role = admin?.role || readRoleFromAdminToken(token);
  const denied = !!token && !!menuKey && !canAccessAdminMenu(role, menuKey);

  useEffect(() => {
    if (denied) {
      reportError('后台页面越权访问', new Error(`role=${role ?? 'unknown'} menu=${menuKey}`), '当前角色无权访问该页面');
    }
  }, [denied, menuKey, role]);

  if (!token) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (denied) {
    return <Navigate to="/admin/dashboard" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
