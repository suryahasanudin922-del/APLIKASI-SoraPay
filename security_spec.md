# Security Specification for SoraPay

## Data Invariants
- An expense must belong to a signed-in user.
- A user can only read, create, update, or delete their own expenses.
- The `userId` field in an expense document must match the `request.auth.uid`.
- `amount` must be a positive number.
- `category` must be one of: Makanan, Minuman, Snack, Lain-lain.
- `createdAt` is immutable after creation.
- `updatedAt` must be set to `request.time` on every update.

## The "Dirty Dozen" Payloads
1. **Identity Spoofing**: Attempt to create an expense for another user (different `userId`).
2. **Unauthorized Read**: Attempt to list/read expenses belonging to another user.
3. **Invalid Category**: Attempt to create an expense with category "Luxury".
4. **Negative Amount**: Attempt to create an expense with a negative `amount`.
5. **Ghost Field**: Attempt to update an expense with an extra field `isDeleted`.
6. **Immutable Creation Date**: Attempt to update the `createdAt` field.
7. **Bypass UID Match**: Attempt to update an expense with a different `userId`.
8. **Malicious ID**: Attempt to create a document with a 2KB string as ID.
9. **Missing Required Field**: Attempt to create an expense without a `name`.
10. **Type Mismatch**: Attempt to set `amount` as a string.
11. **Expired Session**: Attempt to write while signed out.
12. **Status Shortcut**: (Not applicable as there is no status field, but let's try to update `updatedAt` with an old date).

## The Test Runner (firestore.rules)
I will implement the rules in `firestore.rules` and verify them.
