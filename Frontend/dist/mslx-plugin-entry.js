// Kajiuli 菜单：只负责把 Kajiuli 系列插件收进同一个一级菜单
// 逻辑：读 /api/plugins/list → 挑出 id 以 mslx-plugin-kajiuli 开头的已启用插件
//      → import 它们的前端入口，拿到页面路由的标题和路径 → 变成「Kajiuli」的二级菜单项
// 这些插件自己的页面保持原样，这里只是给侧边栏做了一个统一的入口。

const SELF_ID = 'mslx-plugin-kajiuli-menu';
const PREFIX = 'mslx-plugin-kajiuli';

function apiBase() {
    const w = window;
    const node = w.__MSLX_CURRENT_NODE__ || '';
    return node && node !== 'local' ? `${location.origin}` : `${location.origin}`;
}

async function fetchPlugins() {
    const token = localStorage.getItem('mslx-web-token') || '';
    const res = await fetch(`${apiBase()}/api/plugins/list`, {
        credentials: 'include',
        headers: token ? { 'x-user-token': token } : {},
    });
    if (!res.ok) throw new Error(`插件列表读取失败 HTTP ${res.status}`);
    const json = await res.json();
    const data = json && json.data !== undefined ? json.data : json;
    return Array.isArray(data) ? data : [];
}

/** 把路由树拍平成「页面」：带标题、且不是布局壳、不是重定向 */
function collectPages(routes, base, out) {
    for (const r of routes || []) {
        if (!r) continue;
        const rawPath = typeof r.path === 'string' ? r.path : '';
        const full = rawPath.startsWith('/')
            ? rawPath
            : `${base}/${rawPath}`.replace(/\/+$/, '');
        const hasKids = Array.isArray(r.children) && r.children.length > 0;
        if (hasKids || r.component === 'HOST_LAYOUT' || r.component === 'HOST_BLANK_LAYOUT') {
            collectPages(r.children, full, out);
            continue;
        }
        if (r.redirect || !r.meta?.title) continue;
        out.push({ title: r.meta.title, icon: r.meta.icon || 'chat', path: full || base });
    }
}

function slug(text, index) {
    const s = String(text || '')
        .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase();
    return s ? `${s}-${index}` : `page-${index}`;
}

async function buildMenu() {
    const children = [];
    const plugins = (await fetchPlugins()).filter(
        (p) =>
            p &&
            p.id &&
            p.id !== SELF_ID &&
            p.id.startsWith(PREFIX) &&
            (!p.status || p.status === '已启用' || p.status === 'enabled' || p.status === true) &&
            p.entryPath,
    );

    let i = 0;
    for (const p of plugins) {
        try {
            const mod = await import(new URL(p.entryPath, location.origin).toString());
            const cfg = mod && (mod.pluginConfig || mod.default);
            const pages = [];
            collectPages(cfg?.routes, '', pages);
            for (const page of pages) {
                children.push({
                    path: slug(page.title || p.id, i),
                    name: `KajiuliMenu${i}`,
                    redirect: page.path,
                    meta: { title: page.title, icon: page.icon, roleCode: ['admin', 'user'] },
                });
                i += 1;
            }
        } catch (e) {
            console.warn('[Kajiuli 菜单] 跳过插件', p.id, e?.message || e);
        }
    }

    return children;
}

const children = await buildMenu().catch((e) => {
    console.warn('[Kajiuli 菜单] 菜单构建失败：', e?.message || e);
    return [];
});

export const pluginConfig = {
    name: SELF_ID,
    version: '1.0.1',
    routes: [
        {
            // 自带路径，避免和其它插件的 /kajiuli 撞车
            path: '/kajiuli-menu',
            name: 'KajiuliMenuGroup',
            component: 'HOST_LAYOUT',
            meta: { title: 'Kajiuli', icon: 'app', roleCode: ['admin', 'user'] },
            children,
        },
    ],
    extensions: [],
};
