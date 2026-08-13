import React from 'react';
import type { ExtractionTemplate } from '../types/extraction';
import { PRESET_TEMPLATES } from '../constants/templates';
import { Receipt, UserCheck, Stethoscope, MessageSquare, Calendar, Sparkles, Check, FileText, Database, Cloud } from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplateId: string;
  onSelectTemplate: (template: ExtractionTemplate) => void;
  templates?: ExtractionTemplate[];
  isFromFirestore?: boolean;
  onSeedFirestore?: () => void;
}

const getTemplateIcon = (iconName: string) => {
  switch (iconName) {
    case 'Receipt':
      return <Receipt className="h-5 w-5 text-indigo-400" />;
    case 'UserCheck':
      return <UserCheck className="h-5 w-5 text-emerald-400" />;
    case 'Stethoscope':
      return <Stethoscope className="h-5 w-5 text-rose-400" />;
    case 'MessageSquare':
      return <MessageSquare className="h-5 w-5 text-amber-400" />;
    case 'Calendar':
      return <Calendar className="h-5 w-5 text-purple-400" />;
    default:
      return <FileText className="h-5 w-5 text-blue-400" />;
  }
};

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplateId,
  onSelectTemplate,
  templates = PRESET_TEMPLATES,
  isFromFirestore = false,
  onSeedFirestore,
}) => {
  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">
            Select Extraction Preset
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {isFromFirestore ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
              <Cloud className="h-3 w-3" />
              Fetched from Firestore
            </span>
          ) : (
            <button
              onClick={onSeedFirestore}
              className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-2.5 py-0.5 text-xs font-medium text-gray-400 border border-gray-800 hover:text-white hover:border-indigo-500/40 transition-colors"
              title="Upload templates to Cloud Firestore"
            >
              <Database className="h-3 w-3 text-indigo-400" />
              <span>Seed to Firestore</span>
            </button>
          )}
          <span className="text-xs text-gray-500 hidden sm:inline">
            {templates.length} Active Schemas
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {templates.map((template) => {
          const isSelected = selectedTemplateId === template.id;
          return (
            <button
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              className={`relative flex flex-col justify-between rounded-xl p-3.5 text-left transition-all border ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-950/40 text-white ring-1 ring-indigo-500/50 shadow-lg shadow-indigo-950/30'
                  : 'border-gray-800 bg-gray-900/60 text-gray-400 hover:border-gray-700 hover:bg-gray-900 hover:text-gray-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="rounded-lg bg-gray-950 p-2 border border-gray-800">
                    {getTemplateIcon(template.icon)}
                  </div>
                  {isSelected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-white">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <h3 className="text-xs font-bold text-gray-200 line-clamp-1">{template.name}</h3>
                <p className="mt-1 text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                  {template.description}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-gray-800/80 pt-2 text-[10px]">
                <span className="rounded bg-gray-950 px-2 py-0.5 font-medium text-gray-400 border border-gray-800">
                  {template.category}
                </span>
                <span className="text-indigo-400 font-mono">
                  {template.defaultFields?.length || 0} fields
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
