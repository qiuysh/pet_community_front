export interface SearchResult {
  users: UserSearchResult[];
  posts: PostSearchResult[];
  topics: TopicSearchResult[];
}

export interface UserSearchResult {
  id: number;
  nickname: string;
  avatar: string;
  followersCount: number;
}

export interface PostSearchResult {
  id: number;
  userId: number;
  userNickname: string;
  userAvatar: string;
  content: string;
  images?: string[];
  video?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface TopicSearchResult {
  id: number;
  name: string;
  description: string;
  cover: string;
  postsCount: number;
}

export interface SearchHistoryInfo {
  id: number;
  userId: number;
  keyword: string;
  createdAt: string;
}

export interface HotKeywordInfo {
  id: number;
  keyword: string;
  searchCount: number;
  rank: number;
}

export interface TopicCategoryInfo {
  id: number;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  status: number;
}

export interface TopicDetailInfo {
  id: number;
  name: string;
  description: string;
  cover: string;
  categoryId?: number;
  postsCount: number;
  /** 分享数（用户选择分享平台后累加） */
  sharesCount: number;
  status: number;
  participantsCount: number;
  isParticipated: boolean;
  createdAt: string;
}

export interface RecommendPostInfo {
  id: number;
  userId: number;
  userNickname: string;
  userAvatar: string;
  content: string;
  images?: string[];
  video?: string;
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isPinned: number;
  isFeatured: number;
  isLiked: boolean;
  isFavorited: boolean;
  createdAt: string;
}

export interface RecommendResponse {
  list: RecommendPostInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface RankingPost {
  id: number;
  userId: number;
  userNickname: string;
  userAvatar: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  hotScore: number;
  createdAt: string;
}

export interface RankingUser {
  id: number;
  nickname: string;
  avatar: string;
  followersCount: number;
  postsCount: number;
  hotScore: number;
}

export interface RankingTopic {
  id: number;
  name: string;
  description: string;
  cover: string;
  postsCount: number;
  hotScore: number;
}

export interface RankingResponse {
  posts: RankingPost[];
  users: RankingUser[];
  topics: RankingTopic[];
}

/** 热门榜单时间维度 */
export type RankingPeriod = 'day' | 'week' | 'month';

/** 榜单时间维度选项（筛选标签文案与 URL 参数白名单共用） */
export const RankingPeriodOptions: Array<{ value: RankingPeriod; label: string }> = [
  { value: 'day', label: '今日' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
];

/** 榜单时间维度合法值白名单（URL 参数校验用，与选项数组同源） */
export const RankingPeriodValues = RankingPeriodOptions.map((o) => o.value);

export interface CategoryPostResponse {
  list: RecommendPostInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TagCloudItem {
  id: number;
  name: string;
  count: number;
  hot: number;
}

export interface TagCloudResponse {
  tags: TagCloudItem[];
}

export interface TopicCreateRequest {
  name: string;
  description?: string;
  cover?: string;
  /** 0 或不传 = 未分类；>0 须为启用中的分类 */
  categoryId?: number;
}