import React, { useRef } from 'react';
import { FileText, Image as ImageIcon, Trash2, RefreshCw, FileUp, Sparkles } from 'lucide-react';

interface InputPanelProps {
  inputText: string;
  onInputChange: (text: string) => void;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onLoadSample: () => void;
  onClear: () => void;
  sampleImageUrl?: string;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  inputText,
  onInputChange,
  selectedFile,
  onFileSelect,
  onLoadSample,
  onClear,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onFileSelect(file);
      if (inputText.includes('ACME SUPERSTORE') || inputText.includes('Sarah Jenkins') || inputText.includes('Robert Vance') || inputText.includes('Ticket #88419') || inputText.includes('TECH INNOVATORS SUMMIT')) {
        onInputChange('');
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      onFileSelect(file);
      if (inputText.includes('ACME SUPERSTORE') || inputText.includes('Sarah Jenkins') || inputText.includes('Robert Vance') || inputText.includes('Ticket #88419') || inputText.includes('TECH INNOVATORS SUMMIT')) {
        onInputChange('');
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  return (
    <div className="flex flex-col h-full rounded-2xl border border-gray-800 bg-gray-900/70 p-4 shadow-xl backdrop-blur-md">
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-indigo-500/10 p-1.5 text-indigo-400 border border-indigo-500/20">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">Unstructured Input</h3>
            <p className="text-[11px] text-gray-400">Paste document text or upload an image file</p>
          </div>
        </div>

        {/* Header Utilities */}
        <div className="flex items-center gap-2">
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20 transition-all active:scale-95"
            title="Load sample document text"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Load Sample</span>
          </button>
          {(inputText || selectedFile) && (
            <button
              onClick={onClear}
              className="flex items-center gap-1 rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1 text-xs font-medium text-gray-400 hover:bg-gray-800 hover:text-rose-400 transition-colors"
              title="Clear text and file"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Multimodal Drag & Drop Area */}
      <div className="mt-3">
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          className={`group cursor-pointer rounded-xl border border-dashed p-3 text-center transition-all ${
            selectedFile
              ? 'border-indigo-500/50 bg-indigo-950/20'
              : 'border-gray-800 bg-gray-950/60 hover:border-indigo-500/40 hover:bg-gray-950'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <div className="text-left overflow-hidden">
                  <p className="text-xs font-bold text-gray-200 truncate">{selectedFile.name}</p>
                  <p className="text-[10px] text-gray-400">
                    {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Multimodal Image'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFileSelect(null);
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-800 hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <FileUp className="h-4 w-4 text-indigo-400 group-hover:scale-110 transition-transform" />
              <span>
                Drop image / document here or <span className="text-indigo-400 underline">browse</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Text Area */}
      <div className="mt-3 flex-1 flex flex-col">
        <textarea
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Paste raw unstructured text here (e.g. invoice contents, resume, clinical note, customer review)..."
          className="w-full flex-1 min-h-[220px] resize-none rounded-xl border border-gray-800 bg-gray-950 p-3.5 font-mono text-xs text-gray-200 placeholder-gray-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed"
        />

        {/* Footer Metrics */}
        <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500 px-1">
          <span className="font-mono">
            {wordCount} words | {charCount} chars
          </span>
          <span className="flex items-center gap-1 text-indigo-400/80">
            <Sparkles className="h-3 w-3" /> Ready for Gemini Multimodal Logic
          </span>
        </div>
      </div>
    </div>
  );
};
