import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getPendingReviews: vi.fn(),
  getReviewHistory: vi.fn(),
  getTopicCategories: vi.fn(),
}));

vi.mock('../../api/admin', () => ({
  getPendingReviews: mocks.getPendingReviews,
  getReviewHistory: mocks.getReviewHistory,
}));
vi.mock('../../api/discovery', () => ({
  getTopicCategories: mocks.getTopicCategories,
}));
vi.mock('../../utils/toastManager', () => ({
  showErrorToast: vi.fn(),
  showSuccessToast: vi.fn(),
}));
vi.mock('../../hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: vi.fn(async () => true), confirmDialog: null }),
}));

import { AdminReviewPage } from './adminReviewPage';

describe('AdminReviewPage 话题分类筛选', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getReviewHistory.mockResolvedValue({ list: [], total: 0 });
    mocks.getTopicCategories.mockResolvedValue([
      { id: 1, name: '日常分享', description: '', icon: '', sortOrder: 1, status: 1 },
      { id: 2, name: '健康医疗', description: '', icon: '', sortOrder: 2, status: 1 },
    ]);
    mocks.getPendingReviews.mockResolvedValue({
      list: [
        {
          id: 7,
          type: 'topic',
          content: '带分类的话题',
          userId: 1,
          username: '话题作者',
          avatar: '',
          status: 0,
          categoryId: 1,
          categoryName: '日常分享',
          createdAt: '2026-12-09T10:00:00Z',
        },
      ],
      total: 1,
      page: 1,
      size: 20,
    });
  });

  it('话题页展示分类列，切换分类后带 categoryId 重新请求', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/reviews?type=topic']}>
        <AdminReviewPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('gridcell', { name: '日常分享' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: '分类' })).toBeTruthy();

    fireEvent.click(screen.getByLabelText('话题分类'));
    fireEvent.click(await screen.findByRole('option', { name: '健康医疗' }));

    await waitFor(() => {
      expect(mocks.getPendingReviews).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'topic', categoryId: 2 }),
      );
    });
  });
});
