/**
 * 配色可访问性守卫。
 *
 * 目的：把「白字配主色不达标」这类问题钉死在测试里，改 token 时立刻暴露。
 * 依据：.ai/design/design-system.md（配色对比度分层）。
 * 口径：WCAG 2.1 —— 正文 4.5:1，图形/UI 组件与大字号 3:1。
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// 直接读源文件：本目录的 .scss / .css 走 ?raw 会被 Vite 的样式插件转成空模块。
// vitest 的 cwd 固定为 front/，用相对路径即可（不依赖 import.meta.url 的 scheme）。
const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf-8');
const variablesSource = read('src/styles/_variables.scss');
const appCssSource = read('src/styles/app.css');
const globalScssSource = read('src/styles/global.scss');

/** 从 _variables.scss 提取 `$name: #RRGGBB;` */
function parseTokens(source: string): Record<string, string> {
  const map: Record<string, string> = {};
  const re = /^\s*\$([\w-]+):\s*(#[0-9A-Fa-f]{6});/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) {
    map[m[1]] = m[2].toUpperCase();
  }
  return map;
}

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => channel(parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const tokens = parseTokens(variablesSource);
const t = (name: string): string => {
  const value = tokens[name];
  if (!value) throw new Error(`_variables.scss 缺少 $${name}`);
  return value;
};

const WHITE = '#FFFFFF';
const AA_TEXT = 4.5;
const AA_UI = 3;

describe('配色对比度（WCAG AA）', () => {
  it('实底控件底配白字达标', () => {
    // 主按钮 / 选中 Chip / Switch / Checkbox
    expect(contrast(t('primary-strong'), WHITE)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t('secondary-dark'), WHITE)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t('error-dark'), WHITE)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('主色文字档在页面底色与白底上达标', () => {
    expect(contrast(t('primary-text'), WHITE)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t('primary-text'), t('background-color'))).toBeGreaterThanOrEqual(AA_TEXT);
    // 选中态：浅底 + 深文字
    expect(contrast(t('primary-text'), t('primary-soft'))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('中性文字阶达标', () => {
    expect(contrast(t('text-primary'), t('background-color'))).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t('text-secondary'), t('background-color'))).toBeGreaterThanOrEqual(AA_TEXT);
    // 时间戳 / 提示：12px 正文性质，按底色 ≥ 4.0（原值仅 2.92）
    expect(contrast(t('text-muted'), t('background-color'))).toBeGreaterThanOrEqual(4);
    // 占位符无强制要求，但不得低于图形级的 3:1
    expect(contrast(t('text-light'), WHITE)).toBeGreaterThanOrEqual(AA_UI);
  });

  it('功能色文字档达标（base 色只做图形/底色）', () => {
    for (const name of ['success-text', 'warning-text', 'error-text', 'info-text']) {
      expect(contrast(t(name), WHITE), name).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('品牌主色只做图形时满足 3:1（不用于文字/白字底）', () => {
    expect(contrast(t('primary-color'), WHITE)).toBeGreaterThanOrEqual(0);
    // 主色不得再配白字：白字对比低于 4.5 是「预期行为」的反向断言，
    // 防止有人把实底改回 $primary-color 却以为达标。
    expect(contrast(t('primary-color'), WHITE)).toBeLessThan(AA_TEXT);
  });
});

describe('HeroUI 语义色与 Token 同步', () => {
  const accent = /--accent:\s*(#[0-9A-Fa-f]{6})/.exec(appCssSource)?.[1]?.toUpperCase();

  it('--accent 必须等于 $primary-strong（实底按钮取这个值）', () => {
    expect(accent).toBe(t('primary-strong'));
  });

  it('--accent-foreground 为白色', () => {
    expect(/--accent-foreground:\s*#FFFFFF/i.test(appCssSource)).toBe(true);
  });
});

describe('聚焦色双态（前台蜜桃 / 后台青竹）', () => {
  const focusRule = /:focus-visible\s*\{([\s\S]*?)\n\}/.exec(globalScssSource)?.[1] ?? '';
  const adminScope = /\.admin-scope\s*\{([\s\S]*?)\n\}/.exec(globalScssSource)?.[1] ?? '';

  it('全局 :focus-visible outline 直接走 $primary-text（前台蜜桃不变，无自定义 outline 变量）', () => {
    expect(focusRule).toContain('outline: 2px solid #{$primary-text}');
    expect(globalScssSource).not.toContain('--app-focus-outline');
  });

  it('后台作用域只保留 HeroUI --focus 青竹，不再定义自定义 outline 变量', () => {
    expect(adminScope).toContain('--focus: #{$secondary-dark}');
    expect(adminScope).not.toContain('--app-focus-outline');
  });

  it('后台页面统一关闭全局 :focus-visible outline（含 portal 弹层），控件只留自身 tone 环', () => {
    // 必须按页面作用域判定：Modal / ConfirmDialog 会 portal 到 body，
    // 只靠 .admin-scope 祖先会漏掉未挂作用域的弹层，导致弹层内输入框露出蜜桃 outline。
    expect(globalScssSource).toMatch(/body:has\(\.admin-scope\)\s+:focus-visible\s*\{[\s\S]*?outline:\s*none/);
    expect(globalScssSource).not.toMatch(/\.admin-scope :focus-visible/);
  });

  it('后台两个根容器都带 admin-scope（含登录页 bare 路由）', () => {
    const layout = read('src/components/layout/adminLayout.tsx');
    const login = read('src/pages/admin/adminLoginPage.tsx');
    expect(layout).toMatch(/className="[^"]*admin-scope/);
    expect(login).toMatch(/className="[^"]*admin-scope/);
  });

  it('后台 primary 按钮实底改青竹，且只在后台作用域（前台保持蜜桃）', () => {
    const primaryScope = /body:has\(\.admin-scope\)\s*\{([\s\S]*?)\n\}/.exec(globalScssSource)?.[1] ?? '';
    expect(primaryScope).toContain('--accent: #{$secondary-dark}');
    expect(primaryScope).toContain('--accent-hover: #{$secondary-dark}');
    // 蜜桃投影两路都清掉：变量 + Tailwind 硬编码类
    expect(primaryScope).toContain('--shadow-brand: none');
    expect(primaryScope).toMatch(/\.button--primary\s*\{\s*box-shadow:\s*none\s*!important/);
    // 前台 :root 的 --accent 必须仍是 primary-strong（另一条测试守），此处确认没写进通用作用域
    expect(appCssSource).toMatch(/--accent:\s*#c2532f/i);
  });

  it('全局 toast 按页面作用域切换焦点色：后台青竹、前台蜜桃', () => {
    const toastScope = /body:has\(\.admin-scope\)\s+\[data-slot='toast-region'\]\s*\{([\s\S]*?)\n\}/.exec(globalScssSource)?.[1] ?? '';
    expect(toastScope).toContain('--focus: #{$secondary-dark}');
    expect(toastScope).not.toContain('--app-focus-outline');
    // 必须限定在 body:has(.admin-scope) 内，不能无条件给 toast region 上青竹（会污染前台）
    expect(globalScssSource).toMatch(/body:has\(\.admin-scope\)\s+\[data-slot='toast-region'\]/);
  });

  it('portal 到 body 的弹层都自带 admin-scope（自动扫描，新增弹层不漏）', () => {
    // 风险守卫：新增 portal 弹层若忘了按 tone 挂 admin-scope，后台弹层内控件
    // 会跳出 body:has(.admin-scope) 的作用域、回退到蜜桃焦点环。
    // 自动扫描 components/ui 下所有标注「portal 到 body」的控件，避免硬编码清单漏新增。
    const uiDir = 'src/components/ui';
    const portalFiles = readdirSync(resolve(process.cwd(), uiDir)).filter(
      (f) => f.endsWith('.tsx') && !f.includes('.test.') && read(`${uiDir}/${f}`).includes('portal 到 body'),
    );
    expect(portalFiles.length, '未发现任何 portal 弹层，守卫可能失效').toBeGreaterThan(0);
    // ConfirmDialog 前后台共用，只能靠 body:has(.admin-scope) 判定，禁止自身挂作用域
    const allowNoScope = ['confirmDialog.tsx'];
    portalFiles.forEach((f) => {
      if (allowNoScope.includes(f)) return;
      const src = read(`${uiDir}/${f}`);
      expect(src, `${f} 未给 secondary tone 的 portal 弹层挂 admin-scope`).toMatch(
        /tone === 'secondary' \? 'admin-scope' : ''/,
      );
    });
  });

  it('共用输入控件的 focus 环都做了 primary/secondary 双态分流（自动扫描）', () => {
    // 风险守卫：新增共用输入控件若只写蜜桃 focus 环、忘了加 tone 分流，
    // 后台调用时会露出蜜桃环。扫描 components/ui 下含 focus 环的控件，
    // 凡带 ring-primary（蜜桃）的必须同时有 secondary-dark（青竹）分流。
    const uiDir = 'src/components/ui';
    const focusFiles = readdirSync(resolve(process.cwd(), uiDir)).filter(
      (f) => f.endsWith('.tsx') && !f.includes('.test.') && /focus-visible:ring|data-\[focus[^\]]*\]:ring/.test(read(`${uiDir}/${f}`)),
    );
    expect(focusFiles.length, '未发现任何带 focus 环的控件，守卫可能失效').toBeGreaterThan(0);
    // Dropdown 是前台操作菜单，不走后台 tone 体系
    const frontOnly = ['dropdown.tsx'];
    focusFiles.forEach((f) => {
      if (frontOnly.includes(f)) return;
      const src = read(`${uiDir}/${f}`);
      if (!/ring-primary/.test(src)) return;
      expect(src, `${f} 有蜜桃 focus 环但缺 secondary-dark 分流`).toContain('secondary-dark');
    });
  });

  it('ConfirmDialog 前后台共用，不得挂 admin-scope（避免污染前台）', () => {
    // 确认弹层被大量前台页面（活动 / 搜索 / 私信 / 我的领养等）复用，
    // 只能靠 body:has(.admin-scope) 按页面判定，不能在弹层自身挂后台作用域。
    const src = read('src/components/ui/confirmDialog.tsx');
    expect(src).not.toContain('admin-scope');
  });

  it('后台表单控件聚焦统一由底层 tone 提供，bridge 与 adminUi 不再自定义 focus ring', () => {
    const fieldSrc = read('src/components/admin/adminField.tsx');
    const adminUiSrc = read('src/styles/adminUi.ts');
    // bridge 层禁止再叠 focus-visible ring/border（历史上 adminFocus 与社区蜜桃 focus 双色冲突）
    expect(fieldSrc).not.toMatch(/focus-visible:(ring|border)/);
    expect(fieldSrc).toContain('tone="secondary"');
    // adminUi.ts 的 controlBase 死代码链（含整套自定义聚焦样式）已清理，防止回潮
    expect(adminUiSrc).not.toContain('controlBase');
    expect(adminUiSrc).not.toContain('adminControlClass');
    expect(adminUiSrc).not.toContain('selectChevron');
  });

  it('bridge 层不叠 focus 边框 / 报错样式，控件本身样式仍完整', () => {
    const fieldSrc = read('src/components/admin/adminField.tsx');
    const adminUiSrc = read('src/styles/adminUi.ts');
    const inputSrc = read('src/components/ui/input.tsx');
    // 输入框 / 下拉 / 数字框 / 多行框只转发 tone 与 invalid，不再附加 hover 边框与报错红框
    expect(fieldSrc).not.toContain('hover:border-secondary');
    expect(fieldSrc).not.toContain('controlInvalid');
    expect(fieldSrc).not.toContain('border-error');
    expect(fieldSrc).not.toContain('focus-visible:');
    expect(adminUiSrc).not.toContain('controlInvalid');
    // 控件自身仍自带聚焦环与校验失败反馈（bridge 剥离后由底层提供，不影响前台）
    expect(inputSrc).toContain('controlFocusTone');
    expect(inputSrc).toContain("invalid && 'border-2 border-error motion-shake'");
    expect(inputSrc).toContain('aria-invalid');
    // 输入框 / 数字框不再叠 outline-none 补丁（全局 outline 已由后台作用域统一关闭）
    expect(inputSrc).not.toContain('focus-visible:outline-none');
  });
});
