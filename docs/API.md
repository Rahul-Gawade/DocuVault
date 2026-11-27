# 📖 DocuVault REST API Specification

DocuVault provides a RESTful API powering authenticated document owners, secure recipients, and administrative audit trails.

**Base URL:** `http://localhost:5000/api` (Local) / `/api` (Production)

---

## 🟢 1. System & Health

### `GET /health`
Returns system health, database connectivity status, uptime, and memory usage.

* **Authentication:** None
* **Response (200 OK):**
```json
{
  "status": "healthy",
  "uptime": 128,
  "database": "connected",
  "timestamp": "2026-11-27T14:23:36.750Z",
  "version": "1.0.0",
  "environment": "production",
  "memoryUsage": "28 MB"
}
```

---

## 🔐 2. Authentication (`/auth`)

### `POST /auth/register`
Creates a new owner account and dispatches an email verification token.

* **Payload:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePassword123"
}
```
* **Response (201 Created):**
```json
{
  "message": "Registration successful! Please check your email to verify your account.",
  "token": "jwt_session_token",
  "user": {
    "id": "6b0990837c0a04b2f5389cbc",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "isEmailVerified": false
  }
}
```

### `POST /auth/login`
Authenticates user credentials and returns a signed JWT session token (7-day validity).

* **Payload:**
```json
{
  "email": "jane@example.com",
  "password": "SecurePassword123"
}
```
* **Response (200 OK):**
```json
{
  "token": "jwt_session_token",
  "user": {
    "id": "6b0990837c0a04b2f5389cbc",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "isEmailVerified": true
  }
}
```

### `GET /auth/me`
Retrieves profile details for the currently signed-in user.

* **Headers:** `Authorization: Bearer <token>`
* **Response (200 OK):**
```json
{
  "user": {
    "id": "6b0990837c0a04b2f5389cbc",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "isEmailVerified": true
  }
}
```

### `POST /auth/verify-email`
Verifies account email address via cryptographic token.

* **Payload:**
```json
{
  "token": "raw_hex_verification_token"
}
```

### `POST /auth/forgot-password` & `POST /auth/reset-password`
Generates a SHA-256 hashed password reset token and completes password recovery.

---

## 📁 3. Document Management (`/documents`)

*All routes in this group require `Authorization: Bearer <token>`.*

### `POST /documents`
Uploads a new document with binary magic-byte inspection and SHA-256 hash generation.

* **Content-Type:** `multipart/form-data`
* **Form Fields:**
  * `file`: Binary file (PDF, PNG, JPG - Max 10MB)
  * `title`: Optional custom document title string
* **Response (201 Created):**
```json
{
  "_id": "6b0990837c0a04b2f5389cbe",
  "ownerRef": "6b0990837c0a04b2f5389cbc",
  "title": "Master Services Agreement.pdf",
  "fileUrl": "/uploads/1795788942405-f2191e0234abeb0e.pdf",
  "fileType": "application/pdf",
  "fileSize": 1420580,
  "fileChecksum": "65d6bb1a3ee4e61a681b4982a7a4c7...",
  "status": "pending",
  "createdAt": "2026-11-27T14:15:42.405Z"
}
```

### `GET /documents`
Lists documents owned by the authenticated user with filtering, pagination, and real-time status metrics.

* **Query Parameters:**
  * `status`: Filter by `pending`, `partially_signed`, `completed`, or `all`
  * `search`: Case-insensitive text search by document title
  * `page`: Page number (default: 1)
  * `limit`: Items per page (default: 12)
* **Response (200 OK):**
```json
{
  "docs": [...],
  "total": 8,
  "page": 1,
  "totalPages": 1,
  "stats": {
    "total": 8,
    "pending": 4,
    "partially_signed": 1,
    "completed": 3
  }
}
```

### `GET /documents/:id`
Retrieves document metadata, invited signers, and full audit events.

### `POST /documents/:id/recipients`
Invites a signer to sign the document. Generates a 256-bit unguessable access token and dispatches email notification.

* **Payload:**
```json
{
  "name": "Bob Signer",
  "email": "bob@example.com"
}
```
* **Response (201 Created):**
```json
{
  "_id": "6b0990837c0a04b2f5389cc2",
  "documentRef": "6b0990837c0a04b2f5389cbe",
  "name": "Bob Signer",
  "email": "bob@example.com",
  "accessToken": "dc5815fa1b8f05e4c62d0891a27e...",
  "status": "invited",
  "expiresAt": "2026-12-11T14:15:42.405Z",
  "emailSent": true
}
```

### `DELETE /documents/:id/recipients/:recipientId`
Revokes an invitation and recomputes document completion status.

### `GET /documents/:id/audit`
Returns chronological tamper-evident audit ledger entries for the document.

---

## ✍️ 4. Public Signer Access (`/access`)

### `GET /access/:token`
Allows a recipient to securely open and review the document without authentication credentials.

* **Parameters:** `token` (64-character hex access token)
* **Side-Effect:** On first view, marks status as `viewed` and records an immutable audit log with client IP and user agent.
* **Response (200 OK):**
```json
{
  "recipient": {
    "id": "6b0990837c0a04b2f5389cc2",
    "name": "Bob Signer",
    "email": "bob@example.com",
    "status": "viewed"
  },
  "document": {
    "id": "6b0990837c0a04b2f5389cbe",
    "title": "Master Services Agreement.pdf",
    "fileUrl": "/uploads/1795788942405-f2191e0234abeb0e.pdf",
    "fileChecksum": "65d6bb1a3ee4e61a...",
    "status": "pending"
  },
  "signers": [...]
}
```

### `POST /access/:token/sign`
Submits electronic signature data URL. Verifies signer identity, computes signature SHA-256 hash, updates status, and appends to audit trail.

* **Authentication:** Required (User session matching recipient email address)
* **Payload:**
```json
{
  "signatureData": "data:image/png;base64,iVBORw0KGgoAAA..."
}
```
* **Response (200 OK):**
```json
{
  "success": true,
  "message": "Document signed successfully",
  "recipient": {
    "name": "Bob Signer",
    "email": "bob@example.com",
    "status": "signed",
    "signedAt": "2026-11-27T14:15:52.000Z",
    "signatureImageUrl": "/uploads/sig-1795788952000-75525b.png"
  },
  "documentStatus": "completed"
}
```
