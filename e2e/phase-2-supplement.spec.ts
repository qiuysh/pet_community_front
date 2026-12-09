import { test, expect, type Page, type Route } from '@playwright/test';
import { clearAuth, loginAsUser } from './fixtures/auth';

/**
 * Phase2 补充用例：草稿箱闭环（D8）、视频/话题/位置文案编辑（D2/D3/D6）、动态删除闭环（I7）。
 * 注：D6 定位覆盖「位置文案输入 / 发布后展示 / 站内 Leaflet 地图预览（V-D6-03）」。
 * 缺口来源：docs/specs/e2e-coverage-audit.md §三
 * 需求语义：docs/specs/id-traceability.md §4.2
 */

/**
 * 发布一条纯文字动态并返回动态 ID。
 * beforePublish 可选：在填完正文、点发布之前插入额外步骤（如设置定位）。
 *
 * 注意：发布成功后会触发 SPA navigate(-1)，页面侧 Response body 会随导航销毁；
 * response.json() 晚于导航执行会报 “navigated away”。用 page.route + route.fetch()
 * 在 Playwright 侧取到完整 body（与页面生命周期解耦），再 fulfill 转发给页面。
 */
async function publishPost(
    page: Page,
    content: string,
    beforePublish?: (page: Page) => Promise<void>,
): Promise<number> {
    await page.goto('/posts/create');
    await page.locator('.content-input').first().fill(content);
    if (beforePublish) await beforePublish(page);

    type PublishBody = { code?: number; message?: string; data?: { id?: number }; id?: number };
    let capturedBody: PublishBody | null = null;
    const publishRoute = async (route: Route) => {
        if (route.request().method() !== 'POST') {
            await route.continue();
            return;
        }
        // route.fetch() 在 Playwright 侧缓存完整响应，页面导航不会销毁它
        const fetched = await route.fetch().catch(async () => {
            await route.abort();
            return null;
        });
        if (!fetched) return;
        try {
            capturedBody = (await fetched.json()) as PublishBody;
        } catch {
            capturedBody = null;
        }
        await route.fulfill({ response: fetched });
    };
    await page.route(/\/api\/v1\/posts$/, publishRoute);

    const respPromise = page.waitForResponse(
        (r) => r.request().method() === 'POST' && /\/api\/v1\/posts$/.test(r.url()),
        { timeout: 15_000 },
    );
    await page.locator('.publish-btn').first().click();
    const resp = await respPromise;
    expect(resp.ok(), `发布动态失败: ${resp.status()}`).toBeTruthy();

    const body = (capturedBody ?? {}) as PublishBody;
    expect(body.code, `发布动态业务失败: ${body.message}`).toBe(0);
    const id = Number(body.data?.id ?? body.id ?? 0);
    expect(id, `发布响应缺少 id（code=${body.code}, message=${body.message}）`).toBeGreaterThan(0);
    await page.unroute(/\/api\/v1\/posts$/, publishRoute);
    return id;
}

test.describe('Phase2 补充 - 草稿箱闭环（V-D8）', () => {
    test.beforeEach(async ({ page }) => {
        await clearAuth(page);
    });

    test('V-D8-01 - 存草稿后在草稿箱可见', async ({ page }) => {
        await loginAsUser(page);
        await page.goto('/posts/create');

        const content = `e2e草稿_${Date.now()}`;
        await page.locator('.content-input').first().fill(content);

        const draftPromise = page.waitForResponse(
            (r) => r.request().method() === 'POST' && /\/api\/v1\/drafts$/.test(r.url()),
            { timeout: 15_000 },
        );
        await page.getByRole('button', { name: '存草稿' }).click();
        const draftResp = await draftPromise;
        expect(draftResp.ok(), `存草稿失败: ${draftResp.status()}`).toBeTruthy();

        await page.goto('/posts/drafts');
        await expect(page.locator('body')).toContainText(content, { timeout: 10_000 });
    });

    test('V-D8-04 - 草稿续编并发布', async ({ page }) => {
        await loginAsUser(page);

        // 前置：先存一条草稿
        const content = `e2e续编_${Date.now()}`;
        await page.goto('/posts/create');
        await page.locator('.content-input').first().fill(content);
        await page.getByRole('button', { name: '存草稿' }).click();
        await page.waitForResponse(
            (r) => r.request().method() === 'POST' && /\/api\/v1\/drafts$/.test(r.url()),
            { timeout: 15_000 },
        );

        // 草稿箱 → 继续编辑（入口是 <Link aria-label>，role 为 link 而非 button）
        await page.goto('/posts/drafts');
        // 历史草稿会累积，就近定位本用例创建的卡片，避免 .first() 点到旧草稿
        const draftText = page.getByText(content, { exact: true });
        await expect(draftText).toBeVisible({ timeout: 10_000 });
        await draftText
            .locator('xpath=../..')
            .getByRole('link', { name: '继续编辑' })
            .click();
        await expect(page).toHaveURL(/\/posts\/drafts\/\d+/, { timeout: 10_000 });
        await expect(page.locator('.content-input').first()).toHaveValue(content, {
            timeout: 10_000,
        });

        // 续编后发布
        const publishPromise = page.waitForResponse(
            (r) => r.request().method() === 'POST' && /\/api\/v1\/posts$/.test(r.url()),
            { timeout: 15_000 },
        );
        await page.locator('.publish-btn').first().click();
        const publishResp = await publishPromise;
        expect(publishResp.ok(), `草稿发布失败: ${publishResp.status()}`).toBeTruthy();
    });
});

