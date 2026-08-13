import React from 'react';
import { Sparkles, History, Cpu } from 'lucide-react';

interface HeaderProps {
  onToggleHistory: () => void;
  historyCount: number;
  selectedModel: string;
  isMockMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleHistory,
  historyCount,
  selectedModel,
  isMockMode,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-2 shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
            <Sparkles className="h-6 w-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                Firebase AI <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Extract</span>
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                <Cpu className="h-3 w-3" />
                Firebase Web SDK
              </span>
            </div>
            <p className="text-xs text-gray-400 hidden sm:block">
              Browser-Side Multimodal Data Extraction using Firebase AI Logic (Gemini API)
            </p>
          </div>
        </div>

        {/* Action Controls & Badges */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Model Indicator */}
          <div className="hidden md:flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-gray-300 border border-gray-800">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isMockMode ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isMockMode ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="font-mono text-indigo-300">{selectedModel}</span>
            {isMockMode && (
              <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
                Demo Key
              </span>
            )}
          </div>

          {/* History Button */}
          <button
            onClick={onToggleHistory}
            className="relative flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-gray-300 transition-all hover:bg-gray-800 hover:text-white border border-gray-800 active:scale-95"
            title="Extraction History"
          >
            <History className="h-4 w-4 text-purple-400" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
