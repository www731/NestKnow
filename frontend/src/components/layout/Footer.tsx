import { Heart } from "lucide-react";
import { version } from "../../../package.json";

export function Footer() {
  return (
    <footer className="hidden md:block mt-auto border-t border-[#E6D9CB] dark:border-[#463A31] bg-[#FFFDFC] dark:bg-[#2B241F] py-2.5 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] text-gray-400 dark:text-gray-500">
        <span className="flex items-center gap-1.5">
          <img src="/icons/icon-192.png" alt="NestKnow" className="w-3.5 h-3.5 rounded-sm" />
          NestKnow v{version}
        </span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            Built with <Heart className="w-2.5 h-2.5 fill-red-500 text-red-500" /> by{" "}
            <a href="https://onllm.dev" className="text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] dark:text-[#E8D2BB] transition-colors cursor-pointer" target="_blank" rel="noopener noreferrer">onllm.dev</a>
          </span>
          <span className="text-gray-300 dark:text-gray-700">&middot;</span>
          <a href="https://github.com/onllm-dev/4DPocket" className="text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] dark:text-[#E8D2BB] transition-colors cursor-pointer" target="_blank" rel="noopener noreferrer">GitHub</a>
          <span className="text-gray-300 dark:text-gray-700">&middot;</span>
          <a href="https://buymeacoffee.com/prakersh" className="text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] dark:text-[#E8D2BB] transition-colors cursor-pointer" target="_blank" rel="noopener noreferrer">Support</a>
        </div>
      </div>
    </footer>
  );
}
