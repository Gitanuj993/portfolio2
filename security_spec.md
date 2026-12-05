# Security Specification & Payload TDD (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unmapped path under `/databases/{database}/documents` is strictly denied (`allow read, write: if false`).
2. **Verified Admin Gate**: Admin privileges require `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped admin email (`gleuser83@gmail.com`) or a document in `/admins/$(request.auth.uid)`.
3. **Draft Isolation**: `/posts/{postId}` documents with `status != 'published'` cannot be read or listed by unauthenticated users or non-admin users. Public `list` queries on `/posts` MUST filter by `status == 'published'`.
4. **PII Protection**: `/leads`, `/subscribers`, and `/contactMessages` contain visitor emails and private project briefs. Unauthenticated clients may ONLY `create` new intake records (`status == 'new'` on leads) and NEVER `get`, `list`, `update`, or `delete`.
5. **Temporal Integrity**: Publicly created records (`/leads`, `/subscribers`, `/contactMessages`) MUST use server timestamps (`createdAt == request.time`) and cannot forge past/future dates or modify `createdAt` after creation.
6. **Payload Bounding & Anti-Shadow-Update**: All string fields enforce `.size()` upper bounds, all arrays enforce `.size()` bounds, and `create`/`update` operations enforce exact key allowlists (`hasAll`/`hasOnly` and `affectedKeys().hasOnly(...)`).

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. **Unverified Admin Email Spoof**: Auth token `{ email: 'gleuser83@gmail.com', email_verified: false }` reading `/leads` -> DENIED.
2. **Non-Admin Authenticated User**: Auth token `{ uid: 'attacker-1', email: 'attacker@example.com', email_verified: true }` writing to `/settings/site` -> DENIED.
3. **Public Lead List Scraping**: Unauthenticated `list` query on `/leads` -> DENIED.
4. **Public Subscriber Scraping**: Unauthenticated `get` or `list` on `/subscribers` -> DENIED.
5. **Draft Article Exfiltration**: Unauthenticated `get` or unfiltered `list` on `/posts` containing `status: 'draft'` -> DENIED.
6. **Lead Status Forgery on Create**: Unauthenticated `create` on `/leads/{id}` with `{ ..., status: 'won' }` -> DENIED (must be `'new'`).
7. **Shadow Field Injection on Lead Create**: Unauthenticated `create` on `/leads/{id}` with extra field `{ ..., isAdmin: true }` -> DENIED (`hasOnly` check).
8. **Client Timestamp Forgery**: Unauthenticated `create` on `/leads/{id}` with `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time` -> DENIED.
9. **ID Poisoning / Denial-of-Wallet**: `create` on `/leads/<150-char-or-slash-string>` -> DENIED (`isValidId` regex + max length 128).
10. **Oversized Payload Attack**: `create` on `/contactMessages/{id}` with 50,000-character `message` -> DENIED (`size() <= 4000`).
11. **Self-Assigned Admin Escalation**: Authenticated user writing `/admins/$(uid)` `{ email: ..., role: 'admin' }` -> DENIED (`allow write: if false`).
12. **Immortal Timestamp Mutation**: Admin `update` on `/leads/{id}` attempting to alter `createdAt` -> DENIED (`incoming().createdAt == existing().createdAt`).
