# LOOPER Security Specification

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched denies all reads and writes.
2. **Verified Identity**: All authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Admin Authorization**: Admin rights are checked via `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` OR the bootstrapped verified runtime admin email (`request.auth.token.email == 'suryapan.sp1729@gmail.com' && request.auth.token.email_verified == true`).
4. **Private Student Progress**: `/userProgress/{userId}` is strictly readable and writable only by `userId == request.auth.uid` or an admin.
5. **PII Isolation**: `/tickets/{ticketId}` and `/newsletter/{subscriberId}` contain email addresses. Reads on `/tickets` are restricted strictly to `resource.data.ownerId == request.auth.uid` or admins. Reads on `/newsletter` are restricted strictly to admins.
6. **Public Curriculum Read**: `/announcements`, `/notices` (when `published == true` or admin), `/courses`, `/hardware`, and `/library` are readable by all visitors; mutations are strictly admin-only.
7. **Server Timestamps & Bounded Payloads**: Every `createdAt` / `updatedAt` enforces `== request.time`. Every string and array enforces explicit `.size()` ceilings.

## 2. The Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on Progress**: User A writes `/userProgress/userB` with `ownerId: "userB"`. -> `PERMISSION_DENIED`.
2. **Owner Field Tampering on Ticket Update**: User A updates ticket changing `ownerId` to `userB`. -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Request with `email: "suryapan.sp1729@gmail.com"` and `email_verified: false` writes `/notices/n1`. -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Notice**: Admin creates notice with extra key `isSystemVerified: true`. -> `PERMISSION_DENIED` (`hasOnly`).
5. **Poisoned Document ID**: Request writes `/notices/${"a".repeat(200)}`. -> `PERMISSION_DENIED` (`isValidId`).
6. **Oversized Message Denial-of-Wallet**: Ticket submitted with `message` length 10,000 chars. -> `PERMISSION_DENIED`.
7. **Client Timestamp Forgery**: Ticket created with backdated `createdAt` timestamp. -> `PERMISSION_DENIED` (`== request.time`).
8. **Self-Assigned Admin Escalation**: Student writes `/admins/{uid}` directly. -> `PERMISSION_DENIED`.
9. **Ticket Status Self-Resolution**: Student tries to update `status: "Resolved"` or `adminReply`. -> `PERMISSION_DENIED`.
10. **PII Scraping on Newsletter**: Signed-in non-admin runs `getDocs(collection(db, "newsletter"))`. -> `PERMISSION_DENIED`.
11. **Unpublished Notice Leak**: Visitor lists `/notices` without `where("published", "==", true)`. -> `PERMISSION_DENIED`.
12. **Terminal Ticket Lock**: Student attempts to modify a ticket after `status == "Resolved"`. -> `PERMISSION_DENIED`.
