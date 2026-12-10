import { describe, it, expect } from 'vitest';
import { Visibility, ErrorCode } from './common';
import { PetTypeCode, PetGenderCode, PetTypeOptions, GenderOptions } from './pet';
import { AdLocation, AdStatus, AdLocationMap, AdStatusMap, AdStatusColorMap } from './advertisement';
import { LostPetStatus, LOST_PET_STATUS } from '../utils/lostPetShare';
import {
  NotificationType,
  NotificationStatus,
  NotificationTargetType,
  AnnouncementType,
  AnnouncementStatus,
  NotificationTypeOptions,
  NotificationTypeFormOptions,
  NotificationStatusOptions,
  NotificationTargetTypeOptions,
  AnnouncementTypeOptions,
  AnnouncementStatusOptions,
} from './admin';

describe('前端统一枚举与后端语义对齐', () => {
  it('可见性 0/1/2 = 公开/仅粉丝/仅自己（post & pet 共用）', () => {
    expect([Visibility.PUBLIC, Visibility.FOLLOWERS, Visibility.PRIVATE]).toEqual([0, 1, 2]);
  });

  it('广告状态 0/1/2 = 待审核/上架/下架，Map 由 enum 派生', () => {
    expect([AdStatus.PENDING, AdStatus.ONLINE, AdStatus.OFFLINE]).toEqual([0, 1, 2]);
    expect(AdStatusMap[AdStatus.ONLINE]).toBe('上架');
    expect(AdStatusColorMap[AdStatus.OFFLINE]).toContain('error');
    expect(Object.values(AdLocation)).toEqual(['home_banner', 'splash', 'detail_sidebar', 'topic_banner']);
    expect(AdLocationMap[AdLocation.HOME_BANNER]).toBe('首页轮播');
  });

  it('寻宠状态 1/2/3，旧导出名指向同一 enum', () => {
    expect([LostPetStatus.searching, LostPetStatus.found, LostPetStatus.closed]).toEqual([1, 2, 3]);
    expect(LOST_PET_STATUS).toBe(LostPetStatus);
  });

  it('通知/公告枚举值对齐选项数组', () => {
    expect([
      NotificationType.SYSTEM,
      NotificationType.ANNOUNCEMENT,
      NotificationType.MAINTENANCE,
    ]).toEqual([1, 2, 3]);
    expect([NotificationStatus.DRAFT, NotificationStatus.SENT]).toEqual([0, 1]);
    expect([NotificationTargetType.ALL, NotificationTargetType.GROUP, NotificationTargetType.SPECIFIC]).toEqual([0, 1, 2]);
    expect([AnnouncementType.SYSTEM, AnnouncementType.ACTIVITY, AnnouncementType.MAINTENANCE]).toEqual([1, 2, 3]);
    expect([AnnouncementStatus.CLOSED, AnnouncementStatus.PUBLISHED]).toEqual([0, 1]);

    expect(NotificationTypeOptions.map((o) => o.value)).toEqual([0, 1, 2, 3]);
    expect(NotificationTypeFormOptions.map((o) => o.value)).toEqual([1, 2, 3]);
    expect(NotificationStatusOptions.map((o) => o.value)).toEqual([-1, 0, 1]);
    expect(NotificationTargetTypeOptions.map((o) => o.value)).toEqual([0, 1, 2]);
    expect(AnnouncementTypeOptions.map((o) => o.value)).toEqual([0, 1, 2, 3]);
    expect(AnnouncementStatusOptions.map((o) => o.value)).toEqual([-1, 0, 1]);
  });

  it('宠物类型/性别码与选项数组对齐', () => {
    expect([PetTypeCode.DOG, PetTypeCode.CAT, PetTypeCode.SMALL, PetTypeCode.BIRD, PetTypeCode.AQUATIC]).toEqual([1, 2, 3, 4, 5]);
    expect([PetGenderCode.UNKNOWN, PetGenderCode.MALE, PetGenderCode.FEMALE]).toEqual([0, 1, 2]);
    expect(PetTypeOptions.map((o) => o.value)).toEqual([1, 2, 3, 4, 5]);
    expect(GenderOptions.map((o) => o.value)).toEqual([0, 1, 2]);
  });

  it('ErrorCode 成功码为 0（axios 成功分支使用）', () => {
    expect(ErrorCode.Success).toBe(0);
  });
});
