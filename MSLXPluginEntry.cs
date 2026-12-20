using MSLX.SDK;
using MSLX.SDK.Interfaces;

namespace MSLX.Plugin.KajiuliMenu;

/// <summary>
/// 只负责侧边栏：声明一个「Kajiuli」一级菜单，把检测到的 Kajiuli 系列插件的前端页面挂到它下面。
/// 前端入口在 Frontend/dist/mslx-plugin-entry.js，运行时调 /api/plugins/list 自动发现。
/// </summary>
public class MSLXPluginEntry : IPlugin
{
    public static MSLXPluginEntry Instance { get; private set; } = null!;

    public string Id => "mslx-plugin-kajiuli-menu";
    public string Name => "Kajiuli 菜单";
    public string Description => "把 Kajiuli 系列插件（QQ 机器人、KOOK 互通、客户端同步……）收进侧边栏同一个「Kajiuli」一级菜单里，插件再多也不占地方。";
    public string Version => "1.0.0";
    public string Icon => "icon.png";
    public string MinSDKVersion => "1.8.0";
    public string Developer => "kajiuli";
    public string AuthorUrl => "https://github.com/kajiuli";
    public string PluginUrl => "https://github.com/kajiuli/mslx-plugin-kajiulimenu";

    public void OnPluginInitialize(IServiceProvider serviceProvider)
    {
        Instance = this;
    }

    public void OnRegisterServices(IServiceCollection services)
    {
        // 纯前端插件，不需要后端服务
    }

    public void OnLoad()
    {
        TryWriteLog("Kajiuli 菜单插件已载入（只负责侧边栏归组）");
    }

    private static void TryWriteLog(string msg)
    {
        try { SDK.MSLX.Logger.Info(msg); } catch { /* 日志失败不影响功能 */ }
    }
}
