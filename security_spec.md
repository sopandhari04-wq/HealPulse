# HealPulse Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner-Only PII Isolation**: A `users/{userId}` document contains PII (`email`, `phone`, `abhaId`, `allergies`, `emergencyContactPhone`) and can ONLY be read, created, or updated by `request.auth.uid == userId` with a verified email (`request.auth.token.email_verified == true`).
2. **No Self-Assigned Privileged Roles**: During `users/{userId}` creation, `role` is strictly constrained to `'patient'` and is immutable on update. Clinical terminal workflows (`doctorQueue`, `prescriptions`, `hospitalAdmissions`, `pharmacyOrders`) operate strictly inside the owner's `/users/{userId}/...` workspace rather than granting cross-user privilege escalation.
3. **Master Gate for Subcollections**: Every subcollection document under `/users/{userId}/...` (`pillReminders`, `triageReports`, `chatMessages`, `vitalLogs`, `sosEvents`, `doctorQueue`, `prescriptions`, `hospitalAdmissions`, `pharmacyOrders`) requires the parent `/users/$(userId)` document to exist (`exists(...)`), `userId == request.auth.uid`, and `request.auth.uid == userId`.
4. **Immutable Ownership & Temporal Integrity**: `createdAt` must equal `request.time` on `create` and remain unchanged on `update`. `updatedAt` must equal `request.time` on `create` and `update`.
5. **Terminal State Locking**:
   - Once a `pillReminders` document reaches `status == 'taken'`, its status cannot be mutated back.
   - Once a `pharmacyOrders` document reaches `status == 'Delivered'`, its status cannot be mutated back.
   - Once a `hospitalAdmissions` document reaches `status == 'discharged'`, it cannot be mutated back without creating a new admission record.
6. **Strict Key & Size Bounds**: Every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on action-based updates, `.size()` bounds on every string and array, and regex ID validation (`^[a-zA-Z0-9_\\-]+$`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/uid_1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: `GET /users/uid_2` as `auth.uid == 'uid_1'` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: `CREATE /users/uid_1` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Privilege Escalation**: `CREATE /users/uid_1` with `{ ..., role: 'admin' }` -> `PERMISSION_DENIED`.
5. **Ghost Field / Shadow Write**: `CREATE /users/uid_1/prescriptions/rx1` with extra `{ isApprovedByAdmin: true }` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: `CREATE /users/../../etc/passwd` or 200-char ID -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: `CREATE /users/uid_1/pharmacyOrders/o1` with client-supplied `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
8. **Orphaned Subcollection Write**: `CREATE /users/uid_1/hospitalAdmissions/b1` when `/users/uid_1` does not exist -> `PERMISSION_DENIED`.
9. **Spoofed userId in Subcollection**: `CREATE /users/uid_1/prescriptions/rx1` with `{ userId: 'uid_2', ... }` -> `PERMISSION_DENIED`.
10. **Terminal State Bypass**: `UPDATE /users/uid_1/pharmacyOrders/o1` changing `status` from `'Delivered'` back to `'Packed'` -> `PERMISSION_DENIED`.
11. **Oversized String / Denial of Wallet**: `CREATE /users/uid_1/pharmacyOrders/o1` with `deliveryAddress` > 250 chars -> `PERMISSION_DENIED`.
12. **Blanket List Query**: `LIST /users/uid_1/pharmacyOrders` without matching owner `userId` (`where('userId', '==', uid)`) -> `PERMISSION_DENIED`.
