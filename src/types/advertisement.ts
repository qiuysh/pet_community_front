export interface AdPosition {
    id: number;
    name: string;
    location: string;
    size: string;
    status: number;
    createdAt: string;
    updatedAt: string;
}

export interface AdPositionListResponse {
    list: AdPosition[];
    total: number;
    page: number;
    page_size: number;
}

export interface CreateAdPositionRequest {
    name: string;
    location: string;
    size: string;
    status?: number;
}

export interface UpdateAdPositionRequest {
    name?: string;
    location?: string;
    size?: string;
    status?: number;
}

export interface Advertisement {
    id: number;
    positionId: number;
    position: AdPosition;
    title: string;
    imageUrl: string;
    linkUrl: string;
    startTime: string;
    endTime: string;
    viewCount: number;
    clickCount: number;
    status: number;
    createdBy: number;
    createdAt: string;
    updatedAt: string;
}

export interface AdvertisementListResponse {
    list: Advertisement[];
    total: number;
    page: number;
    page_size: number;
}

export interface CreateAdRequest {
    positionId: number;
    title: string;
    imageUrl: string;
    linkUrl?: string;
    startTime: string;
    endTime: string;
}

export interface UpdateAdRequest {
    positionId?: number;
    title?: string;
    imageUrl?: string;
    linkUrl?: string;
    startTime?: string;
    endTime?: string;
}

export interface ReviewAdRequest {
    id: number;
    status: number;
}

export interface AdStatsResponse {
    totalViews: number;
    totalClicks: number;
    ctr: number;
    statsByDay: {
        label: string;
        value: number;
    }[];
    statsByPosition: {
        label: string;
        value: number;
    }[];
}

/** 广告投放位置：与后端 types/admin.go binding oneof 对齐 */
export enum AdLocation {
    HOME_BANNER = 'home_banner',
    SPLASH = 'splash',
    DETAIL_SIDEBAR = 'detail_sidebar',
    TOPIC_BANNER = 'topic_banner',
}

/** 广告状态：0 待审核 / 1 上架 / 2 下架（model/advertisement.go） */
export enum AdStatus {
    PENDING = 0,
    ONLINE = 1,
    OFFLINE = 2,
}

export const AdLocationMap: Record<AdLocation, string> = {
    [AdLocation.HOME_BANNER]: '首页轮播',
    [AdLocation.SPLASH]: '启动页',
    [AdLocation.DETAIL_SIDEBAR]: '详情页侧边栏',
    [AdLocation.TOPIC_BANNER]: '话题页横幅',
};

export const AdStatusMap: Record<number, string> = {
    [AdStatus.PENDING]: '待审核',
    [AdStatus.ONLINE]: '上架',
    [AdStatus.OFFLINE]: '下架',
};

export const AdStatusColorMap: Record<number, string> = {
    [AdStatus.PENDING]: 'bg-warning/10 text-warning-text',
    [AdStatus.ONLINE]: 'bg-success/10 text-success-text',
    [AdStatus.OFFLINE]: 'bg-error/10 text-error-text',
};