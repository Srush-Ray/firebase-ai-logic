import React, { useState } from 'react';
import type { ExtractedResult } from '../types/extraction';
import { History, X, Search, Trash2, Clock, ChevronRight } from 'lucide-react';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: ExtractedResult[];
  onSelectHistoryItem: (item: ExtractedResult) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistoryItem,
  onClearHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredHistory = history.filter(
    (item) =>
      item.templateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.inputSnippet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      JSON.stringify(item.extractedData).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md bg-gray-900 border-l border-gray-800 shadow-2xl backdrop-blur-xl animate-slide-left">
      <div className="flex flex-col w-full h-full p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400 border border-purple-500/20">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Extraction History</h2>
              <p className="text-xs text-gray-400">{history.length} saved sessions</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-rose-400 transition-colors"
                title="Clear all history"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Search Filter */}
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search past extractions..."
            className="w-full rounded-xl border border-gray-800 bg-gray-950 pl-9 pr-3 py-2 text-xs text-white placeholder-gray-600 focus:border-purple-500 focus:outline-none"
          />
        </div>

        {/* History Item List */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
              <Clock className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-xs">No matching extraction records found.</p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onSelectHistoryItem(item);
                  onClose();
                }}
                className="group w-full flex flex-col text-left rounded-xl border border-gray-800 bg-gray-950/70 p-3 transition-all hover:border-purple-500/50 hover:bg-gray-950"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-300 border border-purple-500/20">
                    {item.templateName}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <p className="mt-2 text-xs text-gray-300 font-mono line-clamp-2 leading-relaxed">
                  "{item.inputSnippet}"
                </p>

                <div className="mt-2 flex items-center justify-between pt-2 border-t border-gray-800/60 text-[10px] text-gray-500">
                  <span className="font-mono text-emerald-400">
                    {Object.keys(item.extractedData).length} fields extracted
                  </span>
                  <span className="flex items-center gap-0.5 text-purple-400 group-hover:translate-x-0.5 transition-transform">
                    Reload <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