test.describe('Phase2 补充 - 编辑器能力（V-D2/D3/D6）', () => {
    test.beforeEach(async ({ page }) => {
        await clearAuth(page);
    });

    test('V-D2-01 - 视频选择预览与移除', async ({ page }) => {
        // 说明：真实视频转码/上传不在 E2E 环境验证（需转码服务），
        // 本用例覆盖编辑器视频选择的 UI 主流程：选择 → 预览渲染 → 移除。
        await loginAsUser(page);
        await page.goto('/posts/create');

        const videoInput = page.locator('input[type="file"][accept*="video"]').first();
        await videoInput.setInputFiles({
            name: 'e2e-clip.mp4',
            mimeType: 'video/mp4',
            buffer: Buffer.from('00000018667479706d703432', 'hex'),
        });

        await expect(page.locator('.video-item').first()).toBeVisible({ timeout: 10_000 });
        // 有视频后可发布（canPublish）
        await expect(page.locator('.publish-btn').first()).toBeEnabled({ timeout: 5_000 });

        await page.getByRole('button', { name: '删除视频' }).click();
        await expect(page.locator('.video-item')).toHaveCount(0, { timeout: 5_000 });
    });

    test('V-D3-02 - 关联话题并发布', async ({ page }) => {
        await loginAsUser(page);
        await page.goto('/posts/create');

        await page.locator('.content-input').first().fill(`e2e话题帖_${Date.now()}`);
        await page.getByText('添加话题').click();
        await page.getByPlaceholder('搜索话题').fill('猫');

        const suggestion = page.locator('.topic-suggestion').first();
        test.skip((await suggestion.count()) === 0, '暂无可关联的话题数据');
        const topicName = (await suggestion.locator('.topic-name').innerText()).trim();
        await suggestion.click();

        // 已选话题标签渲染
        await expect(page.locator('.topic-tag').first()).toContainText(topicName, {
            timeout: 5_000,
        });

        const postId = await (async () => {
            const respPromise = page.waitForResponse(
                (r) => r.request().method() === 'POST' && /\/api\/v1\/posts$/.test(r.url()),
                { timeout: 15_000 },
            );
            await page.locator('.publish-btn').first().click();
            const resp = await respPromise;
            expect(resp.ok(), `发布失败: ${resp.status()}`).toBeTruthy();
            const body = (await resp.json()) as {
                code?: number;
                message?: string;
                data?: { id?: number };
                id?: number;
            };
            expect(body.code, `发布失败: ${body.message}`).toBe(0);
            const id = Number(body?.data?.id ?? body?.id ?? 0);
            expect(id, `发布响应缺少 id（code=${body.code}）`).toBeGreaterThan(0);
            return id;
        })();

        expect(postId, '发布响应缺少 id').toBeGreaterThan(0);
        await page.goto(`/posts/${postId}`);
        await expect(page.locator('body')).toContainText(topicName, { timeout: 10_000 });
    });

    test('V-D6-02 - 设置定位并发布', async ({ page }) => {
        await loginAsUser(page);
        const location = '上海市静安区e2e';
        const content = `e2e定位帖_${Date.now()}`;

        // 定位经 LocationPicker 弹窗设置（.location-input 是展示文案的 span，不可直接 fill）；
        // 发布与取 id 复用 publishPost（在 SPA 导航前抓取响应体）。
        const postId = await publishPost(page, content, async (p) => {
            const locationTrigger = p.getByRole('button', { name: '选择所在位置' });
            await expect(locationTrigger).toBeVisible({ timeout: 10_000 });
            await locationTrigger.click();
            const locationModal = p.getByRole('dialog');
            await expect(locationModal).toBeVisible({ timeout: 5_000 });
            await locationModal.getByLabel('手输地名').fill(location);
            await locationModal.getByRole('button', { name: '使用文案' }).click();
            await expect(p.locator('.location-input').first()).toContainText(location, {
                timeout: 5_000,
            });
        });
        expect(postId, '发布响应缺少 id').toBeGreaterThan(0);

        await page.goto(`/posts/${postId}`, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('body')).toContainText(location, { timeout: 10_000 });
    });

    test('V-D6-03 - 带坐标的定位在详情页打开站内地图预览', async ({ page }) => {
        await loginAsUser(page);

        // 定位与瓦片全部 stub：E2E 不依赖外网、也不会真的请求 OSM
        await page.addInitScript(() => {
            Object.defineProperty(navigator, 'geolocation', {
                configurable: true,
                value: {
                    getCurrentPosition: (success: PositionCallback) =>
                        success({
                            coords: { latitude: 31.2, longitude: 121.5, accuracy: 10 },
                            timestamp: Date.now(),
                        } as GeolocationPosition),
                },
            });
        });
        await page.route('https://nominatim.openstreetmap.org/**', (route) =>
            route.fulfill({ json: { name: 'e2e地图点' } }),
        );
        await page.route('https://tile.openstreetmap.org/**', (route) =>
            route.fulfill({
                status: 200,
                contentType: 'image/png',
                body: Buffer.from(
                    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8AAAwAB/wFf/AAAAAElFTkSuQmCC',
                    'base64',
                ),
            }),
        );

        const postId = await publishPost(page, `e2e地图帖_${Date.now()}`, async (p) => {
            await p.getByRole('button', { name: '选择所在位置' }).click();
            const picker = p.getByRole('dialog');
            await picker.getByRole('button', { name: '使用当前位置' }).click();
            await expect(p.locator('.location-input').first()).toContainText('e2e地图点', {
                timeout: 10_000,
            });
            // 「使用当前位置」只回填、不自动关闭选点器，需手动关闭再发布
            await picker.getByRole('button', { name: '关闭' }).click();
        });
        expect(postId, '发布响应缺少 id').toBeGreaterThan(0);

        // 发布后已回到列表页，直接点新动态的卡片链接进入详情；避免全量 goto 偶发超时
        await page.locator(`a[href="/posts/${postId}"]`).first().click();
        await page.getByRole('button', { name: '在地图中查看位置：e2e地图点' }).click();

        const mapDialog = page.getByRole('dialog');
        await expect(mapDialog.getByLabel('位置地图：e2e地图点')).toBeVisible({ timeout: 10_000 });
        await expect(mapDialog.getByText('e2e地图点')).toBeVisible({ timeout: 10_000 });
        await expect(mapDialog.getByRole('button', { name: '在系统地图打开' })).toBeVisible();
    });
});

