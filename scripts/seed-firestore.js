import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read credentials from .env
const envPath = path.resolve(__dirname, '../.env');
const envConfig = {};

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const parts = line.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      envConfig[key] = val;
    }
  });
}

const firebaseConfig = {
  apiKey: envConfig.VITE_FIREBASE_API_KEY || '',
  authDomain: envConfig.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: envConfig.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: envConfig.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: envConfig.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: envConfig.VITE_FIREBASE_APP_ID || '',
};

console.log('🚀 Initializing Firebase App for Project:', firebaseConfig.projectId);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const PRESET_TEMPLATES = [
  {
    id: 'invoice-receipt',
    name: 'Invoice & Receipt Extractor',
    category: 'Finance',
    icon: 'Receipt',
    description: 'Extract vendor details, invoice numbers, line items, taxes, and total amounts from receipts or billing documents.',
    sampleText: `ACME SUPERSTORE INC.\n123 Tech Boulevard, Suite 400, San Francisco, CA 94107\nDate: 2026-08-10 | Time: 14:32:05\nInvoice #: INV-2026-88942\nCustomer: Tech Corp LLC\n\nITEMS PURCHASED:\n1. Ultra HD Monitor 27" - $349.99 (Qty: 2) -> $699.98\n2. Ergonomic Mechanical Keyboard - $129.50 (Qty: 1) -> $129.50\n3. Wireless Ergonomic Mouse - $45.00 (Qty: 3) -> $135.00\n4. High Speed HDMI Cable 2m - $15.00 (Qty: 4) -> $60.00\n\nSUBTOTAL: $1,024.48\nTAX (8.5%): $87.08\nSHIPPING: $25.00\nTOTAL AMOUNT DUE: $1,136.56\nPayment Method: Visa ending in *4821\nStatus: PAID IN FULL`,
    sampleImageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    defaultFields: [
      { id: '1', name: 'vendor_name', type: 'string', description: 'Name of the store or vendor issuing invoice', required: true },
      { id: '2', name: 'invoice_number', type: 'string', description: 'Invoice or receipt reference number', required: true },
      { id: '3', name: 'transaction_date', type: 'string', description: 'Date of transaction (YYYY-MM-DD)', required: true },
      { id: '4', name: 'customer_name', type: 'string', description: 'Name of buyer or organization', required: false },
      { id: '5', name: 'subtotal_amount', type: 'number', description: 'Subtotal cost before tax and shipping', required: true },
      { id: '6', name: 'tax_amount', type: 'number', description: 'Total tax charged', required: true },
      { id: '7', name: 'total_amount', type: 'number', description: 'Final total amount paid or due', required: true },
      { id: '8', name: 'payment_status', type: 'enum', description: 'Payment status', required: true, enumValues: ['PAID', 'PENDING', 'OVERDUE', 'PARTIAL'] },
      { id: '9', name: 'line_items', type: 'array', description: 'List of individual line items purchased with title, quantity, unit price, and item total', required: true, itemType: 'object' },
    ]
  },
  {
    id: 'candidate-resume',
    name: 'Candidate Resume Parser',
    category: 'HR & Hiring',
    icon: 'UserCheck',
    description: 'Extract key candidate contact info, years of experience, core technical skills, education history, and current role.',
    sampleText: `Candidate Profile: Sarah Jenkins\nEmail: sarah.jenkins.dev@example.com | Phone: +1 (555) 234-5678\nLocation: Seattle, WA | LinkedIn: linkedin.com/in/sarahjenkins-dev\n\nSUMMARY:\nSenior Full-Stack Engineer with 7+ years of experience leading frontend and AI integration projects. Expert in React, TypeScript, Node.js, and cloud architecture.\n\nTECHNICAL SKILLS:\nLanguages: TypeScript, JavaScript, Python, SQL, HTML5/CSS3\nFrameworks & Libraries: React, Next.js, Tailwind CSS, Redux, Express.js, GraphQL\nCloud & Tools: Firebase, GCP, AWS (Lambda, S3), Docker, Git, Jest\n\nWORK EXPERIENCE:\n1. Lead Frontend Engineer @ CloudScale Tech (2023 - Present)\n   - Architected AI chat interface reducing query resolution time by 35%.\n   - Led team of 6 engineers across 3 major product launches.\n\n2. Senior Software Engineer @ WebSolutions Co. (2020 - 2023)\n   - Built high-throughput TypeScript web APIs serving over 2M monthly active users.\n\nEDUCATION:\nBachelor of Science in Computer Science - University of Washington (2016 - 2020)\nGPA: 3.85 / 4.0`,
    sampleImageUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80',
    defaultFields: [
      { id: '1', name: 'full_name', type: 'string', description: 'Candidate full name', required: true },
      { id: '2', name: 'email', type: 'string', description: 'Email address', required: true },
      { id: '3', name: 'phone_number', type: 'string', description: 'Phone number', required: false },
      { id: '4', name: 'years_of_experience', type: 'number', description: 'Estimated total years of professional experience', required: true },
      { id: '5', name: 'current_title', type: 'string', description: 'Current or most recent job title', required: true },
      { id: '6', name: 'primary_skills', type: 'array', description: 'Top technical skills and tools', required: true, itemType: 'string' },
      { id: '7', name: 'education_degree', type: 'string', description: 'Highest degree achieved and institution', required: true },
      { id: '8', name: 'hire_recommendation', type: 'enum', description: 'Hiring assessment rating', required: true, enumValues: ['STRONG_HIRE', 'HIRE', 'MAYBE', 'REJECT'] }
    ]
  },
  {
    id: 'medical-prescription',
    name: 'Prescription & Medical Notes Reader',
    category: 'Medical',
    icon: 'Stethoscope',
    description: 'Extract patient details, doctor info, prescribed medications, dosage schedules, and warning precautions.',
    sampleText: `ST. JUDE COMMUNITY HOSPITAL & PHARMACY\nPrescription # RX-9041285\nDate: August 11, 2026\n\nPATIENT DETAILS:\nName: Robert Vance\nDOB: 1984-04-12 (Age: 42)\nGender: Male\nAllergies: Penicillin, Latex\n\nPRESCRIBING PHYSICIAN:\nDr. Elena Rostova, MD\nLicense #: MD-449102-CA\n\nPRESCRIBED MEDICATIONS:\n1. Amoxicillin-Clavulanate 875-125 mg Tablet\n   Sig: Take 1 tablet orally twice daily with meals for 10 days.\n   Refills: 0\n\n2. Ibuprofen 600 mg Tablet\n   Sig: Take 1 tablet every 6 hours as needed for severe throat inflammation or pain.\n   Refills: 2\n\nSPECIAL INSTRUCTIONS:\nFinish all antibiotics even if symptoms improve. Drink plenty of water. Avoid direct sunlight while on medication.`,
    sampleImageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    defaultFields: [
      { id: '1', name: 'patient_name', type: 'string', description: 'Patient name', required: true },
      { id: '2', name: 'patient_dob', type: 'string', description: 'Patient date of birth', required: false },
      { id: '3', name: 'doctor_name', type: 'string', description: 'Prescribing doctor name', required: true },
      { id: '4', name: 'prescription_date', type: 'string', description: 'Date prescribed', required: true },
      { id: '5', name: 'medications', type: 'array', description: 'List of prescribed medications with name, strength, dosage instructions, and refill count', required: true, itemType: 'object' },
      { id: '6', name: 'patient_allergies', type: 'array', description: 'Known patient allergies noted', required: false, itemType: 'string' },
      { id: '7', name: 'precaution_notes', type: 'string', description: 'Special patient instructions or warnings', required: false }
    ]
  },
  {
    id: 'customer-feedback',
    name: 'Customer Feedback & Sentiment',
    category: 'Customer Support',
    icon: 'MessageSquare',
    description: 'Categorize feedback, gauge customer sentiment, extract specific complaints or feature requests, and assign priority.',
    sampleText: `Ticket #88419 - User Feedback\nUser: alex_mobile_app@workspace.io\nApp Version: v4.2.1-ios\n\n"I have been using your dashboard app for 6 months and I love the real-time analytics! However, since the last update on Tuesday, the export PDF button keeps freezing for 10 seconds before throwing an error code 504. This is blocking our weekly reporting. Please fix this bug ASAP! Also, it would be amazing if we could schedule automated weekly email exports directly from the settings menu."`,
    defaultFields: [
      { id: '1', name: 'user_identifier', type: 'string', description: 'User email or handle', required: true },
      { id: '2', name: 'overall_sentiment', type: 'enum', description: 'Sentiment classification', required: true, enumValues: ['VERY_POSITIVE', 'POSITIVE', 'NEUTRAL', 'NEGATIVE', 'VERY_NEGATIVE'] },
      { id: '3', name: 'urgency_level', type: 'enum', description: 'Priority level for support team', required: true, enumValues: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
      { id: '4', name: 'bug_reported', type: 'boolean', description: 'Whether a software defect or bug was mentioned', required: true },
      { id: '5', name: 'bug_details', type: 'string', description: 'Description of the reported bug if applicable', required: false },
      { id: '6', name: 'feature_requests', type: 'array', description: 'List of new feature ideas or enhancements requested', required: false, itemType: 'string' },
      { id: '7', name: 'positive_highlights', type: 'string', description: 'Aspects of product praised by user', required: false }
    ]
  },
  {
    id: 'event-booking',
    name: 'Event & Booking Confirmation',
    category: 'Events',
    icon: 'Calendar',
    description: 'Parse concert, flight, hotel, or conference ticket details including dates, venue address, confirmation codes, and seat numbers.',
    sampleText: `CONFIRMATION OF BOOKING - TECH INNOVATORS SUMMIT 2026\nOrder Reference: TIS-99201-SF\nBooking Date: August 05, 2026\n\nEVENT DETAILS:\nName: Global AI & Cloud Innovators Conference 2026\nVenue: Moscone Center West, 800 Howard St, San Francisco, CA 94103\nStart Date: October 14, 2026 at 09:00 AM PST\nEnd Date: October 16, 2026 at 05:00 PM PST\n\nTICKET SUMMARY:\n- Ticket Type: VIP All-Access Pass (Includes Keynotes + Expo + Gala)\n- Quantity: 2 Tickets\n- Attendees: Marcus Vance, Emily Vance\n- Reserved Seating: Section A, Row 4, Seats 12 & 13\n- Total Amount Charged: $1,490.00 USD (Includes $40 service fee)`,
    sampleImageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
    defaultFields: [
      { id: '1', name: 'event_name', type: 'string', description: 'Title of event or conference', required: true },
      { id: '2', name: 'booking_reference', type: 'string', description: 'Order or ticket confirmation code', required: true },
      { id: '3', name: 'venue_name', type: 'string', description: 'Name of location or building', required: true },
      { id: '4', name: 'venue_address', type: 'string', description: 'Street address of event venue', required: false },
      { id: '5', name: 'start_datetime', type: 'string', description: 'Start date and time', required: true },
      { id: '6', name: 'end_datetime', type: 'string', description: 'End date and time', required: false },
      { id: '7', name: 'attendees', type: 'array', description: 'Names of ticket holders', required: true, itemType: 'string' },
      { id: '8', name: 'total_paid', type: 'number', description: 'Total price paid for booking', required: true }
    ]
  }
];

async function seed() {
  try {
    console.log('📦 Writing 5 templates to Cloud Firestore "templates" collection...');
    for (const t of PRESET_TEMPLATES) {
      await setDoc(doc(db, 'templates', t.id), t);
      console.log(`  ✅ Written template: [${t.id}] - ${t.name}`);
    }
    console.log('\n🎉 Successfully seeded all templates to Firebase Cloud Firestore!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to write templates to Cloud Firestore:', err);
    process.exit(1);
  }
}

seed();
