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

/** 星期标签，索引 0=周日 … 6=周六（与 Date.getDay() 一致） */
export const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

/** 后台日志：操作类型下拉选项（首项为空表示「全部」） */
export const ADMIN_LOG_ACTION_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: '全部操作类型' },
  { value: 'login', label: '登录' },
  { value: 'logout', label: '登出' },
  { value: 'register', label: '注册' },
  { value: 'post_create', label: '发布帖子' },
  { value: 'post_update', label: '更新帖子' },
  { value: 'post_delete', label: '删除帖子' },
  { value: 'comment_create', label: '发布评论' },
  { value: 'comment_delete', label: '删除评论' },
  { value: 'like', label: '点赞' },
  { value: 'favorite', label: '收藏' },
  { value: 'follow', label: '关注' },
  { value: 'unfollow', label: '取消关注' },
  { value: 'pet_create', label: '创建宠物' },
  { value: 'profile_update', label: '更新资料' },
  { value: 'password_change', label: '修改密码' },
];

/** 后台日志：目标类型下拉选项（首项为空表示「全部」） */
export const ADMIN_LOG_TARGET_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: '全部目标类型' },
  { value: 'user', label: '用户' },
  { value: 'post', label: '帖子' },
  { value: 'comment', label: '评论' },
  { value: 'pet', label: '宠物' },
  { value: 'like', label: '点赞' },
  { value: 'favorite', label: '收藏' },
  { value: 'follow', label: '关注' },
  { value: 'activity', label: '活动' },
  { value: 'adopt', label: '领养' },
  { value: 'message', label: '消息' },
];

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
