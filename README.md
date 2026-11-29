# Firebase AI Logic Data Extractor

A single-page React app that uses **Firebase AI Logic (Gemini Developer API)** and **Google Cloud Firestore** to extract structured JSON data from unstructured text, images, and PDF documents directly in the browser.

## 🌟 Features

- **Multimodal AI Data Extraction**: Upload unstructured text, images (`PNG`, `JPG`, `WEBP`), or `PDF` documents and extract structured data using Firebase AI Logic (`firebase/ai`) with strict `responseSchema` enforcement.
- **Visual JSON Schema Builder**: Add, edit, and customize target extraction fields (`string`, `number`, `boolean`, `enum`, `array`, `object`) interactively with a live raw schema preview.
- **5 Built-In & Firestore-Synced Templates**:
  - 🧾 **Invoice & Receipt Extractor** (Vendor, Invoice #, Date, Subtotal, Tax, Total, Line Items)
  - 👤 **Candidate Resume Parser** (Name, Email, Experience Years, Skills, Education, Recommendation)
  - 🩺 **Prescription & Medical Notes Reader** (Patient, DOB, Doctor, Medications, Allergies)
  - 💬 **Customer Feedback & Sentiment** (Sentiment Rating, Urgency Level, Bug Reported, Feature Requests)
  - 📅 **Event & Booking Confirmation** (Event Title, Booking Reference, Venue, Dates, Attendees, Amount Paid)
- **Multi-View Inspector & Exporter**: Inspect results in **Form Card View**, **Raw JSON Viewer**, or **Table Grid View**, with one-click copy to clipboard, JSON download, and CSV export.
- **Zero-Crash Demo Fallback**: If Firebase credentials are omitted or set to a dummy key, the app runs seamlessly in interactive smart-mock mode and automatically switches to live Firebase AI Logic & Firestore once your keys are configured.

---

## 🚀 Getting Started

### 1. Install & Run Dev Server

```bash
npm install
npm run dev
```

The app will be running at `http://localhost:5173`.

### 2. Adding your Firebase Credentials

Create or open [`.env`](.env) in the project root (or configure [`src/lib/firebase.ts`](src/lib/firebase.ts)) and fill in your project credentials from the [Firebase Console](https://console.firebase.google.com/):

```env
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT_ID.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN=YOUR_APP_CHECK_DEBUG_TOKEN
```

### 3. Firestore Template Collection Structure

You can seed the 5 preset templates into Cloud Firestore directly from the UI or via the CLI script:

```bash
npm run seed:templates
```

Firestore stores the extraction templates under the `templates` collection:

```
templates (collection)
├── invoice-receipt (document)
│   └── name, category, icon, description, sampleText, defaultFields: [...]
├── candidate-resume (document)
├── medical-prescription (document)
├── customer-feedback (document)
└── event-booking (document)
```
