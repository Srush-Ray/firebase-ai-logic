# Firebase AI Logic Data Extraction Web App — Technical Documentation

This document provides a comprehensive technical guide to the codebase, detailing how the React application integrates with **Firebase AI Logic (Gemini model)** to perform client-side multimodal data extraction.

---

## 📋 Table of Contents
- [1. Executive Summary \& Tech Stack](#1-executive-summary--tech-stack)
- [2. Project Directory Structure](#2-project-directory-structure)
- [3. Core AI Integration (`src/lib/firebase.ts`)](#3-core-ai-integration-srclibfirebasets)
- [4. Data Contracts \& Types (`src/types/extraction.ts`)](#4-data-contracts--types-srctypesextractionts)
- [5. Preset Templates (`src/constants/templates.ts`)](#5-preset-templates-srcconstantstemplatests)
- [6. Application Architecture \& UI Components](#6-application-architecture--ui-components)
  - [Main Shell (`src/App.tsx`)](#main-shell-srcapptsx)
  - [Header (`src/components/Header.tsx`)](#header-srccomponentsheadertsx)
  - [Template Selector (`src/components/TemplateSelector.tsx`)](#template-selector-srccomponentstemplateselectortsx)
  - [Multimodal Input (`src/components/InputPanel.tsx`)](#multimodal-input-srccomponentsinputpaneltsx)
  - [Visual Schema Builder (`src/components/SchemaBuilder.tsx`)](#visual-schema-builder-srccomponentsschemabuildertsx)
  - [Output Viewer \& Exporter (`src/components/ExtractionResult.tsx`)](#output-viewer--exporter-srccomponentsextractionresulttsx)
  - [History Drawer (`src/components/HistoryPanel.tsx`)](#history-drawer-srccomponentshistorypaneltsx)
- [7. How to Run \& Build](#7-how-to-run--build)

---

## 1. Executive Summary & Tech Stack

The application is a **client-side Single Page Application (SPA)** that enables users to upload unstructured text or multimodal media (images/PDFs) and extract structured JSON data according to custom or pre-built schemas directly in the browser.

### Key Technologies:
* **Framework:** React 19 + TypeScript
* **Build Tool:** Vite v8
* **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
* **Icons:** Lucide React
* **AI Logic Engine:** Firebase Web SDK (`firebase/ai`) — Gemini 2.5 Flash / Gemini 2.5 Pro models

---

## 2. Project Directory Structure

```text
ai_logic/
├── .env                         # Firebase client environment credentials & App Check debug token
├── index.html                   # HTML entry point with meta tags & root container
├── package.json                 # Project dependencies (firebase, lucide-react, tailwindcss)
├── vite.config.ts               # Vite configuration with @tailwindcss/vite plugin
├── CODEBASE_DOCUMENTATION.md    # Codebase technical documentation
└── src/
    ├── App.tsx                  # Main application container & state orchestrator
    ├── index.css                # Global CSS styles & Tailwind directives
    ├── main.tsx                 # React DOM mount point
    ├── components/
    │   ├── Header.tsx           # Navigation bar with active model indicator & history button
    │   ├── ApiKeyModal.tsx      # Modal for live API credentials & model version selection
    │   ├── TemplateSelector.tsx # Grid of 5 pre-configured extraction templates
    │   ├── InputPanel.tsx       # Unstructured text area & drag-and-drop file uploader
    │   ├── SchemaBuilder.tsx    # Visual JSON Schema customizer & raw schema viewer
    │   ├── ExtractionResult.tsx # Multi-view data inspector (Cards, JSON, Table) & exports
    │   └── HistoryPanel.tsx     # Searchable slide-over drawer for saved sessions
    ├── constants/
    │   └── templates.ts         # Invoice, Resume, Medical, Feedback, & Booking presets
    ├── lib/
    │   └── firebase.ts          # Firebase AI Logic SDK wrapper & schema builder
    └── types/
        └── extraction.ts        # TypeScript interfaces for fields, results, & templates
```

---

## 3. Core AI Integration (`src/lib/firebase.ts`)

The `src/lib/firebase.ts` file acts as the primary adapter between the user interface and the **Firebase AI Logic SDK** (`firebase/ai`).

### Key Functions & Logic:

1. **Environment Configuration & App Check Debug Token**
   Reads client credentials from `.env` and sets `self.FIREBASE_APPCHECK_DEBUG_TOKEN`. Automatically logs a styled banner containing the active debug token in the browser's developer console on startup:
   ```typescript
   export const envFirebaseConfig = {
     apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
     authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
     projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
     storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
     messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
     appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
     appCheckDebugToken: import.meta.env.VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN || '',
   };
   ```

2. **`fileToGenerativePart(file: File)`**
   Converts user-uploaded images or PDFs into Base64-encoded `inlineData` objects required for multimodal Gemini model prompts.

3. **`buildFirebaseSchema(fields: FieldDefinition[])`**
   Maps UI field definitions to official Firebase AI Logic `Schema` types:
   - `Schema.string()`
   - `Schema.number()`
   - `Schema.boolean()`
   - `Schema.enumString({ enum: [...] })`
   - `Schema.array()`
   - `Schema.object()`

4. **`performAiDataExtraction(...)`**
   Executes the generative model call using `firebase/ai`:
   ```typescript
   const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
   const generativeModel = getGenerativeModel(ai, {
     model: modelName,
     generationConfig: {
       responseMimeType: 'application/json',
       responseSchema: schemaObj,
       temperature: 0.1,
     } as any,
   });
   ```

5. **`fetchFirestoreTemplates()` & `seedFirestoreTemplates()`**
   Supports dynamic template storage in Cloud Firestore (`templates` collection):
   - **`fetchFirestoreTemplates()`**: Attempts to read dynamic templates directly from your Cloud Firestore database instance.
   - **`seedFirestoreTemplates()`**: Uploads the 5 local presets directly to your Cloud Firestore database in one click.

---

## 4. Data Contracts & Types (`src/types/extraction.ts`)

Defines strict type safety across the entire application:

* `FieldType`: `'string' | 'number' | 'boolean' | 'array' | 'object' | 'enum'`
* `FieldDefinition`: Describes target schema properties (name, type, description, required flag, enum values, array item types).
* `ExtractionTemplate`: Presets with icons, descriptions, default sample text, and default schemas.
* `ExtractedResult`: Completed extraction sessions (JSON data, latency in ms, model name, confidence, raw text).

---

## 5. Firestore & Preset Templates (`src/constants/templates.ts`)

Provides 5 production-grade presets that can be used locally or synchronized directly to Cloud Firestore:

1. 🧾 **Invoice & Receipt Extractor** (Vendor, Invoice #, Date, Subtotal, Tax, Total, Payment Method, Line Items)
2. 👤 **Candidate Resume Parser** (Full Name, Email, Phone, Experience Years, Skills, Education, Recommendation)
3. 🩺 **Prescription & Medical Notes Reader** (Patient Name, DOB, Doctor, Date, Medications List, Allergies)
4. 💬 **Customer Feedback & Sentiment** (Sentiment Rating, Urgency Level, Bug Reported, Feature Requests)
5. 📅 **Event & Booking Confirmation** (Event Title, Booking Reference, Venue, Dates, Attendees, Amount Paid)

---

## 6. Application Architecture & UI Components

### Main Shell (`src/App.tsx`)
Coordinates global state:
* Active preset template & custom schema fields.
* Unstructured text input & selected multimodal file.
* Invoking `performAiDataExtraction()`.
* Persisting history in `localStorage` under key `firebase_ai_extraction_history`.

### Component Directory:
* **`Header.tsx`**: Displays the application branding, model version indicator (`gemini-2.5-flash-lite`), and history drawer toggle.
* **`TemplateSelector.tsx`**: Renders selectable preset cards with visual category icons.
* **`InputPanel.tsx`**: Textarea editor with word count and drag-and-drop dropzone for image/document uploads.
* **`SchemaBuilder.tsx`**: Interactive editor to add, edit, or delete target JSON fields, adjust types, and preview raw JSON schema.
* **`ExtractionResult.tsx`**: Displays extracted results in 3 views:
  1. **Form Card View** (Human-readable cards)
  2. **Raw JSON Viewer** (Formatted with line numbers)
  3. **Table Grid View** (Key-value property grid)
  Includes **Copy to Clipboard**, **JSON File Download**, and **CSV Export** tools.
* **`HistoryPanel.tsx`**: Searchable slide-over drawer allowing users to reload previous extractions.

---

## 7. How to Run & Build

### Development Mode
To start the local Vite development server:
```bash
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

### Type Check & Production Build
To run TypeScript validation and build the optimized production bundle:
```bash
npx tsc --noEmit
npm run build
```
Production assets are generated in the `dist/` directory.
