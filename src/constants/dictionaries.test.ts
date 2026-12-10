import { describe, it, expect } from 'vitest';
import {
  REPORT_STATUS_LABELS,
  REPORT_REASON_LABELS,
  REPORT_TARGET_LABELS,
  USER_STATUS_LABELS,
  USER_GENDER_LABELS,
  reportStatusLabel,
  reportReasonLabel,
  reportTargetLabel,
  userStatusLabel,
  userGenderLabel,
} from './dictionaries';
import {
  AdoptionStatus,
  ApplicationStatus,
  PetGender,
  PetType,
  adoptionStatusLabel,
  applicationStatusLabel,
  petGenderLabel,
  petTypeLabel,
} from '../types/adopt';
import { ReportReasonOptions } from '../types/post';

describe('共享字典与后端字段语义对齐', () => {
  it('举报状态 0/1/2 = 待处理/已处理/已忽略（reports.status）', () => {
    expect(REPORT_STATUS_LABELS).toEqual({ 0: '待处理', 1: '已处理', 2: '已忽略' });
  });

  it('用户状态 0/1/2 = 待激活/正常/已封禁（users.status）', () => {
    expect(USER_STATUS_LABELS).toEqual({ 0: '待激活', 1: '正常', 2: '已封禁' });
  });

  it('用户性别 0/1/2 = 保密/男/女（users.gender）', () => {
    expect(USER_GENDER_LABELS).toEqual({ 0: '保密', 1: '男', 2: '女' });
  });

  it('未知值安全回退', () => {
    expect(reportStatusLabel(99)).toBe('未知');
    expect(userStatusLabel(99)).toBe('未知');
    expect(userGenderLabel(99)).toBe('未知');
    expect(reportReasonLabel('unknown')).toBe('unknown');
    expect(reportTargetLabel('unknown')).toBe('unknown');
  });

  it('领养标签来自现有枚举选项，无重复文案', () => {
    expect(adoptionStatusLabel(AdoptionStatus.PENDING)).toBe('待领养');
    expect(adoptionStatusLabel(AdoptionStatus.ADOPTED)).toBe('已领养');
    expect(adoptionStatusLabel(AdoptionStatus.CANCELLED)).toBe('已取消');
    expect(applicationStatusLabel(ApplicationStatus.PENDING)).toBe('审核中');
    expect(applicationStatusLabel(ApplicationStatus.APPROVED)).toBe('已通过');
    expect(applicationStatusLabel(ApplicationStatus.REJECTED)).toBe('已拒绝');
    expect(petTypeLabel(PetType.CAT)).toBe('猫咪');
    expect(petTypeLabel(PetType.DOG)).toBe('狗狗');
    expect(petGenderLabel(PetGender.MALE)).toBe('公');
    expect(petGenderLabel(PetGender.FEMALE)).toBe('母');
  });

  it('举报原因选项文案与展示字典一致', () => {
    expect(ReportReasonOptions.map((o) => [o.value, o.label])).toEqual(
      Object.entries(REPORT_REASON_LABELS),
    );
  });

  it('举报目标字典覆盖后台统计与用户列表全部类型', () => {
    expect(REPORT_TARGET_LABELS).toEqual({
      post: '动态',
      comment: '评论',
      topic: '话题',
      user: '用户',
    });
  });
});
