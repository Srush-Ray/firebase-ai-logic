export type FieldType = 'string' | 'number' | 'boolean' | 'array' | 'object' | 'enum';

export interface FieldDefinition {
  id: string;
  name: string;
  type: FieldType;
  description: string;
  required: boolean;
  enumValues?: string[];
  itemType?: FieldType; // For array types
}

export interface ExtractionTemplate {
  id: string;
  name: string;
  category: 'Finance' | 'HR & Hiring' | 'Medical' | 'Customer Support' | 'Events' | 'Custom';
  icon: string;
  description: string;
  sampleText: string;
  sampleImageUrl?: string;
  defaultFields: FieldDefinition[];
}

export interface ExtractedResult {
  id: string;
  timestamp: string;
  templateId: string;
  templateName: string;
  inputType: 'text' | 'image' | 'multimodal';
  inputSnippet: string;
  extractedData: Record<string, any>;
  latencyMs: number;
  modelUsed: string;
  confidenceScore?: number;
  rawResponseText?: string;
}

export interface FirebaseAiConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  modelName: string;
  temperature: number;
}
