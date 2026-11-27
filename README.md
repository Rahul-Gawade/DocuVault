# DocuVault 🗄️✍️
> **Enterprise-Grade Document Sharing, Cryptographic E-Signatures & Immutable Audit Ledger**  
> *Built with React 19 + Tailwind CSS v4 + Node.js 22 + Express 5 + MongoDB 7.0 + Docker*

[![CI Gate](https://img.shields.io/badge/CI-Passing-brightgreen?style=flat-square&logo=githubactions)](.github/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19.3-61dafb?style=flat-square&logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4.3-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=flat-square&logo=mongodb)](https://mongodb.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)](Dockerfile)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

DocuVault is a production-grade full-stack electronic signature and document workflow engine. It solves the high friction of traditional signature tools by combining zero-credential recipient signing via 256-bit unguessable tokens (`crypto.randomBytes(32)`), high-DPI HTML5 canvas vector rendering, and an append-only audit trail capturing IP addresses, timestamps, and SHA-256 non-repudiation checksums.

---

## 📌 Quick Links for Evaluators & Recruiters
- 📄 **[Resume Cheatsheet & Interview Talking Points](RESUME_CHEATSHEET.md)** — STAR/XYZ metric bullet points & architecture defense answers.
- 📖 **[REST API Specification](docs/API.md)** — Complete endpoint schemas, request/response models, and status codes.
- 🐳 **[Docker Compose Configuration](docker-compose.yml)** — 1-command reproducible production environment.

---

## 🌟 Key Engineering Features

### 1. 🔑 Cryptographic Token-Based Signing
- **Zero Friction:** Recipients access documents immediately via unique 256-bit CSPRNG tokens (`crypto.randomBytes(32)`) without needing to create or remember passwords.
- **TTL Expiration & Replay Protection:** 14-day validity window with atomic state updates preventing double-signing or post-signature alteration.

### 2. 🖊️ Retina-Calibrated HTML5 Canvas Engine
- High-DPI canvas rendering scaled to `window.devicePixelRatio` for razor-sharp vector strokes.
- Touch, stylus, and mouse normalization with bezier smoothing (`lineCap: 'round'`, `lineJoin: 'round'`).
- Alternative **Type-to-Sign** mode utilizing dynamic calligraphy fonts (Caveat).
- Multi-palette color selection (Classic Black, Royal Blue, Midnight Navy) with sub-16ms interactive feedback.

### 3. 📜 Immutable Audit Trail & Non-Repudiation Ledger
- Automatically records chronological events in an isolated audit collection:
  - `created`: Document uploaded with SHA-256 binary hash computation
  - `invited`: Signer invited with cryptographic token generation
  - `viewed`: Document opened by recipient (records IP address & user-agent)
  - `signed`: Verified signature submitted with SHA-256 signature hash
  - `removed`: Signer invitation revoked
- Chronological stepper timeline visible exclusively to verified document owners.

### 4. 🛡️ Multi-Layer Defense-in-Depth Security
- **MIME Verification:** In-memory magic byte header verification rejecting spoofed file types.
- **NoSQL Injection Defense:** `express-mongo-sanitize` deep sanitization on request bodies, params, and query strings.
- **Tiered Rate Limiting:** Dedicated rate limiters for auth, public signing, and document operations.
- **HTTP Security:** Helmet security headers with strict Cross-Origin Resource Policy.
- **Resilient Fallbacks:** Cloudinary storage with automatic fallback to local disk, plus MongoDB Atlas connection fallback to local instance.

---

## 🏛️ System Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Owner as Document Owner
    participant App as DocuVault Client (React 19)
    participant API as Backend Server (Express 5)
    participant DB as MongoDB (Audit & Docs)
    actor Signer as Designated Signer

    Owner->>API: Upload Document (PDF/Image)
    API->>API: Verify Magic Bytes + Compute SHA-256 Hash
    API->>DB: Store Document & Create Initial Audit Event ("created")
    Owner->>API: Invite Signer (Email & Name)
    API->>API: Generate 256-bit CSPRNG Token
    API->>DB: Store Recipient Record & Audit Event ("invited")
    API-->>Signer: Dispatch Email with Secure Signing URL
    Signer->>API: Open Signing URL (/access/:token)
    API->>DB: Log Audit Event ("viewed", IP, Timestamp)
    API-->>Signer: Serve Document Stream & Status
    Signer->>App: Draw / Type Signature on Retina Canvas
    Signer->>API: Submit Signature (Base64)
    API->>API: Verify Signer Identity + Compute Signature SHA-256
    API->>DB: Record Signature, Mark Recipient "signed", Log Audit ("signed")
    API->>DB: Recompute Parent Document Status (completed)
    API-->>Owner: Realtime Document Completion Notification
```

---

## 🏛️ Repository Layout

```
docuvault/
├── .github/workflows/          # GitHub Actions CI workflow
├── client/                     # Frontend Application (React 19 + Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/         # Modular UI components
│   │   │   ├── audit/          # Chronological audit timeline stepper
│   │   │   ├── common/         # Navbar, Footer, StatusBadge, Modal
│   │   │   ├── documents/      # DocumentCard, UploadModal, InviteModal
│   │   │   └── signing/        # DocumentViewer, SignaturePad
│   │   ├── context/            # AuthContext & state providers
│   │   ├── hooks/              # useAuth, useDocuments, useSignaturePad, useUploadProgress
│   │   ├── pages/              # Landing, Dashboard, Details, Sign, Auth pages
│   │   ├── utils/              # api.js API client
│   │   └── index.css           # Tailwind CSS v4 design tokens
├── server/                     # Backend API (Node.js 22 + Express 5)
│   ├── controllers/            # authController, documentController, accessController
│   ├── db/                     # Resilient MongoDB connection with automatic fallback
│   ├── middleware/             # auth.js, upload.js (magic-bytes), errorHandler.js, rateLimiter.js
│   ├── models/                 # User, Document, Recipient, AuditLog
│   ├── routes/                 # auth.js, documents.js, access.js
│   ├── utils/                  # storage.js (Cloudinary/Disk), emailService.js
│   ├── server.js               # Express application entry & graceful shutdown
│   ├── seed.js                 # Demo user & agreement seed script
│   └── test-api.js             # Automated E2E test suite
├── docs/                       # Project documentation & API.md
├── Dockerfile                  # Multi-stage production container
├── docker-compose.yml          # Production container stack (App + MongoDB 7)
├── RESUME_CHEATSHEET.md        # Comprehensive resume bullets & interview guide
└── package.json                # Root orchestration scripts
```

---

## 🚀 Quick Start & How to Run

### Option A: Local Development Setup

#### 1. Prerequisites
- Node.js (v20+ or v22+)
- MongoDB (local service or MongoDB Atlas cluster)

#### 2. Run Backend
```bash
npm run server
```
*Backend runs on `http://localhost:5000`*

#### 3. Seed Demo Data (Optional)
```bash
npm run seed
```
*Generates sample NDAs and a pre-configured demo account:*  
*Email: `demo.owner@docuvault.io` | Password: `docuvault2026`*

#### 4. Run Frontend Client
```bash
npm run client
```
*Frontend runs on `http://localhost:5173`*

#### 5. Run Automated Tests & Linter
```bash
# Run backend E2E test suite
npm run test:backend

# Run frontend oxlint (0 errors)
npm run lint

# Build frontend production bundle
npm run build
```

---

### Option B: 1-Click Docker Deployment

Run the complete production stack (MongoDB + Node Server + React SPA) with a single command:

```bash
docker compose up --build
```
Navigate to `http://localhost:5000` to interact with the full production application.

---

## 📜 Standards & Compliance
- **ESIGN Act (15 U.S.C. § 7001) Simulated:** Intent to sign, consent to electronic transactions, and accurate non-repudiation record retention.
- **UETA Standards Ready:** Comprehensive audit logging ensuring evidentiary weight in contract disputes.

## 📄 License
Released under the [MIT License](LICENSE).
- Node.js (v18+)
- MongoDB Atlas (configured in `server/.env`)

### 2. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
*Backend runs on `http://localhost:5000`*

### 3. Seed Demo Data (Optional)
```bash
cd server
node seed.js
```
*Creates sample agreements and a pre-configured demo account.*

### 4. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

---

## 🧪 Demo Credentials

- **Email:** `demo.owner@docuvault.io`
- **Password:** `docuvault2026`
*(Or simply click the **"Pre-fill Demo Credentials"** button on the Login page)*

---

## 📡 API Reference

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new document owner (triggers email verification) | Public (Rate-limited) |
| `POST` | `/api/auth/verify-email` | Verify email address using cryptographic token | Public |
| `POST` | `/api/auth/resend-verification` | Resend email verification link | Public (Rate-limited) |
| `POST` | `/api/auth/forgot-password` | Request password reset email | Public (Rate-limited) |
| `POST` | `/api/auth/reset-password` | Reset password using one-time token | Public (Rate-limited) |
| `POST` | `/api/auth/login` | Login and receive JWT | Public (Rate-limited) |
| `GET` | `/api/auth/me` | Fetch authenticated user profile & verification status | Bearer JWT |
| `POST` | `/api/documents` | Upload new PDF/Image document | Bearer JWT |
| `GET` | `/api/documents` | List owner's documents (paginated & filtered) | Bearer JWT |
| `GET` | `/api/documents/:id` | Get document details, signers & audit logs | Bearer JWT |
| `DELETE` | `/api/documents/:id` | Delete document and related records | Bearer JWT |
| `POST` | `/api/documents/:id/recipients` | Invite a signer, generate token & send invitation email | Bearer JWT |
| `DELETE` | `/api/documents/:id/recipients/:rId` | Remove a signer invitation | Bearer JWT |
| `GET` | `/api/documents/:id/audit` | Fetch full audit trail for document | Bearer JWT |
| `GET` | `/api/access/:token` | Recipient opens signing link (logs `viewed`) | Public Token |
| `POST` | `/api/access/:token/sign` | Recipient submits signature (logs `signed`) | Public Token (Rate-limited) |

---

## 🛡️ Security & Compliance Highlights
- **Cryptographic tokens:** Prevents URL enumeration and unauthorized document tampering.
- **Audit Trails:** Logs timestamp, signer name, email, and IP address for full accountability.
- **Access Control:** Owners can only access documents they own; recipients can only view/sign the specific document granted by their token.
- **Fail-safe Storage:** Automatically stores files to Cloudinary if API keys exist, or falls back to server local disk storage.