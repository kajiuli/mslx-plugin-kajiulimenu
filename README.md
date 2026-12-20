# mslx-plugin-kajiulimenu

MSLX 面板插件：**只做侧边栏归组**。

装好之后，侧边栏只有一个「Kajiuli」一级菜单，展开后是 Kajiuli 系列各个插件的页面入口
（QQ 机器人、KOOK 互通、客户端同步……）。以后再加新的 kajiuli 插件，不用回来改这个插件。

## 工作原理

1. 插件自己声明一个一级菜单，路径 `/kajiuli-menu`（故意避开 `/kajiuli`，避免和别的插件路径冲突导致点击空白）。
2. 运行时前端脚本请求 `GET /api/plugins/list`，筛出 id 以 `mslx-plugin-kajiuli` 开头、已启用、且有 `entryPath` 的插件。
3. 逐个 `import()` 这些插件的前端入口，读出 `pluginConfig.routes` 里的页面（带标题、非布局壳、非重定向；`meta.hidden` 的隐藏页面也收）。
4. 每条页面生成一个二级菜单项，`redirect` 指向页面原路径。

所以：**插件仍然保留自己的页面，只是不再自己建一级菜单**，否则侧边栏会出现第二个「Kajiuli」。

## 构建

```bash
dotnet build -c Release
# 产物：bin/Release/net10.0/mslx.plugin.kajiulimenu.dll
```

只需上传 `mslx.plugin.kajiulimenu.dll` 到面板「插件管理」即可，不带任何额外运行时 dll。

## 注意

前端文件靠 `Microsoft.Extensions.FileProviders.Embedded` 生成的嵌入文件清单被宿主读取，
这个包**必须**留在 csproj 里（`ExcludeAssets="runtime"`，不用随插件分发 dll），
否则面板会报「部分插件加载失败（Kajiuli 菜单），已跳过」，`/plugins/{id}/{version}/*` 全部 404。

## 目录

```
MSLX.Plugin.KajiuliMenu.csproj   工程文件（net10.0，嵌入 Frontend/dist）
MSLXPluginEntry.cs               IPlugin 入口，只打一行日志
Frontend/dist/mslx-plugin-entry.js  前端入口（ESM，顶层 await）
Frontend/dist/icon.png           菜单图标
```
