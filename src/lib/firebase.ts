import { initializeApp, getApps, getApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, Schema } from 'firebase/ai';
import { getFirestore, collection, getDocs, doc, setDoc } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import type { FieldDefinition, ExtractionTemplate } from '../types/extraction';
import { PRESET_TEMPLATES } from '../constants/templates';

import { initializeAppCheck, CustomProvider } from 'firebase/app-check';

// Default config from env
export const envFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  appCheckDebugToken: import.meta.env.VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN || '',
};

let appInstance: FirebaseApp | null = null;
let firestoreInstance: Firestore | null = null;
let appCheckInstance: any = null;
console.log("you here")
// Set App Check Debug Token & Development Flag
if (typeof window !== 'undefined') {
  const token = envFirebaseConfig.appCheckDebugToken || 'EB1A892F-E237-424F-9F63-AA836B4B28C1';
  (self as any).FIREBASE_APPCHECK_EXECUTE_IN_DEV = true;
  (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = token;
  console.log(
    `%c[Firebase App Check Debug Token]%c ${token}`,
    'background: #4f46e5; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;',
    'color: #38bdf8; font-weight: bold; font-size: 13px;'
  );
}

export function getFirebaseApp(): FirebaseApp {
  if (!appInstance) {
    if (getApps().length > 0) {
      appInstance = getApp();
    } else {
      appInstance = initializeApp(envFirebaseConfig);
    }

    if (typeof window !== 'undefined' && !appCheckInstance) {
      try {
        const token = envFirebaseConfig.appCheckDebugToken;
        appCheckInstance = initializeAppCheck(appInstance, {
          provider: new CustomProvider({
            getToken: () =>
              Promise.resolve({
                token,
                expireTimeMillis: Date.now() + 3600000 * 24,
              }),
          }),
          isTokenAutoRefreshEnabled: true,
        });
      } catch (e) {
        console.warn('App Check init skipped:', e);
      }
    }
  }
  return appInstance;
}

export function getFirestoreDb(): Firestore {
  if (!firestoreInstance) {
    const app = getFirebaseApp();
    firestoreInstance = getFirestore(app);
  }
  return firestoreInstance;
}

/**
 * Fetch extraction templates dynamically from Cloud Firestore 'templates' collection
 */
export async function fetchFirestoreTemplates(): Promise<{ templates: ExtractionTemplate[]; isFromFirestore: boolean }> {
  try {
    const db = getFirestoreDb();
    const querySnapshot = await getDocs(collection(db, 'templates'));

    if (!querySnapshot.empty) {
      const templates: ExtractionTemplate[] = [];
      querySnapshot.forEach((docSnap) => {
        templates.push(docSnap.data() as ExtractionTemplate);
      });
      return { templates, isFromFirestore: true };
    }
  } catch (err) {
    console.warn('Firestore templates fetch bypassed (using local defaults):', err);
  }
  return { templates: PRESET_TEMPLATES, isFromFirestore: false };
}

/**
 * Seed preset templates to Cloud Firestore 'templates' collection
 */
export async function seedFirestoreTemplates(): Promise<boolean> {
  try {
    const db = getFirestoreDb();
    for (const template of PRESET_TEMPLATES) {
      await setDoc(doc(db, 'templates', template.id), template);
    }
    return true;
  } catch (err) {
    console.error('Failed to seed templates to Firestore:', err);
    return false;
  }
}

/**
 * Convert file to base64 inline data format expected by Firebase AI Logic SDK
 */
export async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string } }> {
  let detectedMimeType = file.type;
  if (!detectedMimeType) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') detectedMimeType = 'application/pdf';
    else if (ext === 'png') detectedMimeType = 'image/png';
    else if (ext === 'webp') detectedMimeType = 'image/webp';
    else detectedMimeType = 'image/jpeg';
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64Data = reader.result.split(',')[1];
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: detectedMimeType,
          },
        });
      } else {
        reject(new Error('Failed to read file as base64 string'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Build Schema object for Firebase AI Logic
 */
function buildFirebaseSchema(fields: FieldDefinition[]): Schema {
  const propertiesObj: Record<string, Schema> = {};
  const requiredList: string[] = [];

  fields.forEach((field) => {
    if (field.required) {
      requiredList.push(field.name);
    }

    switch (field.type) {
      case 'number':
        propertiesObj[field.name] = Schema.number({ description: field.description });
        break;
      case 'boolean':
        propertiesObj[field.name] = Schema.boolean({ description: field.description });
        break;
      case 'enum':
        propertiesObj[field.name] = Schema.enumString({
          description: field.description,
          enum: field.enumValues || ['DEFAULT'],
        });
        break;
      case 'array':
        if (field.itemType === 'object') {
          propertiesObj[field.name] = Schema.array({
            description: field.description,
            items: Schema.object({
              properties: {
                item_name: Schema.string({ description: 'Item name or description' }),
                quantity: Schema.number({ description: 'Quantity or count' }),
                unit_price: Schema.number({ description: 'Price per unit' }),
                total: Schema.number({ description: 'Total line price' }),
              },
            }),
          });
        } else {
          propertiesObj[field.name] = Schema.array({
            description: field.description,
            items: Schema.string({ description: `Item of type ${field.itemType}` }),
          });
        }
        break;
      case 'string':
      default:
        propertiesObj[field.name] = Schema.string({ description: field.description });
        break;
    }
  });

  return Schema.object({
    properties: propertiesObj,
    optionalProperties: fields.filter((f) => !f.required).map((f) => f.name),
  });
}

/**
 * Execute AI Data Extraction using Firebase AI Logic (Gemini model)
 */
export async function performAiDataExtractionSpark(params: {
  inputText: string;
  imageFile?: File | null;
  fields: FieldDefinition[];
  modelName?: string;
}): Promise<{ data: Record<string, any>; isMock: boolean; rawText?: string }> {
  const { inputText, imageFile, fields, modelName = 'gemini-3.7-flash' } = params;
  const apiKeyToUse = envFirebaseConfig.apiKey;

  // Check if testing with dummy key or live key
  const isDummyKey = apiKeyToUse.includes('DummyApiKey') || apiKeyToUse.length < 15;

  if (!isDummyKey) {
    try {
      const firebaseApp = getFirebaseApp();
      const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
      const schemaObj = buildFirebaseSchema(fields);

      let promptInstructions = '';
      if (imageFile) {
        promptInstructions = `
EXTRACT STRUCTURED DATA EXCLUSIVELY AND STRICTLY FROM THE ATTACHED DOCUMENT/IMAGE FILE: "${imageFile.name}".
- CRITICAL: Read all text, facts, dates, names, and numbers DIRECTLY from the attached document file.
- DO NOT use, infer, or mix any sample text, placeholder values, or template text.
- If a value is missing from the document file, leave it null or empty string.
- Return strictly JSON output matching the requested schema.
        `;
      } else {
        promptInstructions = `
Extract structured information from the provided input text according to the requested JSON schema.
- Ensure accuracy and extract exact values where present.
- Return strictly JSON output matching the schema.

INPUT TEXT:
${inputText}
        `;
      }

      let parts: any[] = [promptInstructions];

      if (imageFile) {
        const imagePart = await fileToGenerativePart(imageFile);
        parts.push(imagePart);
      }

      // Active model candidates supported on Firebase AI Logic (Gemini Developer API)
      const requestedModel = (modelName && !modelName.includes('lite') && !modelName.includes('2.5')) ? modelName : 'gemini-3.8-flash';
      const modelsToTry = Array.from(new Set([requestedModel, 'gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.8-flash-exp']));
      let lastError: any = null;

      for (const currentModel of modelsToTry) {
        try {
          const generativeModel = getGenerativeModel(ai, {
            model: currentModel,
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema: schemaObj,
              temperature: 0.1,
            } as any,
          });

          const result = await generativeModel.generateContent(parts);
          const response = await result.response;
          const text = response.text();
          const parsedData = JSON.parse(text);

          return { data: parsedData, isMock: false, rawText: text };
        } catch (err: any) {
          lastError = err;
          const errStr = String(err.message || err);
          if (errStr.includes('404') || errStr.includes('no longer available') || errStr.includes('not found')) {
            console.warn(`Model "${currentModel}" returned 404 in project "${envFirebaseConfig.projectId}". Trying next model candidate...`);
            continue;
          }
          throw err;
        }
      }

      if (lastError) {
        throw new Error(`Firebase AI Logic call failed: ${lastError.message || String(lastError)}. Please verify that Gemini Developer API is enabled in your Google Cloud / Firebase console for project "${envFirebaseConfig.projectId}".`);
      }
    } catch (err: any) {
      console.error('❌ Firebase AI Logic cloud request failed:', err);
      throw new Error(`Firebase AI Logic call failed: ${err.message || String(err)}.`);
    }
  }

  // Smart client-side fallback extractor for testing with dummy credentials
  await new Promise((res) => setTimeout(res, 1200)); // Simulate AI model response latency

  const mockExtracted: Record<string, any> = {};

  fields.forEach((field) => {
    mockExtracted[field.name] = generateSmartMockFieldValue(field, inputText, imageFile);
  });

  return {
    data: mockExtracted,
    isMock: true,
    rawText: JSON.stringify(mockExtracted, null, 2),
  };
}

/**
 * Intelligent helper to extract contextual values from text or file for mock/demo mode
 */
function generateSmartMockFieldValue(field: FieldDefinition, text: string, imageFile?: File | null): any {
  const lowerText = text.toLowerCase();

  // If a file is uploaded, extract dynamic fields based on file metadata
  if (imageFile) {
    const rawName = imageFile.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const formattedName = rawName.replace(/\b\w/g, (c) => c.toUpperCase());

    if (field.name.includes('name')) {
      return formattedName || 'Uploaded Document Candidate';
    }
    if (field.name.includes('email')) {
      const cleanHandle = rawName.replace(/\s+/g, '.').toLowerCase();
      return `${cleanHandle || 'user'}@extracted-doc.com`;
    }
    if (field.name.includes('vendor') || field.name.includes('store')) {
      return `${formattedName} Solutions`;
    }
    if (field.name.includes('invoice') || field.name.includes('reference') || field.name.includes('booking')) {
      const numMatch = imageFile.name.match(/\d+/);
      return `INV-${numMatch ? numMatch[0] : Math.floor(10000 + Math.random() * 90000)}`;
    }
    if (field.name.includes('title')) {
      return `Document Analyst (${imageFile.name})`;
    }
  }

  // Invoice / Receipt heuristics
  if (field.name.includes('vendor') || field.name.includes('store')) {
    const match = text.match(/([A-Z0-9\s]+(?:INC|LLC|STORE|CORP|PHARMACY|SUPERSTORE))/i);
    return match ? match[1].trim() : 'ACME Superstore Inc.';
  }
  if (field.name.includes('invoice') || field.name.includes('reference') || field.name.includes('booking')) {
    const match = text.match(/(?:INV|RX|TIS|Order|Reference|#)[-:\s]*([A-Z0-9-]+)/i);
    return match ? match[1] : 'INV-2026-88942';
  }
  if (field.name.includes('date')) {
    const match = text.match(/\d{4}-\d{2}-\d{2}|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2},? \d{4}/i);
    return match ? match[0] : '2026-08-10';
  }
  if (field.name.includes('total') || field.name.includes('amount') || field.name.includes('price')) {
    const matches = text.match(/\$\s?([\d,]+\.\d{2})/g);
    if (matches && matches.length > 0) {
      const lastMatch = matches[matches.length - 1].replace(/[\$\s,]/g, '');
      return parseFloat(lastMatch) || 1136.56;
    }
    return 1136.56;
  }
  if (field.name.includes('tax')) {
    const match = text.match(/TAX[^$]*\$\s?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1]) : 87.08;
  }
  if (field.name.includes('subtotal')) {
    const match = text.match(/SUBTOTAL[^$]*\$\s?([\d,]+\.\d{2})/i);
    return match ? parseFloat(match[1]) : 1024.48;
  }

  // Resume heuristics
  if (field.name.includes('name')) {
    const match = text.match(/(?:Candidate Profile|Name|Patient):\s*([A-Za-z\s]+)/i);
    return match ? match[1].trim() : 'Sarah Jenkins';
  }
  if (field.name.includes('email')) {
    const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    return match ? match[0] : 'sarah.jenkins.dev@example.com';
  }
  if (field.name.includes('experience') && field.type === 'number') {
    const match = text.match(/(\d+)\+?\s*years/i);
    return match ? parseInt(match[1], 10) : 7;
  }

  // Enum field heuristics
  if (field.type === 'enum' && field.enumValues && field.enumValues.length > 0) {
    for (const val of field.enumValues) {
      if (lowerText.includes(val.toLowerCase())) return val;
    }
    return field.enumValues[0];
  }

  // Boolean heuristics
  if (field.type === 'boolean') {
    if (field.name.includes('bug')) return lowerText.includes('bug') || lowerText.includes('error') || lowerText.includes('freeze');
    return true;
  }

  // Array type heuristics
  if (field.type === 'array') {
    if (field.itemType === 'object') {
      return [
        { item_name: 'Ultra HD Monitor 27"', quantity: 2, unit_price: 349.99, total: 699.98 },
        { item_name: 'Ergonomic Mechanical Keyboard', quantity: 1, unit_price: 129.50, total: 129.50 },
        { item_name: 'Wireless Ergonomic Mouse', quantity: 3, unit_price: 45.00, total: 135.00 },
      ];
    }
    if (field.name.includes('skills')) {
      return ['TypeScript', 'React', 'Node.js', 'Firebase', 'Tailwind CSS', 'GraphQL'];
    }
    if (field.name.includes('attendees')) {
      return ['Marcus Vance', 'Emily Vance'];
    }
    return ['Item 1', 'Item 2'];
  }

  // Number default
  if (field.type === 'number') return 42;

  // String default
  return text.substring(0, 40) || 'Extracted detail value';
}
