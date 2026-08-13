import React, { useState } from 'react';
import { X, Key, ShieldAlert, CheckCircle2, Cpu, Layers } from 'lucide-react';
import { envFirebaseConfig } from '../lib/firebase';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  customApiKey: string;
  onSaveCustomApiKey: (key: string) => void;
  selectedModel: string;
  onSelectModel: (model: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  customApiKey,
  onSaveCustomApiKey,
  selectedModel,
  onSelectModel,
}) => {
  const [inputKey, setInputKey] = useState(customApiKey);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCustomApiKey(inputKey.trim());
    onClose();
  };

  const activeKey = inputKey || envFirebaseConfig.apiKey;
  const isDummy = activeKey.includes('DummyApiKey') || activeKey.length < 15;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-2xl shadow-indigo-950/40">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400 border border-indigo-500/20">
              <Key className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Firebase & AI Credentials</h2>
              <p className="text-xs text-gray-400">Manage client-side Gemini model settings</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          {/* Status Alert */}
          {isDummy ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-300">Using Demo Key from .env</span>
                  <p className="mt-0.5 text-gray-300">
                    The app is initialized with testing credentials (<code className="text-amber-300">VITE_FIREBASE_API_KEY</code>). Client-side intelligent extraction simulation is active. Enter a live Gemini / Firebase API Key below to enable direct cloud requests.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span className="font-medium">Custom API Key active for direct Firebase AI Logic requests.</span>
              </div>
            </div>
          )}

          {/* Custom API Key Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-300">
              Gemini / Firebase API Key (Optional)
            </label>
            <div className="mt-1.5 relative">
              <input
                type="password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-gray-700 bg-gray-950 px-3.5 py-2.5 font-mono text-xs text-white placeholder-gray-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <p className="mt-1 text-[11px] text-gray-500">
              Provide a valid API Key from Firebase Console or Google AI Studio for live execution.
            </p>
          </div>

          {/* Model Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-300">
              Gemini Model Version
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {[
                { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', speed: 'Ultra Fast' },
                { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', speed: 'Balanced' },
                { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', speed: 'Max Precision' },
              ].map((model) => (
                <button
                  type="button"
                  key={model.id}
                  onClick={() => onSelectModel(model.id)}
                  className={`flex flex-col items-start rounded-xl p-3 text-left transition-all border ${
                    selectedModel === model.id
                      ? 'border-indigo-500 bg-indigo-500/10 text-white ring-1 ring-indigo-500/50'
                      : 'border-gray-800 bg-gray-950/60 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-1 text-xs font-bold">
                    <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{model.name}</span>
                  </div>
                  <span className="mt-1 text-[10px] text-gray-500">{model.speed}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Loaded Firebase Environment Info */}
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-gray-400 font-semibold text-[11px]">
              <span className="flex items-center gap-1">
                <Layers className="h-3.5 w-3.5 text-gray-500" />
                Firebase Project ID:
              </span>
              <span className="font-mono text-indigo-300">{envFirebaseConfig.projectId || 'demo-ai-app'}</span>
            </div>
            <div className="flex items-center justify-between text-gray-400 font-semibold text-[11px]">
              <span>Auth Domain:</span>
              <span className="font-mono text-gray-300">{envFirebaseConfig.authDomain}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-800 bg-gray-950 px-4 py-2 text-xs font-semibold text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-500 transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
