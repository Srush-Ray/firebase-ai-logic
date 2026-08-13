import React, { useState } from 'react';
import type { ExtractedResult } from '../types/extraction';
import { FileJson, Table, CreditCard, Copy, Download, Check, Clock, Cpu, Sparkles, AlertCircle, FileSpreadsheet } from 'lucide-react';

interface ExtractionResultProps {
  result: ExtractedResult | null;
  isLoading: boolean;
  error: string | null;
}

export const ExtractionResult: React.FC<ExtractionResultProps> = ({
  result,
  isLoading,
  error,
}) => {
  const [viewMode, setViewMode] = useState<'card' | 'json' | 'table'>('card');
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] rounded-2xl border border-gray-800 bg-gray-900/70 p-8 text-center shadow-xl backdrop-blur-md">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-3 shadow-lg shadow-indigo-500/30">
          <Sparkles className="h-8 w-8 text-white animate-spin" />
        </div>
        <h3 className="mt-4 text-base font-bold text-white">Firebase AI Logic Extracting Data...</h3>
        <p className="mt-1 text-xs text-gray-400 max-w-sm">
          Processing multimodal text and schema requirements directly in client SDK
        </p>

        {/* Loading Progress Animation Bar */}
        <div className="mt-6 w-full max-w-xs overflow-hidden rounded-full bg-gray-800">
          <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center shadow-xl">
        <div className="rounded-full bg-rose-500/20 p-3 text-rose-400">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h3 className="mt-3 text-base font-bold text-rose-200">Extraction Error</h3>
        <p className="mt-1 text-xs text-rose-300 max-w-md font-mono">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] rounded-2xl border border-dashed border-gray-800 bg-gray-900/40 p-8 text-center">
        <div className="rounded-2xl bg-gray-900 p-4 border border-gray-800 text-gray-500">
          <Sparkles className="h-8 w-8 text-indigo-400" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-gray-300">Ready to Extract Data</h3>
        <p className="mt-1 text-xs text-gray-500 max-w-xs">
          Select a template preset or customize schema fields, input your text/file, and click "Extract Data with AI".
        </p>
      </div>
    );
  }

  const jsonString = JSON.stringify(result.extractedData, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_${result.templateId}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const data = result.extractedData;
    let csvContent = 'Field,Value\n';
    Object.entries(data).forEach(([key, value]) => {
      const valStr = typeof value === 'object' ? JSON.stringify(value).replace(/"/g, '""') : String(value).replace(/"/g, '""');
      csvContent += `"${key}","${valStr}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_${result.templateId}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-gray-800 bg-gray-900/80 p-4 shadow-2xl backdrop-blur-md">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">Extracted Structured Output</h3>
            <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-mono text-indigo-300 border border-indigo-500/30">
              {result.templateName}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-gray-500" />
              {result.latencyMs}ms
            </span>
            <span className="flex items-center gap-1">
              <Cpu className="h-3 w-3 text-gray-500" />
              {result.modelUsed}
            </span>
          </div>
        </div>

        {/* Action Controls & Views */}
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex rounded-lg bg-gray-950 p-1 border border-gray-800">
            <button
              onClick={() => setViewMode('card')}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                viewMode === 'card' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
              title="Card View"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Card</span>
            </button>
            <button
              onClick={() => setViewMode('json')}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                viewMode === 'json' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
              title="Raw JSON View"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>JSON</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
              title="Table Grid View"
            >
              <Table className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
          </div>

          {/* Export Utilities */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            title="Copy JSON"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="flex items-center gap-1 rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            title="Download JSON"
          >
            <Download className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden sm:inline">JSON</span>
          </button>

          <button
            onClick={handleDownloadCsv}
            className="flex items-center gap-1 rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            title="Export CSV"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">CSV</span>
          </button>
        </div>
      </div>

      {/* Main View Area */}
      <div className="mt-4 flex-1 overflow-auto">
        {viewMode === 'json' && (
          <pre className="h-full min-h-[300px] overflow-auto rounded-xl border border-gray-800 bg-gray-950 p-4 font-mono text-xs text-emerald-400 leading-relaxed">
            {jsonString}
          </pre>
        )}

        {viewMode === 'card' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(result.extractedData).map(([key, value]) => {
              const isArray = Array.isArray(value);
              const isObject = typeof value === 'object' && value !== null && !isArray;

              return (
                <div
                  key={key}
                  className={`rounded-xl border border-gray-800 bg-gray-950/80 p-3.5 transition-all hover:border-gray-700 ${
                    isArray || isObject ? 'col-span-1 sm:col-span-2 lg:col-span-3' : ''
                  }`}
                >
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider font-mono">
                    {key.replace(/_/g, ' ')}
                  </span>

                  <div className="mt-1 text-sm font-medium text-white">
                    {isArray ? (
                      <div className="mt-2 space-y-2">
                        {value.map((item: any, idx: number) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-gray-800 bg-gray-900 p-2.5 text-xs text-gray-300 font-mono"
                          >
                            {typeof item === 'object' ? (
                              <pre className="whitespace-pre-wrap">{JSON.stringify(item, null, 2)}</pre>
                            ) : (
                              <span>{String(item)}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : isObject ? (
                      <pre className="mt-2 rounded-lg border border-gray-800 bg-gray-900 p-2.5 font-mono text-xs text-indigo-300 whitespace-pre-wrap">
                        {JSON.stringify(value, null, 2)}
                      </pre>
                    ) : typeof value === 'boolean' ? (
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${
                          value ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {value ? 'TRUE' : 'FALSE'}
                      </span>
                    ) : (
                      <span className="text-gray-200 font-mono">{String(value)}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'table' && (
          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950">
            <table className="w-full text-left text-xs font-mono text-gray-300">
              <thead className="border-b border-gray-800 bg-gray-900 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Key Property</th>
                  <th className="px-4 py-3 font-semibold">Data Type</th>
                  <th className="px-4 py-3 font-semibold">Extracted Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {Object.entries(result.extractedData).map(([key, value]) => (
                  <tr key={key} className="hover:bg-gray-900/50">
                    <td className="px-4 py-3 font-bold text-indigo-400">{key}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {Array.isArray(value) ? 'array' : typeof value}
                    </td>
                    <td className="px-4 py-3 text-gray-200 max-w-xs truncate">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
