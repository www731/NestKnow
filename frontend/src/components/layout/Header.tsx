import { useNavigate } from "react-router-dom";
import { Search, Plus, Sun, Moon, Monitor, Menu } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";

export function Header() {
  const navigate = useNavigate();
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  const cycleTheme = () => {
    const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
  };

  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <header className="flex items-center justify-center gap-3 px-4 py-3 border-b border-gray-200/80 dark:border-gray-800 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md min-h-[60px]">
      <button
        onClick={toggleSidebar}
        className="md:hidden p-2 rounded-lg hover:bg-[#EFE7DD] dark:hover:bg-[#3A2F27] transition-all duration-200 cursor-pointer text-gray-600 dark:text-gray-400 min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label={sidebarCollapsed ? "打开菜单" : "关闭菜单"}
      >
        <Menu size={20} />
      </button>
      <div className="flex-1 max-w-2xl relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
        />
        <input
          type="text"
          readOnly
          value=""
          placeholder="搜索你的知识库... (Ctrl/Cmd + K)"
          onClick={() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
          }}
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#DED2C3] dark:border-[#4A3D33] bg-[#F8F3EC] dark:bg-[#2F2823] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all duration-200 text-gray-900 dark:text-gray-100 placeholder:text-[#8C7B6A] dark:placeholder:text-[#A8927F] cursor-pointer"
        />
      </div>

      <button
        onClick={() => navigate("/add")}
        className="flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md min-h-[44px]"
      >
        <Plus size={16} />
        <span>新建</span>
      </button>

      <button
        onClick={cycleTheme}
        className="p-2 rounded-lg hover:bg-[#EFE7DD] dark:hover:bg-[#3A2F27] transition-all duration-200 cursor-pointer text-gray-600 dark:text-gray-400 min-w-[44px] min-h-[44px] flex items-center justify-center"
        title={`主题：${theme}`}
        aria-label={`切换主题（当前：${theme}）`}
      >
        <ThemeIcon size={18} />
      </button>
    </header>
  );
}
