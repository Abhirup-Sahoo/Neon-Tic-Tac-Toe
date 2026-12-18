# Security Spec

## Data Invariants
- `users`: Users can only read and update their own profile.
- `rooms`: Rooms can be created by any authenticated user. The creator becomes the `hostId`.
- `rooms` updates: A user can join a `waiting` room (sets `guestId` and `status` to `playing`). If the room is `playing`, only `hostId` or `guestId` can update the `gameState` or change status to `finished`.
- `matchmaking`: A user can only create/update their own entry (where `userId` == `request.auth.uid`). 
- `matchmaking` matching: When a user finds a match, they update their own entry AND the opponent's entry. They must update the opponent's entry `status` to `matched`. They can only update the opponent's entry if the opponent's status is `searching`.

## The Dirty Dozen Payloads
1. User writes to someone else's profile
2. User updates their own stats to spoof high wins
3. User creates a room with `hostId` not matching their `uid`
4. User updates a room they are not a part of (not host or guest)
5. User joins a room that is already `playing` (room hijacking)
6. User manipulates the game board size to crash the game
7. User manipulates the `board` array size in `gameState`
8. User creates a matchmaking entry for someone else
9. User updates an opponent's matchmaking entry to something other than `matched` (e.g. spoofing opponent)
10. User writes a 2MB string into `displayName`
11. User sends an invalid timestamp
12. User modifies read-only fields like `createdAt` during an update

