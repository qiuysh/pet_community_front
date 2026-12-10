/**
 * 第三方登录演示模式的 code 生成（仅 development 生效，后端不校验真实 OAuth）。
 *
 * 归纳自 useAuth / useProfileSettings 中两份完全相同的实现，
 * 两个 hook 必须共用本函数，避免登录与绑定流程生成规则漂移。
 */

/** 演示 code 的 localStorage key */
const demoOAuthKey = (platform: string): string => `pet_demo_oauth_${platform}`;

/** 取（或生成并持久化）当前平台的演示 code；localStorage 不可用时退化为内存值 */
export function getOrCreateDemoOAuthCode(platform: string): string {
  try {
    const existing = localStorage.getItem(demoOAuthKey(platform));
    if (existing) return existing;
    const code = `demo_${platform}_${crypto.randomUUID?.() ?? `${Date.now()}_${Math.random().toString(36).slice(2)}`}`;
    localStorage.setItem(demoOAuthKey(platform), code);
    return code;
  } catch {
    return `demo_${platform}_${Date.now()}`;
  }
}
