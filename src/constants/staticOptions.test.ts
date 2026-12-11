import { describe, it, expect } from 'vitest';
import {
  WEEKDAY_LABELS,
  ADMIN_LOG_ACTION_TYPE_OPTIONS,
  ADMIN_LOG_TARGET_TYPE_OPTIONS,
} from './dictionaries';
import {
  AdminRoleOptions,
  ReportHandleActionOptions,
} from '../types/admin';
import { FollowUpTypeOptions } from '../types/adopt';
import {
  ActivityStatusFilterOptions,
  ActivityStatusFilterValues,
} from '../types/activity';
import {
  RankingPeriodOptions,
  RankingPeriodValues,
} from '../types/discovery';
import {
  PetGrowthRecordTypeOptions,
  PetWeightChartRanges,
} from '../types/pet';
import { PostTabOptions } from '../hooks/usePostList';
import { LoginTypeOptions, LoginTypes } from '../types/user';

describe('静态选项数组统一收口', () => {
  it('举报处理动作选项：值、文案、说明保持原样', () => {
    expect(ReportHandleActionOptions).toEqual([
      { value: 'approve', label: '全部通过', desc: '下架相关内容' },
      { value: 'warn', label: '全部警告', desc: '通知内容作者' },
      { value: 'reject', label: '全部忽略', desc: '驳回举报' },
    ]);
  });

  it('管理员角色选项：值覆盖后端全部角色', () => {
    expect(AdminRoleOptions.map((o) => o.value)).toEqual([
      'super_admin',
      'content_admin',
      'data_admin',
      'service',
    ]);
    expect(AdminRoleOptions.map((o) => o.label)).toEqual([
      '超级管理员', '内容管理员', '数据管理员', '客服管理员',
    ]);
  });

  it('回访方式 / 成长记录类型 / 体重区间选项文案不变', () => {
    expect(FollowUpTypeOptions).toEqual([
      { value: 'visit', label: '上门回访' },
      { value: 'photo', label: '照片回访' },
      { value: 'online', label: '线上回访' },
    ]);
    expect(PetGrowthRecordTypeOptions.map((o) => o.label)).toEqual([
      '体重记录', '疫苗接种', '驱虫记录', '生病记录', '日常趣事',
    ]);
    expect(PetWeightChartRanges.map((r) => [r.key, r.label])).toEqual([
      ['3m', '近 3 个月'], ['1y', '近 1 年'], ['all', '全部'],
    ]);
  });

  it('活动状态筛选与榜单周期：白名单由选项数组派生，无二次硬编码', () => {
    expect(ActivityStatusFilterValues).toEqual(ActivityStatusFilterOptions.map((o) => o.value));
    expect(ActivityStatusFilterOptions.map((o) => o.label)).toEqual([
      '草稿', '已发布', '进行中', '即将开始', '已结束',
    ]);
    expect(RankingPeriodValues).toEqual(RankingPeriodOptions.map((o) => o.value));
    expect(RankingPeriodOptions).toEqual([
      { value: 'day', label: '今日' },
      { value: 'week', label: '本周' },
      { value: 'month', label: '本月' },
    ]);
  });

  it('后台日志字典首项为空（表示「全部」），文案不变', () => {
    expect(ADMIN_LOG_ACTION_TYPE_OPTIONS[0]).toEqual({ value: '', label: '全部操作类型' });
    expect(ADMIN_LOG_TARGET_TYPE_OPTIONS[0]).toEqual({ value: '', label: '全部目标类型' });
    expect(ADMIN_LOG_ACTION_TYPE_OPTIONS).toHaveLength(16);
    expect(ADMIN_LOG_TARGET_TYPE_OPTIONS).toHaveLength(11);
  });

  it('星期标签与 Date.getDay() 对齐', () => {
    expect(WEEKDAY_LABELS).toEqual(['周日', '周一', '周二', '周三', '周四', '周五', '周六']);
    expect(WEEKDAY_LABELS[0]).toBe('周日');
    expect(WEEKDAY_LABELS[6]).toBe('周六');
  });

  it('首页 tab 与登录方式：渲染项与白名单同源', () => {
    expect(PostTabOptions).toEqual([
      { key: 'all', label: '推荐' },
      { key: 'image', label: '图文' },
      { key: 'video', label: '视频' },
    ]);
    expect(LoginTypeOptions).toEqual([
      { key: 'password', title: '密码登录' },
      { key: 'code', title: '验证码登录' },
    ]);
    expect(LoginTypes).toEqual(LoginTypeOptions.map((o) => o.key));
  });
});
