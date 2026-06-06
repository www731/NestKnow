import { useState, useEffect } from "react";
import { version } from "../../package.json";
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Monitor,
  Grid3x3,
  List,
  Info,
  Sparkles,
  Download,
  Share2,
  User,
  Lock,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useUIStore } from "@/stores/ui-store";
import {
  useCurrentUser,
  useUpdateProfile,
  useChangePassword,
  useDeleteAccount,
  useLogout,
} from "@/hooks/use-auth";
import { ApiTokensSection } from "@/components/settings/ApiTokensSection";
import { McpSetupPanel } from "@/components/settings/McpSetupPanel";

type Theme = "light" | "dark" | "system";
type ViewMode = "grid" | "list";

interface ApiSettings {
  ai_provider: string;
  auto_tag: boolean;
  auto_summarize: boolean;
  tag_confidence_threshold: number;
  media_download: boolean;
  default_share_mode: string;
  theme: string;
  view_mode: string;
}

const THEMES: { value: Theme; label: string; icon: React.ReactNode }[] = [
  { value: "light", label: "浅色", icon: <Sun className="h-4 w-4" /> },
  { value: "dark", label: "深色", icon: <Moon className="h-4 w-4" /> },
  { value: "system", label: "跟随系统", icon: <Monitor className="h-4 w-4" /> },
];

const VIEW_MODES: { value: ViewMode; label: string; icon: React.ReactNode }[] = [
  { value: "grid", label: "网格", icon: <Grid3x3 className="h-4 w-4" /> },
  { value: "list", label: "列表", icon: <List className="h-4 w-4" /> },
];

const SHARE_MODES = ["private", "public"];

