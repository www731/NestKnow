import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, BookOpen, Search, FolderOpen, Tags, FileText, Settings, Menu, X, Share2, Shield, LogOut, User, Rss, Zap, Clock, Highlighter, Star, Archive, BookMarked, Network } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { version } from "../../../package.json";

const navSections = [
  {
    label: "工作台",
    items: [
      { path: "/", label: "概览", icon: Home },
      { path: "/knowledge", label: "知识库", icon: BookOpen },
      { path: "/knowledge?is_favorite=true", label: "我的收藏", icon: Star },
      { path: "/knowledge?is_archived=true", label: "归档内容", icon: Archive },
      { path: "/search", label: "搜索", icon: Search },
    ],
  },
  {
    label: "整理",
    items: [
      { path: "/collections", label: "合集", icon: FolderOpen },
      { path: "/tags", label: "标签", icon: Tags },
      { path: "/notes", label: "笔记", icon: FileText },
      { path: "/reading-list", label: "稍后阅读", icon: BookMarked },
    ],
  },
  {
    label: "协作",
    items: [
      { path: "/shared", label: "分享给我", icon: Share2 },
      { path: "/feed", label: "动态", icon: Rss },
    ],
  },
  {
    label: "洞察",
    items: [
      { path: "/timeline", label: "时间轴", icon: Clock },
      { path: "/highlights", label: "高亮摘录", icon: Highlighter },
      { path: "/entities", label: "知识图谱", icon: Network },
    ],
  },
  {
    label: "系统",
    items: [
      { path: "/rules", label: "自动规则", icon: Zap },
      { path: "/settings", label: "设置", icon: Settings },
    ],
  },
];

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" fill="none">
      <circle cx="12" cy="12" r="8" fill="#D8C3AA" stroke="#8A6A4A" strokeWidth="1.5"/>
      <line x1="12" y1="12" x2="12" y2="18" stroke="#8A6A4A" strokeWidth="1.5"/>
    </svg>
  );
}

function SidebarLogo() {
  return (
    <img
      src="/icons/icon-192.png"
      alt="NestKnow"
      className="w-8 h-8 flex-shrink-0 rounded-md"
    />
  );
}

export function Sidebar() {
  const location = useLocation();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  useEffect(() => {
    if (collapsed) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggleSidebar();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [collapsed, toggleSidebar]);

  const allSections = user?.role === "admin"
    ? navSections.map((s) =>
        s.label === "系统"
          ? { ...s, items: [{ path: "/admin", label: "管理后台", icon: Shield }, ...s.items] }
          : s
      )
    : navSections;

  const isNavActive = (item: { path: string }) => {
    const itemPath = item.path.split("?")[0];
    const itemSearch = item.path.includes("?") ? item.path.split("?")[1] : null;
    const specialParams = ["is_favorite", "is_archived"];
    const hasSpecialParam = specialParams.some((p) => location.search.includes(p));
    return itemPath === "/"
      ? location.pathname === "/" && !location.search
      : location.pathname.startsWith(itemPath) &&
          (itemSearch ? location.search.includes(itemSearch) : !hasSpecialParam);
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {!collapsed && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={toggleSidebar}
          onKeyDown={(e) => { if (e.key === "Escape") toggleSidebar(); }}
          role="button"
          tabIndex={0}
          aria-label="关闭侧边栏"
        />
      )}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col border-r border-[#E6D9CB] dark:border-[#463A31] bg-[#FFFDFC] dark:bg-[#2B241F] transition-all duration-200 ${
          collapsed ? "w-16 -translate-x-full md:translate-x-0" : "w-60 translate-x-0"
        }`}
      >
      <div className="flex items-center gap-2 p-4 border-b border-[#E6D9CB] dark:border-[#463A31] min-h-[60px]">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl hover:bg-[#F2E8DD] dark:hover:bg-[#3A2F27] transition-all duration-200 cursor-pointer text-gray-600 dark:text-gray-400 flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
        >
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
        {!collapsed && (
          <div className="flex items-center gap-1.5 overflow-hidden">
            <SidebarLogo />
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-lg text-[var(--color-primary)] leading-none">Nest</span>
              <span className="font-semibold text-lg text-gray-800 dark:text-gray-100 leading-none">Know</span>
            </div>
            <BellIcon />
          </div>
        )}
        {collapsed && (
          <div className="flex items-center justify-center w-full">
            <SidebarLogo />
          </div>
        )}
      </div>

      <nav aria-label="主导航" className="flex-1 p-2 overflow-y-auto">
        {allSections.map((section) => (
          <div key={section.label} className="mb-1">
            {!collapsed && (
              <span className="block px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {section.label}
              </span>
            )}
            {collapsed && section.label !== "工作台" && (
              <div className="mx-3 my-2 border-t border-gray-200 dark:border-gray-800" />
            )}
            {section.items.map((item) => {
              const isActive = isNavActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 cursor-pointer min-h-[44px] relative ${
                    isActive
                      ? "bg-[#F2E8DD] dark:bg-[#4A3B31] text-[var(--color-primary)] dark:text-[#E8D2BB] font-medium"
                      : "text-gray-600 dark:text-gray-400 hover:bg-[#F7EFE6] dark:hover:bg-[#3A2F27]"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[var(--color-primary)] dark:bg-[#E8D2BB] rounded-r-full" />
                  )}
                  <Icon size={18} className="flex-shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[#E6D9CB] dark:border-[#463A31] pb-20 md:pb-0">
        {user && !collapsed ? (
          <div className="flex items-center gap-3 mb-2 px-1">
            <div className="w-8 h-8 rounded-full bg-[#F2E8DD] dark:bg-[#4A3B31] flex items-center justify-center flex-shrink-0">
              <User size={14} className="text-[var(--color-primary)]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {user.display_name || user.username}
              </p>
              <p className="text-[10px] text-gray-400 truncate">@{user.username}</p>
            </div>
          </div>
        ) : null}
        <button
          onClick={() => logout.mutate()}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:bg-[#F5E8E2] dark:hover:bg-[#4A322B] hover:text-[#9B4D34] dark:hover:text-[#D79A82] transition-all duration-200 cursor-pointer w-full min-h-[44px] ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>退出登录</span>}
        </button>
        {!collapsed && (
          <span className="block text-[10px] text-gray-400 dark:text-gray-600 px-3 mt-1">v{version}</span>
        )}
      </div>
    </aside>
    </>
  );
}
