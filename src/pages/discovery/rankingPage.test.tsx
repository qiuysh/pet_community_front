import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { RankingResponse } from '../../types/discovery';

const getHotRankingMock = vi.fn();

vi.mock('../../api/discovery', () => ({
  getHotRanking: (...args: unknown[]) => getHotRankingMock(...args),
}));

import { RankingPage } from './rankingPage';

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/ranking?period=day']}>
      <RankingPage />
    </MemoryRouter>,
  );

const emptyData: RankingResponse = { posts: [], users: [], topics: [] };

describe('RankingPage 空态', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getHotRankingMock.mockResolvedValue(emptyData);
  });

  it('三块都无数据时，每块各自显示空态而非只剩标题', async () => {
    renderPage();

    expect(await screen.findByText('今日暂无热门动态')).toBeInTheDocument();
    expect(screen.getByText('今日暂无人气用户')).toBeInTheDocument();
    expect(screen.getByText('今日暂无话题热度')).toBeInTheDocument();
    // 三个分区标题仍在，但列表为空时不再只留光秃秃的标题
    expect(screen.getByRole('heading', { name: '热门动态' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '人气用户' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '话题热度' })).toBeInTheDocument();
  });

  it('部分板块无数据时只在该块显示空态，其它块正常渲染', async () => {
    getHotRankingMock.mockResolvedValue({
      posts: [{
        id: 9,
        userId: 3,
        userNickname: '旺财',
        userAvatar: '',
        content: '热门动态内容',
        likesCount: 10,
        commentsCount: 2,
        sharesCount: 1,
        hotScore: 17,
        createdAt: '2026-11-25T10:00:00Z',
      }],
      users: [],
      topics: [],
    } satisfies RankingResponse);

    renderPage();

    expect(await screen.findByText('热门动态内容')).toBeInTheDocument();
    expect(screen.queryByText('今日暂无热门动态')).not.toBeInTheDocument();
    expect(screen.getByText('今日暂无人气用户')).toBeInTheDocument();
    expect(screen.getByText('今日暂无话题热度')).toBeInTheDocument();
  });

  it('数据加载失败时显示失败态，不误报为「排不上榜」', async () => {
    getHotRankingMock.mockRejectedValue(new Error('boom'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderPage();

    expect(await screen.findByText('榜单加载失败')).toBeInTheDocument();
    expect(screen.queryByText('暂时排不上榜')).not.toBeInTheDocument();
    expect(screen.queryByText('今日暂无热门动态')).not.toBeInTheDocument();
    errorSpy.mockRestore();
  });
});
