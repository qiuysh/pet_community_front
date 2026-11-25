import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useRanking, RankingPeriod } from '../../hooks/useRanking';
import { getDefaultUserAvatar } from '../../utils/avatarUtils';
import { Flame, Heart, MessageCircle, Share2 } from 'lucide-react';
import { Avatar } from '../../components/ui/avatar';
import { FilterChip } from '../../components/ui/filterChip';
import { EmptyState } from '../../components/ui/emptyState';
import { Skeleton } from '../../components/ui/skeleton';
import { ICON_SIZE, iconStroke } from '../../styles/iconSize';
import { formatCount } from '../../utils/format';
import './rankingPage.scss';

const metaIconProps = {
  size: ICON_SIZE.inline,
  strokeWidth: iconStroke(ICON_SIZE.inline),
  'aria-hidden': true as const,
};

export const RankingPage = () => {
  const { loading, data, period, setPeriod } = useRanking();

  const periods: { value: RankingPeriod; label: string }[] = [
    { value: 'day', label: '今日' },
    { value: 'week', label: '本周' },
    { value: 'month', label: '本月' },
  ];
  const periodLabel = periods.find((p) => p.value === period)?.label ?? '今日';

  /** 单块榜单为空时给出说明，避免只剩标题、列表空白 */
  const renderSection = (title: string, isEmpty: boolean, list: ReactNode, emptyLabel: string) => (
    <div className="ranking-section">
      <div className="section-header">
        <h2 className="page-section-title section-title">{title}</h2>
      </div>
      {isEmpty ? (
        <EmptyState compact title={`${periodLabel}暂无${emptyLabel}`} description="换个时段试试，或稍后再来" />
      ) : (
        <div className="ranking-list motion-list">{list}</div>
      )}
    </div>
  );

  return (
    <div className="ranking-page">
      <div className="page-header">
        <h1 className="page-content-title flex items-center justify-center gap-2 text-balance">
          <Flame size={ICON_SIZE.action} strokeWidth={iconStroke(ICON_SIZE.action)} aria-hidden="true" />
          <span>热门排行</span>
        </h1>
        <p className="header-subtitle">{periodLabel}最火动态、人气宠友与话题热度都在这</p>
        <div className="period-tabs flex flex-wrap gap-2">
          {periods.map((p) => (
            <FilterChip
              key={p.value}
              active={period === p.value}
              onClick={() => setPeriod(p.value as 'day' | 'week' | 'month')}
              className="period-tab"
            >
              {p.label}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="ranking-main">
        {loading ? (
          <div className="ranking-section space-y-4 p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="ranking-item flex gap-3 items-center">
                <Skeleton className="h-6 w-6 shrink-0" />
                <Skeleton circle className="avatar w-10 h-10" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-40 mb-2" />
                  <Skeleton className="h-3 w-full max-w-sm" />
                </div>
              </div>
            ))}
          </div>
        ) : !data ? (
          <EmptyState title="榜单加载失败" description="请稍后重试" />
        ) : (
          <>
            {renderSection(
              '热门动态',
              (data.posts || []).length === 0,
              (data.posts || []).slice(0, 10).map((post, index) => (
                  <div key={post.id} className={`ranking-item ${index < 3 ? 'top-three' : ''}`}>
                    <span className={`rank ${index === 0 ? 'first' : index === 1 ? 'second' : index === 2 ? 'third' : ''}`}>
                      {index + 1}
                    </span>
                    <div className="item-content">
                      <Link to={`/posts/${post.id}`} className="post-link">
                        <div className="post-header">
                          <Avatar src={post.userAvatar || getDefaultUserAvatar()} name={post.userNickname} className="avatar" />
                          <span className="entity-name nickname">{post.userNickname}</span>
                        </div>
                        <div className="post-content">{post.content}</div>
                      </Link>
                      <div className="post-stats tabular-nums">
                        <span className="stat-item flex items-center gap-1"><Heart {...metaIconProps} /><span>{formatCount(post.likesCount)}</span></span>
                        <span className="stat-item flex items-center gap-1"><MessageCircle {...metaIconProps} /><span>{formatCount(post.commentsCount)}</span></span>
                        <span className="stat-item flex items-center gap-1"><Share2 {...metaIconProps} /><span>{formatCount(post.sharesCount)}</span></span>
                      </div>
                    </div>
                    <span className="hot-score flex items-center gap-1"><Flame {...metaIconProps} /><span>{post.hotScore}</span></span>
                  </div>
                )),
              '热门动态',
            )}

            {renderSection(
              '人气用户',
              (data.users || []).length === 0,
              (data.users || []).slice(0, 10).map((user, index) => (
                  <Link key={user.id} to={`/profile/${user.id}`} className="ranking-item user-item">
                    <span className={`rank ${index === 0 ? 'first' : index === 1 ? 'second' : index === 2 ? 'third' : ''}`}>
                      {index + 1}
                    </span>
                    <Avatar src={user.avatar || getDefaultUserAvatar()} name={user.nickname} className="avatar" />
                    <div className="user-info">
                      <div className="entity-name nickname">{user.nickname}</div>
                      <div className="stats tabular-nums">
                        <span>{formatCount(user.followersCount)}粉丝</span>
                        <span>{formatCount(user.postsCount)}动态</span>
                      </div>
                    </div>
                    <span className="hot-score flex items-center gap-1"><Flame {...metaIconProps} /><span>{user.hotScore}</span></span>
                  </Link>
                )),
              '人气用户',
            )}

            {renderSection(
              '话题热度',
              (data.topics || []).length === 0,
              (data.topics || []).slice(0, 10).map((topic, index) => (
                  <Link key={topic.id} to={`/topics/${topic.id}`} className="ranking-item topic-item">
                    <span className={`rank ${index === 0 ? 'first' : index === 1 ? 'second' : index === 2 ? 'third' : ''}`}>
                      {index + 1}
                    </span>
                    <div className="topic-info">
                      <div className="entity-name topic-name">{topic.name}</div>
                      <div className="topic-desc">{topic.description}</div>
                    </div>
                    <div className="topic-stats tabular-nums">
                      <span>{formatCount(topic.postsCount)} 动态</span>
                      <span className="hot-score flex items-center gap-1"><Flame {...metaIconProps} /><span>{topic.hotScore}</span></span>
                    </div>
                  </Link>
                )),
              '话题热度',
            )}
          </>
        )}
      </div>
    </div>
  );
};