test.describe('Phase2 补充 - 动态管理闭环（V-I7）', () => {
    test.beforeEach(async ({ page }) => {
        await clearAuth(page);
    });

    test('V-I7-02 - 删除自己的动态后不可访问', async ({ page }) => {
        await loginAsUser(page);
        const content = `e2e待删除_${Date.now()}`;
        const postId = await publishPost(page, content);
        expect(postId, '发布响应缺少 id').toBeGreaterThan(0);

        // 删除后页面会持续 SPA 导航，page.evaluate 拿不到稳定上下文；
        // 删除前先取 token，之后用纯 page.request 校验详情接口。
        const token = await page.evaluate(
            () => localStorage.getItem('user_token') || sessionStorage.getItem('user_token') || '',
        );

        // 详情页有 WS 连接，等 load 会 30s 超时；与 D6 用例统一用 domcontentloaded
        await page.goto(`/posts/${postId}`, { waitUntil: 'domcontentloaded' });
        // 详情页操作是「更多操作」Dropdown（HeroUI menuitem），不是名为「动态操作」的 button；
        // 后者是列表卡片上 role="group" 的容器，不可点击。
        await page.getByRole('button', { name: '更多操作' }).click();
        await page.getByRole('menuitem', { name: '删除' }).click();

        const deletePromise = page.waitForResponse(
            (r) => r.request().method() === 'DELETE' && r.url().includes(`/api/v1/posts/${postId}`),
            { timeout: 15_000 },
        );
        await page.getByRole('button', { name: '删除', exact: true }).last().click();
        const deleteResp = await deletePromise;
        expect(deleteResp.ok(), `删除动态失败: ${deleteResp.status()}`).toBeTruthy();

        // 删除后不可访问：直接查详情接口（确定性证据）。
        // 不能靠 page.goto 详情页再断言——加载失败会触发 SPA navigate(-1)，
        // 该回退会打断 goto/evaluate，导致偶发超时或 context destroyed。
        const detailResp = await page.request.get(`/api/v1/posts/${postId}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const detailBody = (await detailResp.json()) as { code?: number; message?: string };
        expect(detailBody.code, `删除后详情仍可访问: ${detailBody.message}`).not.toBe(0);

        // UI 层：删除成功后的 SPA 回退使页面离开详情页，正文不再展示
        await expect(page).not.toHaveURL(new RegExp(`/posts/${postId}$`), { timeout: 10_000 });
        await expect(page.locator('body')).not.toContainText(content, { timeout: 10_000 });
    });
});
