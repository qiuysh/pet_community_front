import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const mockUseAdminStore = vi.fn();
vi.mock('../../utils/errorReport', () => ({ reportError: vi.fn() }));

vi.mock('../../stores/adminStore', () => ({
  useAdminStore: (selector?: (s: { token: string | null; admin: { role?: string } | null }) => unknown) => {
    const state = mockUseAdminStore();
    return typeof selector === 'function' ? selector(state) : state;
  },
}));

import { AdminProtectedRoute } from './adminProtectedRoute';
import { reportError } from '../../utils/errorReport';

describe('AdminProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('无 token 时跳转后台登录页', () => {
    mockUseAdminStore.mockReturnValue({ token: null });
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <div data-testid="admin-content">后台内容</div>
              </AdminProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div data-testid="admin-login">后台登录</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.queryByTestId('admin-content')).not.toBeInTheDocument();
    expect(screen.getByTestId('admin-login')).toBeInTheDocument();
  });

  it('有 token 时显示受保护内容', () => {
    mockUseAdminStore.mockReturnValue({ token: 'admin-token' });
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <div data-testid="admin-content">后台内容</div>
              </AdminProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div data-testid="admin-login">后台登录</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('admin-content')).toBeInTheDocument();
  });

  function renderWithRole(role: string | undefined) {
    mockUseAdminStore.mockReturnValue({ token: 'admin-token', admin: role ? { role } : null });
    return render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <Routes>
          <Route
            path="/admin/users"
            element={
              <AdminProtectedRoute menuKey="users">
                <div data-testid="admin-content">后台内容</div>
              </AdminProtectedRoute>
            }
          />
          <Route path="/admin/dashboard" element={<div data-testid="admin-dashboard">驾驶舱</div>} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('角色无权时回驾驶舱并提示', () => {
    renderWithRole('service');
    expect(screen.queryByTestId('admin-content')).not.toBeInTheDocument();
    expect(screen.getByTestId('admin-dashboard')).toBeInTheDocument();
    expect(reportError).toHaveBeenCalled();
  });

  it('角色有权时显示受保护内容', () => {
    renderWithRole('super_admin');
    expect(screen.getByTestId('admin-content')).toBeInTheDocument();
    expect(reportError).not.toHaveBeenCalled();
  });

  it('角色未知时按最低权限处理，回驾驶舱', () => {
    renderWithRole(undefined);
    expect(screen.getByTestId('admin-dashboard')).toBeInTheDocument();
  });
});
