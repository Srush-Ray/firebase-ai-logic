import React, { useState } from 'react';
import type { FieldDefinition, FieldType } from '../types/extraction';
import { Settings2, Plus, Trash2, Code2 } from 'lucide-react';

interface SchemaBuilderProps {
  fields: FieldDefinition[];
  onFieldsChange: (fields: FieldDefinition[]) => void;
}

export const SchemaBuilder: React.FC<SchemaBuilderProps> = ({
  fields,
  onFieldsChange,
}) => {
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<FieldType>('string');
  const [newFieldDesc, setNewFieldDesc] = useState('');

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldName.trim()) return;

    const formattedName = newFieldName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '');

    const newField: FieldDefinition = {
      id: Date.now().toString(),
      name: formattedName,
      type: newFieldType,
      description: newFieldDesc.trim() || `Extracted ${formattedName}`,
      required: true,
      ...(newFieldType === 'enum' ? { enumValues: ['OPTION_A', 'OPTION_B'] } : {}),
      ...(newFieldType === 'array' ? { itemType: 'string' } : {}),
    };

    onFieldsChange([...fields, newField]);
    setNewFieldName('');
    setNewFieldDesc('');
  };

  const handleRemoveField = (id: string) => {
    onFieldsChange(fields.filter((f) => f.id !== id));
  };

  const handleToggleRequired = (id: string) => {
    onFieldsChange(
      fields.map((f) => (f.id === id ? { ...f, required: !f.required } : f))
    );
  };

  const handleTypeChange = (id: string, type: FieldType) => {
    onFieldsChange(
      fields.map((f) =>
        f.id === id
          ? {
              ...f,
              type,
              enumValues: type === 'enum' ? ['OPTION_A', 'OPTION_B'] : undefined,
              itemType: type === 'array' ? 'string' : undefined,
            }
          : f
      )
    );
  };

  // Build JSON schema object representation for display
  const jsonSchemaObject = {
    type: 'object',
    properties: fields.reduce((acc, f) => {
      acc[f.name] = {
        type: f.type,
        description: f.description,
        ...(f.enumValues ? { enum: f.enumValues } : {}),
        ...(f.itemType ? { items: { type: f.itemType } } : {}),
      };
      return acc;
    }, {} as Record<string, any>),
    required: fields.filter((f) => f.required).map((f) => f.name),
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-gray-800 bg-gray-900/70 p-4 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-purple-500/10 p-1.5 text-purple-400 border border-purple-500/20">
            <Settings2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">Target Output Schema</h3>
            <p className="text-[11px] text-gray-400">Custom JSON extraction properties</p>
          </div>
        </div>

        <button
          onClick={() => setShowJsonPreview(!showJsonPreview)}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
            showJsonPreview
              ? 'bg-purple-600 text-white shadow-sm'
              : 'border border-gray-800 bg-gray-950 text-gray-400 hover:text-white'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>{showJsonPreview ? 'Visual Form' : 'Schema JSON'}</span>
        </button>
      </div>

      {showJsonPreview ? (
        <div className="mt-3 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-1 text-[11px] text-gray-400">
            <span className="font-mono text-purple-400">Schema.object() configuration</span>
            <span>{fields.length} active parameters</span>
          </div>
          <pre className="flex-1 overflow-auto rounded-xl border border-gray-800 bg-gray-950 p-3.5 font-mono text-xs text-purple-300">
            {JSON.stringify(jsonSchemaObject, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="mt-3 flex-1 flex flex-col overflow-hidden">
          {/* Add New Field Quick Bar */}
          <form onSubmit={handleAddField} className="flex gap-2 mb-3">
            <input
              type="text"
              value={newFieldName}
              onChange={(e) => setNewFieldName(e.target.value)}
              placeholder="Field name (e.g. total_amount)..."
              className="flex-1 rounded-xl border border-gray-800 bg-gray-950 px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:border-purple-500 focus:outline-none"
            />
            <select
              value={newFieldType}
              onChange={(e) => setNewFieldType(e.target.value as FieldType)}
              className="rounded-xl border border-gray-800 bg-gray-950 px-2 py-1.5 text-xs text-purple-300 focus:border-purple-500 focus:outline-none"
            >
              <option value="string">String</option>
              <option value="number">Number</option>
              <option value="boolean">Boolean</option>
              <option value="array">Array</option>
              <option value="enum">Enum</option>
              <option value="object">Object</option>
            </select>
            <button
              type="submit"
              disabled={!newFieldName.trim()}
              className="flex items-center gap-1 rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>

          {/* Active Field List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {fields.map((field) => (
              <div
                key={field.id}
                className="group flex flex-col gap-2 rounded-xl border border-gray-800 bg-gray-950 p-2.5 transition-all hover:border-gray-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="font-mono text-xs font-bold text-gray-200 truncate">
                      {field.name}
                    </span>
                    <select
                      value={field.type}
                      onChange={(e) => handleTypeChange(field.id, e.target.value as FieldType)}
                      className="rounded bg-gray-900 px-2 py-0.5 font-mono text-[10px] text-purple-300 border border-gray-800 focus:outline-none"
                    >
                      <option value="string">string</option>
                      <option value="number">number</option>
                      <option value="boolean">boolean</option>
                      <option value="array">array</option>
                      <option value="enum">enum</option>
                      <option value="object">object</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRequired(field.id)}
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold border transition-colors ${
                        field.required
                          ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-400'
                          : 'border-gray-800 bg-gray-900 text-gray-500'
                      }`}
                    >
                      {field.required ? 'Required' : 'Optional'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveField(field.id)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-900 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={field.description}
                  onChange={(e) => {
                    const desc = e.target.value;
                    onFieldsChange(
                      fields.map((f) => (f.id === field.id ? { ...f, description: desc } : f))
                    );
                  }}
                  placeholder="Field description for Gemini AI..."
                  className="w-full rounded bg-gray-900 px-2 py-1 text-[11px] text-gray-400 border border-gray-800/80 focus:border-purple-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
