import { REPORT_REASON_LABELS } from '../constants/dictionaries';
import { Visibility } from './common';

export interface TopicInfo {
  id: number;
  name: string;
  description: string;
  cover: string;
  postsCount: number;
  status: number;
}

export interface PostInfo {
  id: number;
  userId: number;
  userNickname: string;
  userAvatar: string;
  content: string;
  images?: string[];
  video?: string;
  petIds?: number[];
  topicIds?: number[];
  topics?: TopicInfo[];
  pets?: Array<{
    id: number;
    userId?: number;
    name: string;
    avatar?: string;
    accessible?: boolean;
  }>;
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  visibility: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  favoritesCount: number;
  isPinned: number;
  isFeatured: number;
  isLiked: boolean;
  isFavorited: boolean;
  status: number;
  publishAt?: string;
  createdAt: string;
}

export interface PostCreateRequest {
  content?: string;
  images?: string[];
  video?: string;
  petIds?: number[];
  topicIds?: number[];
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  visibility?: number;
  atUsers?: number[];
  publishAt?: string;
}

export interface PostUpdateRequest {
  content?: string;
  images?: string[];
  petIds?: number[];
  topicIds?: number[];
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  visibility?: number;
  atUsers?: number[];
  publishAt?: string;
}

export interface PostListParams {
  userId?: number;
  petId?: number;
  topicId?: number;
  type?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

export interface PostListResponse {
  list: PostInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CommentInfo {
  id: number;
  postId: number;
  userId: number;
  userNickname: string;
  userAvatar: string;
  parentId: number;
  replyToId?: number;
  replyToName?: string;
  content: string;
  atUsers?: number[];
  likesCount: number;
  isLiked: boolean;
  children?: CommentInfo[];
  status: number;
  createdAt: string;
}

export interface CommentCreateRequest {
  postId: number;
  parentId?: number;
  replyToId?: number;
  content: string;
  atUsers?: number[];
}

export interface CommentUpdateRequest {
  content: string;
}

export interface CommentListParams {
  postId: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface CommentListResponse {
  list: CommentInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DraftInfo {
  id: number;
  userId: number;
  content: string;
  images?: string[];
  video?: string;
  petIds?: number[];
  topicIds?: number[];
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  visibility: number;
  createdAt: string;
  updatedAt: string;
}

export interface DraftCreateRequest {
  content?: string;
  images?: string[];
  video?: string;
  petIds?: number[];
  topicIds?: number[];
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  visibility?: number;
}

export interface DraftListResponse {
  list: DraftInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ReportInfo {
  id: number;
  reporterId: number;
  targetType: string;
  targetId: number;
  reason: string;
  reasonType: string;
  status: number;
  handleResult?: string;
  handledAt?: string;
  createdAt: string;
}

export interface ReportCreateRequest {
  targetType: string;
  targetId: number;
  reason: string;
  reasonType: string;
}

export interface ReportListResponse {
  list: ReportInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LikeResult {
  liked: boolean;
  likesCount: number;
}

export interface FavoriteResult {
  favorited: boolean;
  favoritesCount: number;
}

export interface ShareRequest {
  platform?: string;
}

export const VisibilityOptions = [
  { value: Visibility.PUBLIC, label: '公开', desc: '所有人可见' },
  { value: Visibility.FOLLOWERS, label: '仅粉丝', desc: '仅粉丝可见' },
  { value: Visibility.PRIVATE, label: '私密', desc: '仅自己可见' },
];

export const ReportReasonOptions = [
  { value: 'spam', label: REPORT_REASON_LABELS.spam },
  { value: 'adult', label: REPORT_REASON_LABELS.adult },
  { value: 'attack', label: REPORT_REASON_LABELS.attack },
  { value: 'other', label: REPORT_REASON_LABELS.other },
];
