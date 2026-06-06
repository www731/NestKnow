import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { BookmarkForm } from "@/components/bookmark/BookmarkForm";
import { useCreateItem } from "@/hooks/use-items";

export default function AddItem() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const createItem = useCreateItem();
  const [shareState, setShareState] = useState<"idle" | "saving" | "success" | "error">("idle");

  useEffect(() => {
    const sharedUrl = searchParams.get("url");
    const sharedText = searchParams.get("text");
    const sharedTitle = searchParams.get("title");

    // Extract URL from text if no direct url param (common when sharing from mobile apps)
    const urlToSave = sharedUrl || sharedText?.match(/https?:\/\/\S+/)?.[0];

    if (!urlToSave) return;

    setShareState("saving");
    createItem.mutate(
      { url: urlToSave, title: sharedTitle || undefined },
      {
        onSuccess: () => {
          setShareState("success");
          setTimeout(() => navigate("/"), 1500);
        },
        onError: () => {
          setShareState("error");
        },
      }
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (shareState === "saving") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6">
        <Loader2 className="h-10 w-10 animate-spin text-[var(--color-primary)]" />
        <p className="text-gray-600 dark:text-gray-400 text-sm">保存中...</p>
      </div>
    );
  }

  if (shareState === "success") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6">
        <div className="animate-pocket-drop">
          <CheckCircle className="h-10 w-10 text-[var(--color-primary)]" />
        </div>
        <p className="text-gray-900 dark:text-gray-100 font-medium">已保存。</p>
        <p className="text-gray-500 dark:text-gray-400 text-sm">正在跳转...</p>
      </div>
    );
  }

  if (shareState === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6">
        <p className="text-red-500 font-medium">保存失败，请重试。</p>
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-[var(--color-primary)] hover:underline cursor-pointer"
        >
          返回上一页
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in p-6 max-w-2xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 mb-6 p-2 -ml-2 rounded-xl hover:bg-[#F2E8DD] dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        返回
      </button>

      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          保存内容
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          粘贴链接或输入内容以保存。
        </p>
      </div>

      <div className="flex items-center justify-center min-h-[50vh]">
        <BookmarkForm
          key={location.pathname}
          onCreated={(item) => navigate(`/item/${item.id}`)}
          onClose={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
