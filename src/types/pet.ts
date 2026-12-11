import type { LucideIcon } from 'lucide-react';
import { Dog, Cat, Rabbit, Bird, Fish, PawPrint } from 'lucide-react';
import { Visibility } from './common';

/** 宠物类型码：1 狗狗 / 2 猫咪 / 3 小宠 / 4 鸟类 / 5 水族 */
export enum PetTypeCode {
  DOG = 1,
  CAT = 2,
  SMALL = 3,
  BIRD = 4,
  AQUATIC = 5,
}

/** 宠物性别码：0 保密/未知 / 1 公 / 2 母 */
export enum PetGenderCode {
  UNKNOWN = 0,
  MALE = 1,
  FEMALE = 2,
}

/** R5：与动态一致 0公开 / 1仅粉丝 / 2仅自己 */
export type PetVisibility = Visibility;

export const PetVisibilityOptions: Array<{ value: PetVisibility; label: string; hint: string }> = [
  { value: Visibility.PUBLIC, label: '所有人可见', hint: '出现在宠物广场与他人主页' },
  { value: Visibility.FOLLOWERS, label: '仅粉丝可见', hint: '只有关注你的人能看' },
  { value: Visibility.PRIVATE, label: '仅自己可见', hint: '只有你能打开档案' },
];

export interface PetInfo {
  id: number;
  userId: number;
  name: string;
  avatar: string;
  petType: number;
  breedId: number;
  breedName: string;
  gender: number;
  birthday?: string;
  weight: number;
  personality: string;
  bio: string;
  isSterilized: number;
  isVaccinated: number;
  status: number;
  visibility: PetVisibility;
  /** false = 帖子关联降级「宠物信息不可见」 */
  accessible?: boolean;
  viewCount: number;
  createdAt: string;
}

export interface PetCreateRequest {
  name: string;
  avatar?: string;
  petType: number;
  breedId?: number;
  breedName?: string;
  gender?: number;
  birthday?: string;
  weight?: number;
  personality?: string;
  bio?: string;
  isSterilized?: number;
  isVaccinated?: number;
  visibility?: PetVisibility;
}

export interface PetUpdateRequest {
  name?: string;
  avatar?: string;
  petType?: number;
  breedId?: number;
  breedName?: string;
  gender?: number;
  birthday?: string;
  weight?: number;
  personality?: string;
  bio?: string;
  isSterilized?: number;
  isVaccinated?: number;
  status?: number;
  visibility?: PetVisibility;
}

export interface PetListParams {
  userId?: number;
  petType?: number;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

export interface PetListResponse {
  list: PetInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PetBreedInfo {
  id: number;
  petType: number;
  name: string;
  englishName: string;
  avatar: string;
  sortOrder: number;
}

export type PetAlbumMediaType = 'image' | 'video';

export interface PetAlbumInfo {
  id: number;
  petId: number;
  imageUrl: string;
  thumbUrl: string;
  title: string;
  mediaType: PetAlbumMediaType;
  sortOrder: number;
  createdAt: string;
}

/** 宠物成长记录类型（表单选项与列表标签共用） */
export type PetGrowthRecordType = 'weight' | 'vaccine' | 'deworm' | 'illness' | 'daily';

/** 成长记录类型选项 */
export const PetGrowthRecordTypeOptions: Array<{
  value: PetGrowthRecordType;
  label: string;
}> = [
  { value: 'weight', label: '体重记录' },
  { value: 'vaccine', label: '疫苗接种' },
  { value: 'deworm', label: '驱虫记录' },
  { value: 'illness', label: '生病记录' },
  { value: 'daily', label: '日常趣事' },
];

/** 体重曲线时间区间选项（配套 utils/petWeightChart 的 WeightChartRange） */
export const PetWeightChartRanges: Array<{ key: '3m' | '1y' | 'all'; label: string }> = [
  { key: '3m', label: '近 3 个月' },
  { key: '1y', label: '近 1 年' },
  { key: 'all', label: '全部' },
];

export interface PetGrowthRecordInfo {
  id: number;
  petId: number;
  recordDate: string;
  weight: number;
  height: number;
  title: string;
  content: string;
  images: string[];
  createdAt: string;
}

export interface PetGrowthRecordCreateRequest {
  recordDate: string;
  weight?: number;
  height?: number;
  title: string;
  content?: string;
  images?: string[];
}

export interface LostPetInfo {
  id: number;
  userId: number;
  petId: number;
  petName: string;
  petType: number;
  breedId: number;
  breedName: string;
  gender: number;
  age: string;
  description: string;
  images: string[];
  lostLocation: string;
  lostTime: string;
  contact: string;
  status: number;
  viewCount: number;
  /** R2：选定分享平台后累加 */
  sharesCount: number;
  createdAt: string;
}

export interface LostPetCreateRequest {
  petId?: number;
  petName: string;
  petType: number;
  breedId?: number;
  breedName?: string;
  gender?: number;
  age?: string;
  description: string;
  images?: string[];
  lostLocation: string;
  lostTime: string;
  contact: string;
}

export interface LostPetListParams {
  petType?: number;
  lostLocation?: string;
  status?: number;
  page?: number;
  pageSize?: number;
}

export interface LostPetListResponse {
  list: LostPetInfo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PetTypeOption {
  value: number;
  label: string;
  /** 兼容字段：旧 emoji 字符串，仅在无法渲染 Icon 时回退使用 */
  emoji: string;
  /** lucide-react 图标组件，统一在前台页面渲染 */
  Icon: LucideIcon;
}

export const PetTypeOptions: PetTypeOption[] = [
  { value: PetTypeCode.DOG, label: '狗狗', emoji: '🐕', Icon: Dog },
  { value: PetTypeCode.CAT, label: '猫咪', emoji: '🐈', Icon: Cat },
  { value: PetTypeCode.SMALL, label: '小宠', emoji: '🐹', Icon: Rabbit },
  { value: PetTypeCode.BIRD, label: '鸟类', emoji: '🐦', Icon: Bird },
  { value: PetTypeCode.AQUATIC, label: '水族', emoji: '🐠', Icon: Fish },
];

/** 未知宠物类型的兜底图标 */
export const PetTypeFallbackIcon: LucideIcon = PawPrint;

/** 根据 petType 获取对应 lucide 图标组件，未知类型回退到 PawPrint */
export function getPetTypeIcon(petType: number): LucideIcon {
  return PetTypeOptions.find((t) => t.value === petType)?.Icon ?? PetTypeFallbackIcon;
}

export const GenderOptions = [
  { value: PetGenderCode.UNKNOWN, label: '保密' },
  { value: PetGenderCode.MALE, label: '公' },
  { value: PetGenderCode.FEMALE, label: '母' },
];
