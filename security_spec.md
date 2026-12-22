# Security Specification — Simply Biz UAE (`simplybizuae.com`)

## 1. Data Invariants
1. **PII Isolation**: `/orders/{orderId}`, `/contactInquiries/{inquiryId}`, and `/leadEvents/{eventId}` contain customer PII or attribution logs and MUST NEVER be readable or listable by unauthenticated users or non-admin accounts.
2. **Non-PII Public Tracking**: `/orderStatus/{trackingCode}` allows public single-document `get` by exact `trackingCode` ID ONLY (`allow list: if isAdmin()`), and never stores email, phone, name, or notes.
3. **Email-Verified Admin RBAC**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` AND either membership in `/admins/{request.auth.uid}` or a bootstrapped super-admin email match (`falcondev60@gmail.com`, `info@simply-biz.com`, `anasicm@gmail.com`, `shafiq.rehman31@gmail.com`).
4. **Safe Public Decrement on Inventory**: Public quote submissions may only decrement `available` by exactly `1` (never increase or modify thresholds/names/enabled flags) and `available >= 0`.
5. **Published-Only Blog Reads**: Non-admin reads on `/blogPosts/{postId}` are strictly restricted to documents where `resource.data.status == 'published'`.
6. **Admin-Only Exports & Alerts Reading**: `/reportExports/{exportId}` is strictly admin-only for read, create, and delete. `/alerts/{alertId}` permits public create with strict bounds when a low-stock threshold is crossed, and admin-only read/update/delete.

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/orders` (PII scraping).
2. Unauthenticated `get` on `/orders/ord_123` (PII leak).
3. Unauthenticated `list` on `/orderStatus` (tracking code enumeration).
4. Unauthenticated `create` on `/orders/ord_x` with extra shadow field `{ isAdmin: true }`.
5. Unauthenticated `create` on `/orders/ord_x` with oversized `fullName` (500 chars > 120).
6. Unauthenticated `create` on `/orderStatus/SBZ-123456` containing PII field `email`.
7. Unauthenticated `update` on `/inventory/pkg_0visa` setting `available: 999` (inflation attack).
8. Unauthenticated `update` on `/inventory/pkg_0visa` modifying `lowThreshold: 0`.
9. Unauthenticated `get` on `/blogPosts/draft_1` where `status == 'draft'`.
10. Unauthenticated `create` on `/cmsLanding/main` trying to hijack homepage pricing.
11. Authenticated user with matching admin email but `email_verified: false` reading `/contactInquiries`.
12. Authenticated non-admin trying to `create` `/admins/{theirUid}` (privilege escalation).
