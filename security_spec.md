# StratIQ Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **Profile Privacy**: A user profile in `/profiles/{userId}` contains PII (`email`). Only the owner (`request.auth.uid == userId`) can read, create, or update their own profile. Listing `/profiles` is strictly forbidden.
2. **Competitor Ownership**: Every `/competitors/{competitorId}` document must have `userId == request.auth.uid`. Users can never read, list, update, or delete another user's competitors.
3. **Immutable Ownership & Timestamps**: `userId`, `id`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
4. **Comparison Scope**: Every `/comparisons/{comparisonId}` document belongs strictly to `userId == request.auth.uid` and stores a bounded list (`<= 20`) of competitor IDs.
5. **Report Integrity**: Every `/reports/{reportId}` snapshot is immutable after creation (`allow update: if false`), belongs strictly to `userId == request.auth.uid`, and bounds snapshot arrays (`competitorsSnapshot <= 50`, `recommendations <= 20`).
6. **Verified Identity on Writes**: All client write operations mandate `request.auth.token.email_verified == true`.
7. **Shared Industries Read-Only**: `/industries/{industryId}` is read-only for signed-in users (`allow write: if false`).

## 2. The "Dirty Dozen" Attack Payloads

1. **Identity Spoofing on Competitor Create**: `{ userId: "victim-uid", industryId: "pm", companyName: "Acme", ... }` -> DENIED (`userId != request.auth.uid`).
2. **Shadow Field Injection on Profile Create**: `{ id: "uid", fullName: "Alice", email: "a@b.com", isAdmin: true, ... }` -> DENIED (`hasOnly` rejects `isAdmin`).
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creating a competitor -> DENIED.
4. **Client Timestamp Forgery**: `{ createdAt: "2020-01-01T00:00:00Z", ... }` -> DENIED (`createdAt != request.time`).
5. **Document ID Poisoning**: Creating `/competitors/` with 200-char ID or invalid chars (`../hack`) -> DENIED (`isValidId` rejects).
6. **Cross-Tenant List Query**: `getDocs(collection(db, "competitors"))` without `where("userId", "==", uid)` -> DENIED (`allow list` checks `resource.data.userId == request.auth.uid`).
7. **PII Blanket Read**: Non-owner calling `getDoc(doc(db, "profiles", "victim-uid"))` -> DENIED.
8. **Value Poisoning on Competitor Update**: Setting `startingPrice: -500` or `companyName: "A".repeat(500)` -> DENIED (`isValidCompetitor` blocks).
9. **Immutable Field Hijack on Update**: Updating `competitor.userId` or `competitor.createdAt` -> DENIED (`affectedKeys().hasOnly(...)` + equality check).
10. **Array Overflow on Comparison**: Setting `selectedCompetitors` to 25 items -> DENIED (`.size() <= 20`).
11. **Report Tampering**: Updating an existing report document -> DENIED (`allow update: if false`).
12. **Shared Industry Tampering**: Writing to `/industries/pm` -> DENIED (`allow write: if false`).
