# Firestore Security Specification - NCU Second-hand Trading Platform

This document outlines the security rules, access controls, data invariants, and mock payloads to verify security for our Firebase-backed system.

## 1. Data Invariants
- **Authentication**: Users must be signed in with Google and have a verified email token (except in simulation fallback modes).
- **Identity Integrity**: Users can only create or update their *own* user profile, with the critical exceptions that **roles** (admin, teacher, parent, student) are immutable for normal users and can only be set or modified by verified administrators.
- **Administrator Role**: The Gmail account `momochiesakura@gmail.com` is established as the default administrator (`admin`).
- **Product Safety**: Products must have valid condition types and prices. To avoid spoofing, the `sellerId` must match the authenticated user's `request.auth.uid`.
- **Chat Privacy**: Active chat threads and messages inside a thread can only be accessed or modified by the specific participant buyer (`buyerId`) or seller (`sellerId`).

## 2. The "Dirty Dozen" Spoofing & Injection Payloads
The following payloads attempt to bypass authorization or compromise integrity and must return `PERMISSION_DENIED`:

1. **Privilege Escalation**: A buyer attempts to register themselves with `role: "admin"`.
2. **Role Tampering**: A student attempts to change their role to `teacher` or `parent` by editing their profile.
3. **Admin Identity Impersonation**: A regular user attempts to edit or create an admin record in the databases under the admin paths.
4. **Product Hijack**: A user tries to create a product document where `sellerId` is another user's UID.
5. **Product Price Value Poisoning**: A user tries to post a product with a negative price (e.g., `-500` NTD).
6. **Relational Spoofing**: A user tries to modify the `sellerId` of an existing product they don't own.
7. **Thread Peeping (Intrusion)**: A third-party user attempts to read or write to a `chatThread` of which they are neither the `buyerId` nor `sellerId`.
8. **Message Impersonation**: A user writes a message to an active thread putting someone else's UID as the `senderId`.
9. **Creation Timestamp Spoofing**: A seller attempts to set a manual future or past date as `createdAt` instead of `request.time`.
10. **Shadow Key Injection**: An attacker submits a profile update containing unauthorized fields (e.g., `isVerified: true`).
11. **ID Poisoning**: An attacker tries to write to a path with a document ID containing special exploit characters (e.g., `..%NF_exploits`).
12. **Blanket Query Scraping**: A client tries to read the entire list of user profiles without filtering by their own UID.

## 3. High-Hardness Security Rules Strategy

Our security rules `firestore.rules` will strictly enforce:
- A `match /{document=**} { allow read, write: if false; }` global catch-all.
- Standard globally defined helpers like `isValidId(id)`, `isSignedIn()`, `isVerified()`, `isAdmin()`.
- Explicit schema validation blocks in write allow conditions.
