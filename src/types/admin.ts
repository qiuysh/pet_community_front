export interface LoginRequest {
    username: string;
    password: string;
    remember?: boolean;
}

export interface LoginResponse {
    code: number;
    message: string;
    data: {
        token: string;
        user: string;
        expires: number;
    };
}

export interface Admin {
    id: number;
    username: string;
    email: string;
    role: string;
    status: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface AdminLoginRequest {
    username: string;
    password: string;
    captchaId?: string;
    captchaCode?: string;
}

export interface AdminLoginResponse {
    token: string;
    admin: Admin;
}

export interface AdminCaptchaResponse {
    captchaId: string;
    captchaImage: string;
}

// Admin User Management Types
export interface AdminListParams {
    page?: number;
    page_size?: number;
    keyword?: string;
}

export interface AdminListResponse {
    list: Admin[];
    total: number;
    page: number;
    page_size: number;
}

export type AdminRole = 'super_admin' | 'content_admin' | 'data_admin' | 'service';

/** 后台管理员角色选项（新建/编辑表单共用，与 allAdminRoles 后端白名单对齐） */
export const AdminRoleOptions: Array<{ value: AdminRole; label: string }> = [
  { value: 'super_admin', label: '超级管理员' },
  { value: 'content_admin', label: '内容管理员' },
  { value: 'data_admin', label: '数据管理员' },
  { value: 'service', label: '客服管理员' },
];

export interface CreateAdminRequest {
    username: string;
    password: string;
    email?: string;
    role: AdminRole;
    status?: 0 | 1;
}

export interface UpdateAdminRequest {
    username?: string;
    email?: string;
    role?: AdminRole;
    status?: 0 | 1;
}

export interface UpdateAdminPasswordRequest {
    password: string;
}

export interface UpdateAdminStatusRequest {
    status: 0 | 1;
}

// System Settings Types
// SiteConfig 与前台公开接口同构，定义在 types/site.ts，此处转出以保持既有引用路径
export type { SiteConfig } from './site';

export interface AuditConfig {
    autoAuditEnabled: boolean;
    sensitiveFilterEnabled: boolean;
}

export interface SensitiveWord {
    id: number;
    word: string;
    replaceWith: string;
    category: string;
    createdAt: string;
}

export interface AdminOperationLog {
    id: number;
    adminId: number;
    action: string;
    targetType: string;
    targetId: number;
    detail: string;
    ip: string;
    createdAt: string;
}

export interface UserActivityLog {
    id: number;
    userId: number;
    action: string;
    targetType: string;
    targetId: number;
    ip: string;
    createdAt: string;
}

export interface UserBehaviorLog {
    id: number;
    userId: number;
    actionType: string;
    targetType: string;
    targetId: number;
    detail: string;
    ip: string;
    device: string;
    createdAt: string;
}

export interface BehaviorLogListResponse {
    list: UserBehaviorLog[];
    total: number;
}

export interface UpdateSiteConfigRequest {
    siteName: string;
    siteLogo: string;
    siteDescription: string;
    siteICP: string;
}

export interface UpdateAuditConfigRequest {
    autoAuditEnabled: boolean;
    sensitiveFilterEnabled: boolean;
}

export interface AddSensitiveWordRequest {
    word: string;
    replaceWith?: string;
    category?: string;
}

export interface UpdateSensitiveWordRequest {
    word: string;
    replaceWith?: string;
    category?: string;
}

export interface SensitiveWordListResponse {
    list: SensitiveWord[];
    total: number;
}

export interface OperationLogListResponse {
    list: AdminOperationLog[];
    total: number;
}

export interface ActivityLogListResponse {
    list: UserActivityLog[];
    total: number;
}

export interface FrontUser {
    id: number;
    nickname: string;
    avatar: string;
    phone: string;
    email: string;
    gender: number;
    signature: string;
    location: string;
    petYears: string;
    status: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface FrontUserListParams {
    keyword?: string;
    status?: number;
    page?: number;
    page_size?: number;
}

export interface FrontUserListResponse {
    list: FrontUser[];
    total: number;
    page: number;
    page_size: number;
}

export interface BanFrontUserRequest {
    reason: string;
}

export interface BatchBanFrontUsersRequest {
    userIds: number[];
    reason: string;
}

export interface ReviewContent {
    id: number;
    type: 'post' | 'comment' | 'topic';
    content: string;
    images?: string;
    video?: string;
    postId?: number;
    userId: number;
    username: string;
    avatar: string;
    status: number;
    /** 动态置顶标记：1=已置顶 */
    isPinned?: number;
    /** 动态精选标记：1=已精选 */
    isFeatured?: number;
    /** 话题分类（仅 type=topic） */
    categoryId?: number;
    categoryName?: string;
    createdAt: string;
}

export interface ReviewListResponse {
    list: ReviewContent[];
    total: number;
    page: number;
    size: number;
}

export interface ReviewHistory {
    id: number;
    targetType: string;
    targetId: number;
    action: string;
    reason?: string;
    adminId: number;
    adminName: string;
    createdAt: string;
}

export interface ReviewHistoryResponse {
    list: ReviewHistory[];
    total: number;
    page: number;
    size: number;
}

export interface ApproveReviewRequest {
    targetType: 'post' | 'comment' | 'topic';
    id: number;
}

export interface RejectReviewRequest {
    targetType: 'post' | 'comment' | 'topic';
    id: number;
    reason: string;
}

export interface BatchReviewRequest {
	targetType: 'post' | 'comment' | 'topic';
	ids: number[];
	status: 1 | 2;
	reason?: string;
}

/** 举报处理动作：通过(下架)/忽略/警告 */
export type ReportHandleAction = 'approve' | 'reject' | 'warn';

/** 举报批量处理动作选项（动作赋值与成功提示文案共用） */
export const ReportHandleActionOptions: Array<{
  value: ReportHandleAction;
  label: string;
  desc: string;
}> = [
  { value: 'approve', label: '全部通过', desc: '下架相关内容' },
  { value: 'warn', label: '全部警告', desc: '通知内容作者' },
  { value: 'reject', label: '全部忽略', desc: '驳回举报' },
];

export interface AdminReportInfo {
	id: number;
	reporterId: number;
	reporterName?: string;
	targetType: string;
	targetId: number;
	reason: string;
	reasonType: string;
	status: number;
	handleResult?: string;
	handledBy?: number;
	handledAt?: string;
	createdAt: string;
}

export interface AdminReportListResponse {
	list: AdminReportInfo[];
	total: number;
	page: number;
	pageSize: number;
}

export interface HandleReportRequest {
	action: ReportHandleAction;
	result?: string;
}

export interface BatchHandleReportRequest {
	ids: number[];
	action: ReportHandleAction;
	result?: string;
}

export interface ReportTypeCount {
	type: string;
	count: number;
}

export interface ReportStatsResponse {
	total: number;
	pending: number;
	handled: number;
	ignored: number;
	handleRate: number;
	byReasonType: ReportTypeCount[];
	byTargetType: ReportTypeCount[];
}

/** 系统通知类型：1 系统通知 / 2 公告 / 3 维护通知（0 为筛选「全部」） */
export enum NotificationType {
    ALL = 0,
    SYSTEM = 1,
    ANNOUNCEMENT = 2,
    MAINTENANCE = 3,
}

/** 系统通知状态：0 草稿 / 1 已发送（-1 为筛选「全部」） */
export enum NotificationStatus {
    DRAFT = 0,
    SENT = 1,
}

/** 通知目标类型：0 全部用户 / 1 指定用户组 / 2 特定用户 */
export enum NotificationTargetType {
    ALL = 0,
    GROUP = 1,
    SPECIFIC = 2,
}

/** 公告类型：1 系统公告 / 2 活动公告 / 3 维护公告（0 为筛选「全部」） */
export enum AnnouncementType {
    ALL = 0,
    SYSTEM = 1,
    ACTIVITY = 2,
    MAINTENANCE = 3,
}

/** 公告状态：0 已关闭 / 1 发布中（-1 为筛选「全部」） */
export enum AnnouncementStatus {
    CLOSED = 0,
    PUBLISHED = 1,
}

/** 筛选/表单共享选项：0/-1 为「全部」哨兵，其余取 enum 值 */
export const NotificationTypeOptions = [
    { value: NotificationType.ALL, label: '全部类型' },
    { value: NotificationType.SYSTEM, label: '系统通知' },
    { value: NotificationType.ANNOUNCEMENT, label: '公告' },
    { value: NotificationType.MAINTENANCE, label: '维护通知' },
];

export const NotificationTypeFormOptions = NotificationTypeOptions.filter((o) => o.value !== NotificationType.ALL);

export const NotificationStatusOptions = [
    { value: -1, label: '全部状态' },
    { value: NotificationStatus.DRAFT, label: '草稿' },
    { value: NotificationStatus.SENT, label: '已发送' },
];

export const NotificationTargetTypeOptions = [
    { value: NotificationTargetType.ALL, label: '全部用户' },
    { value: NotificationTargetType.GROUP, label: '指定用户组' },
    { value: NotificationTargetType.SPECIFIC, label: '特定用户' },
];

export const AnnouncementTypeOptions = [
    { value: AnnouncementType.ALL, label: '全部类型' },
    { value: AnnouncementType.SYSTEM, label: '系统公告' },
    { value: AnnouncementType.ACTIVITY, label: '活动公告' },
    { value: AnnouncementType.MAINTENANCE, label: '维护公告' },
];

export const AnnouncementStatusOptions = [
    { value: -1, label: '全部状态' },
    { value: AnnouncementStatus.CLOSED, label: '已关闭' },
    { value: AnnouncementStatus.PUBLISHED, label: '发布中' },
];

export interface SystemNotification {
	id: number;
	type: number;
	title: string;
	content: string;
	targetType: number;
	targetIds?: string;
	status: number;
	publishAt?: string;
	adminId: number;
	createdAt: string;
	updatedAt: string;
}

export interface NotificationListResponse {
	list: SystemNotification[];
	total: number;
}

export interface CreateNotificationRequest {
	title: string;
	content: string;
	type: NotificationType;
	targetType: NotificationTargetType;
	targetIds?: number[];
	publishAt?: string;
}

export interface UpdateNotificationRequest {
	title?: string;
	content?: string;
	type?: NotificationType;
	targetType?: NotificationTargetType;
	targetIds?: number[];
	publishAt?: string;
}

export interface Announcement {
	id: number;
	title: string;
	content: string;
	type: number;
	status: number;
	sortOrder: number;
	adminId: number;
	startAt?: string;
	endAt?: string;
	createdAt: string;
	updatedAt: string;
}

export interface AnnouncementListResponse {
	list: Announcement[];
	total: number;
}

export interface CreateAnnouncementRequest {
	title: string;
	content: string;
	type?: number;
	sortOrder?: number;
	startAt?: string;
	endAt?: string;
}

export interface UpdateAnnouncementRequest {
	title?: string;
	content?: string;
	type?: number;
	sortOrder?: number;
	startAt?: string;
	endAt?: string;
}

export interface UpdateAnnouncementStatusRequest {
	status: AnnouncementStatus;
}