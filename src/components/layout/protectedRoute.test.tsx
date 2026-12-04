import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import type { AuthStatus } from '../../stores/userStore';

// 守卫读的是 useUserStore((s) => s.authStatus)，mock 必须尊重 selector，
// 否则返回的是 undefined，anonymous / bootstrapping 分支永远进不去。
const mockAuthStatus = vi.fn();

vi.mock('../../stores/userStore', () => ({
  useUserStore: (selector?: (s: { authStatus: AuthStatus }) => unknown) => {
    const state = { authStatus: mockAuthStatus() };
    return typeof selector === 'function' ? selector(state) : state;
  },
}));

import { ProtectedRoute } from './protectedRoute';

/** 登录页探针：暴露 Navigate 携带的来源路径（state.from） */
function LoginProbe() {
  const location = useLocation();
  return (
    <div data-testid="login-page">
      登录页
      <span data-testid="login-from">{String(location.state?.from ?? '')}</span>
    </div>
  );
}

interface RenderOptions {
  requireLogin?: boolean;
  initialPath?: string;
}

const renderWithRouter = (authStatus: AuthStatus, options: RenderOptions = {}) => {
  const { requireLogin = true, initialPath = '/protected' } = options;
  mockAuthStatus.mockReturnValue(authStatus);
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path={initialPath.split('?')[0]}
          element={
            <ProtectedRoute requireLogin={requireLogin}>
              <div data-testid="protected-content">受保护内容</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('anonymous 且需要登录时跳转登录页', () => {
    renderWithRouter('anonymous');
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('ready 时显示受保护内容', () => {
    renderWithRouter('ready');
    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    expect(screen.queryByTestId('login-page')).not.toBeInTheDocument();
  });

  it('bootstrapping 时显示加载占位，不误放行也不误踢登录', () => {
    renderWithRouter('bootstrapping');
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    expect(screen.getByRole('status').textContent).toContain('加载中');
    expect(screen.queryByTestId('login-page')).not.toBeInTheDocument();
  });

  it('requireLogin=false 时 anonymous 也显示内容', () => {
    renderWithRouter('anonymous', { requireLogin: false });
    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('跳转登录页时携带来源路径（含 query）', () => {
    renderWithRouter('anonymous', { initialPath: '/admin/settings?tab=1' });
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
    expect(screen.getByTestId('login-from').textContent).toBe('/admin/settings?tab=1');
  });
});
