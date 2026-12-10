/**
 * 前后台共用的状态/类型字典（唯一真相源）。
 * 数值与文案以服务端字段注释为准：
 * - reports.status: 0待处理 / 1已处理 / 2已忽略（server/model/post.go Report.Status）
 * - users.status: 0禁用或未激活 / 1正常 / 2封禁（server/sql/init/create.sql users.status）
 * - users.gender: 0保密 / 1男 / 2女（同上 users.gender）
 * 改动前须核对后端，并跑 src/constants/dictionaries.test.ts。
 */

/** 举报处理状态 */
export const REPORT_STATUS_LABELS: Record<number, string> = {
  0: '待处理',
  1: '已处理',
  2: '已忽略',
};

/** 举报原因类型（reasonType） */
export const REPORT_REASON_LABELS: Record<string, string> = {
  spam: '垃圾信息',
  adult: '色情低俗',
  attack: '人身攻击',
  other: '其他',
};

/** 举报目标类型（targetType） */
export const REPORT_TARGET_LABELS: Record<string, string> = {
  post: '动态',
  comment: '评论',
  topic: '话题',
  user: '用户',
};

/** 前台用户状态 */
export const USER_STATUS_LABELS: Record<number, string> = {
  0: '待激活',
  1: '正常',
  2: '已封禁',
};

/** 前台用户性别 */
export const USER_GENDER_LABELS: Record<number, string> = {
  0: '保密',
  1: '男',
  2: '女',
};

/** 安全取标签：未知数值回退「未知」，未知字符串回退原值。 */
export function reportStatusLabel(status: number): string {
  return REPORT_STATUS_LABELS[status] ?? '未知';
}

export function reportReasonLabel(reasonType: string): string {
  return REPORT_REASON_LABELS[reasonType] ?? reasonType;
}

export function reportTargetLabel(targetType: string): string {
  return REPORT_TARGET_LABELS[targetType] ?? targetType;
}

export function userStatusLabel(status: number): string {
  return USER_STATUS_LABELS[status] ?? '未知';
}

export function userGenderLabel(gender: number): string {
  return USER_GENDER_LABELS[gender] ?? '未知';
}
