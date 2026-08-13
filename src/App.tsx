import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TemplateSelector } from './components/TemplateSelector';
import { InputPanel } from './components/InputPanel';
import { SchemaBuilder } from './components/SchemaBuilder';
import { ExtractionResult } from './components/ExtractionResult';
import { HistoryPanel } from './components/HistoryPanel';
import { PRESET_TEMPLATES } from './constants/templates';
import type { ExtractionTemplate, FieldDefinition, ExtractedResult } from './types/extraction';
import { performAiDataExtractionSpark, envFirebaseConfig, fetchFirestoreTemplates, seedFirestoreTemplates } from './lib/firebase';
import { Sparkles, ArrowRight, FileCode, SlidersHorizontal } from 'lucide-react';

export function App() {
  const [templatesList, setTemplatesList] = useState<ExtractionTemplate[]>(PRESET_TEMPLATES);
  const [isFromFirestore, setIsFromFirestore] = useState(false);

  const [selectedTemplate, setSelectedTemplate] = useState<ExtractionTemplate>(PRESET_TEMPLATES[0]);
  const [fields, setFields] = useState<FieldDefinition[]>(PRESET_TEMPLATES[0].defaultFields);
  const [inputText, setInputText] = useState<string>(PRESET_TEMPLATES[0].sampleText);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [activeTab, setActiveTab] = useState<'input' | 'schema'>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractedResult | null>(null);

  const [selectedModel] = useState<string>('gemini-2.0-flash');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [history, setHistory] = useState<ExtractedResult[]>(() => {
    try {
      const saved = localStorage.getItem('firebase_ai_extraction_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Load dynamic templates from Firestore if available
  useEffect(() => {
    async function loadDynamicTemplates() {
      const res = await fetchFirestoreTemplates();
      if (res.isFromFirestore) {
        setTemplatesList(res.templates);
        setIsFromFirestore(true);
      }
    }
    loadDynamicTemplates();
  }, []);

  const handleSeedFirestore = async () => {
    const success = await seedFirestoreTemplates();
    if (success) {
      setIsFromFirestore(true);
    }
  };

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('firebase_ai_extraction_history', JSON.stringify(history));
  }, [history]);

  // Handle template selection
  const handleSelectTemplate = (template: ExtractionTemplate) => {
    setSelectedTemplate(template);
    setFields(template.defaultFields || []);
    setInputText(template.sampleText || '');
    setSelectedFile(null);
  };

  // Perform AI Extraction
  const handleExtract = async () => {
    if (!inputText.trim() && !selectedFile) {
      setError('Please provide text or upload a file for extraction.');
      return;
    }

    if (fields.length === 0) {
      setError('Please define at least one target schema field.');
      return;
    }

    setIsLoading(true);
    setError(null);
    const startTime = performance.now();

    try {
      const { data, rawText } = await performAiDataExtractionSpark({
        inputText,
        imageFile: selectedFile,
        fields,
        modelName: selectedModel,
      });

      const endTime = performance.now();
      const latencyMs = Math.round(endTime - startTime);

      const newResult: ExtractedResult = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        templateId: selectedTemplate.id,
        templateName: selectedTemplate.name,
        inputType: selectedFile ? 'multimodal' : 'text',
        inputSnippet: inputText.slice(0, 100) || selectedFile?.name || 'Multimodal file input',
        extractedData: data,
        latencyMs,
        modelUsed: selectedModel,
        rawResponseText: rawText,
      };

      setResult(newResult);
      setHistory((prev) => [newResult, ...prev.slice(0, 24)]);
    } catch (err: any) {
      console.error('Extraction Error:', err);
      setError(err.message || 'An unexpected error occurred during AI extraction.');
    } finally {
      setIsLoading(false);
    }
  };

  const isMockMode = envFirebaseConfig.apiKey.includes('DummyApiKey') || envFirebaseConfig.apiKey.length < 15;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <Header
        onToggleHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
        selectedModel={selectedModel}
        isMockMode={isMockMode}
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Hero & Preset Template Selector */}
        <section className="rounded-3xl border border-gray-800 bg-gradient-to-b from-gray-900/90 to-gray-950/90 p-5 shadow-2xl backdrop-blur-xl">
          <TemplateSelector
            selectedTemplateId={selectedTemplate.id}
            onSelectTemplate={handleSelectTemplate}
            templates={templatesList}
            isFromFirestore={isFromFirestore}
            onSeedFirestore={handleSeedFirestore}
          />
        </section>

        {/* Workspace Layout: Left Input/Schema Panel, Right Output Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
          {/* Left Column (Input & Schema Definition) */}
          <div className="lg:col-span-6 flex flex-col space-y-4">
            {/* Mobile/Tab Switcher */}
            <div className="flex items-center justify-between rounded-xl bg-gray-950 p-1 border border-gray-800">
              <button
                onClick={() => setActiveTab('input')}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all ${activeTab === 'input'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                  }`}
              >
                <FileCode className="h-4 w-4" />
                <span>1. Raw Input Text & Media</span>
              </button>

              <button
                onClick={() => setActiveTab('schema')}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all ${activeTab === 'schema'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                  }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>2. JSON Schema ({fields.length})</span>
              </button>
            </div>

            {/* Active Workspace View */}
            <div className="flex-1 flex flex-col min-h-[420px]">
              {activeTab === 'input' ? (
                <InputPanel
                  inputText={inputText}
                  onInputChange={setInputText}
                  selectedFile={selectedFile}
                  onFileSelect={setSelectedFile}
                  onLoadSample={() => setInputText(selectedTemplate.sampleText)}
                  onClear={() => {
                    setInputText('');
                    setSelectedFile(null);
                  }}
                  sampleImageUrl={selectedTemplate.sampleImageUrl}
                />
              ) : (
                <SchemaBuilder fields={fields} onFieldsChange={setFields} />
              )}
            </div>

            {/* AI Extraction Trigger Button */}
            <button
              onClick={handleExtract}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-600/25 transition-all hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed border border-white/20"
            >
              <Sparkles className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Extracting Data with Firebase AI Logic...' : 'Extract Structured Data with AI'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right Column (Structured Output View) */}
          <div className="lg:col-span-6 flex flex-col min-h-[420px]">
            <ExtractionResult result={result} isLoading={isLoading} error={error} />
          </div>
        </div>
      </main>

      {/* Slide-over Drawers */}
      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistoryItem={(item) => {
          setResult(item);
          setInputText(item.inputSnippet);
        }}
        onClearHistory={() => setHistory([])}
      />
    </div>
  );
}

export default App;