export default function Settings() {
  const qc = useQueryClient();
  const { theme, viewMode, setTheme, setViewMode } = useUIStore();
  const { data: currentUser } = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const deleteAccount = useDeleteAccount();
  const logout = useLogout();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [profileDirty, setProfileDirty] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [tagThreshold, setTagThreshold] = useState<number | null>(null);

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.display_name || "");
      setBio(currentUser.bio || "");
      setUsername(currentUser.username || "");
      setEmail(currentUser.email || "");
      setProfileDirty(false);
    }
  }, [currentUser]);

  function handleSaveProfile() {
    updateProfile.mutate(
      { username, email, display_name: displayName, bio },
      { onSuccess: () => setProfileDirty(false) }
    );
  }

  function handlePasswordChange() {
    setPasswordError("");
    if (newPwd !== confirmPwd) {
      setPasswordError("New passwords do not match.");
      return;
    }
    if (newPwd.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    changePassword.mutate(
      { current_password: currentPwd, new_password: newPwd },
      {
        onSuccess: () => {
          setCurrentPwd("");
          setNewPwd("");
          setConfirmPwd("");
        },
        onError: (err) => {
          setPasswordError(err instanceof Error ? err.message : "Failed to change password");
        },
      }
    );
  }

  function handleDeleteAccount() {
    if (deleteConfirm !== "DELETE") return;
    if (!deletePassword) return;
    deleteAccount.mutate(
      { current_password: deletePassword },
      {
        onSuccess: () => {
          logout.mutate();
        },
      },
    );
  }

  const { data: settings } = useQuery<ApiSettings>({
    queryKey: ["settings"],
    queryFn: () => api.get("/api/v1/settings"),
  });

  const updateSettings = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      api.patch("/api/v1/settings", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });

  useEffect(() => {
    if (tagThreshold === null) return;
    const timer = setTimeout(() => {
      updateSettings.mutate({ tag_confidence_threshold: tagThreshold });
    }, 500);
    return () => clearTimeout(timer);
  }, [tagThreshold, updateSettings]);

  function handleThemeChange(value: Theme) {
    setTheme(value);
    updateSettings.mutate({ theme: value });
  }

  function handleViewModeChange(value: ViewMode) {
    setViewMode(value);
    updateSettings.mutate({ view_mode: value });
  }

  return (
    <div className="animate-fade-in p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <SettingsIcon className="h-6 w-6 text-[var(--color-primary)]" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          设置
        </h1>
      </div>

      <div className="space-y-6">
        {/* Profile */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-[var(--color-primary)]" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">个人资料</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">用户名</label>
              <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setProfileDirty(true); }}
                placeholder="请输入用户名"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">邮箱</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setProfileDirty(true); }}
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">显示名称</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => { setDisplayName(e.target.value); setProfileDirty(true); }}
                placeholder="你的名称"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">个人简介</label>
              <textarea
                value={bio}
                onChange={(e) => { setBio(e.target.value); setProfileDirty(true); }}
                placeholder="简单介绍一下你自己..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none resize-y"
              />
            </div>
            <button
              onClick={handleSaveProfile}
              disabled={!profileDirty || updateProfile.isPending}
              className="px-4 py-2 bg-[var(--color-primary)] text-white text-sm rounded-lg hover:bg-[var(--color-primary-dark)] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {updateProfile.isPending ? "保存中..." : "保存资料"}
            </button>
            {updateProfile.isError && (
              <p className="text-xs text-red-500">
                {updateProfile.error instanceof Error ? updateProfile.error.message : "保存资料失败"}
              </p>
            )}
            {!updateProfile.isError && updateProfile.isSuccess && !profileDirty && (
              <p className="text-xs text-green-500">资料已保存</p>
            )}
          </div>
        </div>

        {/* Security */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-4 w-4 text-[var(--color-primary)]" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">安全</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">当前密码</label>
              <input type="password" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">新密码</label>
              <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none" />
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                至少 8 位，且包含大写字母、数字和特殊字符。
              </p>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">确认新密码</label>
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[var(--color-primary)] focus:outline-none"
              />
            </div>
            <button
              onClick={handlePasswordChange}
              disabled={!currentPwd || !newPwd || !confirmPwd || changePassword.isPending}
              className="px-4 py-2 bg-[var(--color-primary)] text-white text-sm rounded-lg hover:bg-[var(--color-primary-dark)] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {changePassword.isPending ? "修改中..." : "修改密码"}
            </button>
            {passwordError && <p className="text-xs text-red-500">{passwordError}</p>}
            {!passwordError && changePassword.isSuccess && (
              <p className="text-xs text-green-500">密码修改成功</p>
            )}
          </div>
        </div>

        {/* Appearance */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-4">
            外观
          </h2>

          <div className="mb-5">
            <label className="text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 block mb-3">
              主题
            </label>
            <div className="flex gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => handleThemeChange(t.value)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex-1 justify-center cursor-pointer ${
                    theme === t.value
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:shadow-md"
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 block mb-3">
              默认视图模式
            </label>
            <div className="flex gap-2">
              {VIEW_MODES.map((m) => (
                <button
                  key={m.value}
                  onClick={() => handleViewModeChange(m.value)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex-1 justify-center cursor-pointer ${
                    viewMode === m.value
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:shadow-md"
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Settings */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              AI 设置
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                  自动打标签
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                  使用 AI 自动为新内容打标签
                </p>
              </div>
              <button
                role="switch"
                aria-checked={settings?.auto_tag ?? false}
                aria-label="Auto-tag"
                onClick={() =>
                  updateSettings.mutate({ auto_tag: !(settings?.auto_tag) })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                  settings?.auto_tag
                    ? "bg-[var(--color-primary)]"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    settings?.auto_tag ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-gray-100 dark:border-gray-800">
              <div>
                <p className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                  自动摘要
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                  为新内容生成摘要
                </p>
              </div>
              <button
                role="switch"
                aria-checked={settings?.auto_summarize ?? false}
                aria-label="Auto-summarize"
                onClick={() =>
                  updateSettings.mutate({
                    auto_summarize: !(settings?.auto_summarize),
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                  settings?.auto_summarize
                    ? "bg-[var(--color-primary)]"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    settings?.auto_summarize ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="py-2 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                    标签置信度阈值
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                    应用标签所需的最低置信度
                  </p>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {Math.round((settings?.tag_confidence_threshold ?? 0.7) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={tagThreshold ?? settings?.tag_confidence_threshold ?? 0.7}
                onChange={(e) => setTagThreshold(parseFloat(e.target.value))}
                className="w-full accent-[var(--color-primary)] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Media */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Download className="h-4 w-4 text-[var(--color-primary)]" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              媒体
            </h2>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                下载媒体
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                将图片和视频保存到本地
              </p>
            </div>
            <button
              role="switch"
              aria-checked={settings?.media_download ?? false}
              aria-label="Download media"
              onClick={() =>
                updateSettings.mutate({
                  media_download: !(settings?.media_download),
                })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                settings?.media_download
                  ? "bg-[var(--color-primary)]"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  settings?.media_download ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Sharing */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Share2 className="h-4 w-4 text-[var(--color-primary)]" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              分享
            </h2>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                默认分享方式
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                共享内容的默认可见性
              </p>
            </div>
            <select
              value={settings?.default_share_mode ?? "private"}
              onChange={(e) =>
                updateSettings.mutate({ default_share_mode: e.target.value })
              }
              className="text-sm bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-1.5 rounded-lg border-none outline-none cursor-pointer"
            >
              {SHARE_MODES.map((m) => (
                <option key={m} value={m}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* API Tokens & MCP */}
        <ApiTokensSection />

        {/* MCP reference panel (no token embedded — user pastes theirs) */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <McpSetupPanel token={null} />
        </div>

        {/* About */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Info className="h-4 w-4 text-[var(--color-primary)]" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              关于
            </h2>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">应用</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                NestKnow
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">版本</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {version}
              </span>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20 p-5">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <h2 className="text-sm font-bold text-red-700 dark:text-red-300">
              风险操作
            </h2>
          </div>
          <p className="text-xs text-red-600/80 dark:text-red-400/80 mb-4">
            将永久删除你的账号以及所有已保存内容、合集、令牌和数据。此操作无法撤销。
          </p>
          {!showDeleteForm ? (
            <button
              onClick={() => setShowDeleteForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-900 border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              删除我的账号
            </button>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs text-red-700 dark:text-red-300">
                输入 <span className="font-mono font-bold">DELETE</span> 以确认
              </label>
              <input
                type="text"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="DELETE"
                className="w-full px-3 py-2 rounded-lg border border-red-200 dark:border-red-800 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
              <label className="block text-xs text-red-700 dark:text-red-300">
                请再次输入当前密码
              </label>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="当前密码"
                autoComplete="current-password"
                className="w-full px-3 py-2 rounded-lg border border-red-200 dark:border-red-800 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirm !== "DELETE" || !deletePassword || deleteAccount.isPending}
                  className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {deleteAccount.isPending ? "删除中..." : "永久删除账号"}
                </button>
                <button
                  onClick={() => { setShowDeleteForm(false); setDeleteConfirm(""); setDeletePassword(""); }}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  取消
                </button>
              </div>
              {deleteAccount.isError && (
                <p className="text-xs text-red-500">
                  {deleteAccount.error instanceof Error ? deleteAccount.error.message : "删除账号失败"}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
