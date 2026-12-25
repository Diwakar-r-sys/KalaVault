# KalaVault Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Only verified admins (`ramsitapowerofgod2222@gmail.com` with `email_verified == true`, or UID present in `/admins/{uid}`) may create, update, delete, or list draft `/skills`, `/categories`, `/skills/{skillId}/files`, or `/settings`.
2. Public visitors (`read`/`list` on `/skills`) may ONLY read documents where `resource.data.status == 'published'`. They can NEVER read or query `draft` skills.
3. Public visitors may only read `/skills/{skillId}/files/{fileId}` when the parent skill exists and has `status == 'published'`, enforcing the Master Gate.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` must equal `request.time` on create and `updatedAt` must equal `request.time` on create/update.
5. Every string field enforces strict `.size()` bounds matching `firebase-blueprint.json`; every ID matches `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.
6. Public engagement counters (`viewsCount`, `downloadsCount`, `starsCount`) can only be incremented by exactly `+1` on a published skill with no other keys modified.
7. `/admins/{userId}` holds PII (`email`) and is readable ONLY by the owner UID or a verified admin. No client may self-assign admin status.

## 2. Dirty Dozen Payloads (Must All Be Rejected)
1. **Unauthenticated skill creation** (`POST /skills/bad1`, no auth) -> DENIED.
2. **Non-admin verified user skill creation** (`user@evil.com`, `email_verified: true`) -> DENIED.
3. **Spoofed unverified admin email** (`ramsitapowerofgod2222@gmail.com`, `email_verified: false`) -> DENIED.
4. **Shadow field injection** on skill create (`{ ..., isSuperAdmin: true }`) -> DENIED.
5. **Poisoned document ID** (`skills/` + 200-char ID with invalid chars) -> DENIED.
6. **Oversized description** (`description` > 1500 chars) -> DENIED.
7. **Public draft read/list** (query `/skills` without `where('status', '==', 'published')`) -> DENIED.
8. **Fake client timestamp** (`createdAt: new Date(2020, 0, 1)`) -> DENIED.
9. **Owner spoofing** (`ownerId: 'other-uid'` on create) -> DENIED.
10. **Immutable field overwrite** (changing `ownerId` or `createdAt` on update) -> DENIED.
11. **Counter tampering** (public visitor updating `downloadsCount` by `+500` or also modifying `title`) -> DENIED.
12. **Self-assigned admin** (non-admin writing `/admins/{theirUid}`) -> DENIED.
