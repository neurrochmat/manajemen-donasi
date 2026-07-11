# Round-Robin WhatsApp Notification Rotation with Session Stickiness

This plan implements a round-robin rotation mechanism for sending WhatsApp notifications using multiple active sessions from OpenWA, with session stickiness per donation request.

## User Review Required

> [!NOTE]
> This design now ensures **conversation continuity** (stickiness) for each donation request:
> 1. The first notification sent for a donation request (e.g., confirmation) is assigned a session via round-robin.
> 2. Subsequent notifications for the same donation request (e.g., pickup scheduled, failed, or completed) will reuse that same session, keeping the conversation on the same WhatsApp account.
> 3. If the assigned session goes offline (status is no longer `'ready'`), the system automatically falls back to round-robin to assign a new active session and updates the cache.

> [!IMPORTANT]
> - Cache backend: **Redis** will be used to store:
>   - The global round-robin index (`openwa_last_session_index`).
>   - The sticky session mapping for each donation request (`donation_wa_session_{donation_request_id}`).

## Open Questions

None. The Redis cache backend was confirmed by the user.

## Proposed Changes

### OpenWA Service

#### [MODIFY] [OpenWAService.php](file:///home/neurrochmat/Projects/Manajemen-donasi/app/Services/OpenWAService.php)

- Modify `sendMessage` to accept an optional `$sessionId` parameter: `sendMessage(string $phone, string $message, ?string $sessionId = null)`.
- If `$sessionId` is passed and still active/ready, use it.
- If not passed or not active/ready, perform Cache-based round-robin selection.
- Return the used `session_id` in the result array so the calling job can cache it.

### Notification Job

#### [MODIFY] [SendWhatsAppNotificationJob.php](file:///home/neurrochmat/Projects/Manajemen-donasi/app/Jobs/SendWhatsAppNotificationJob.php)

- In `handle()`, check if `$donationRequestId` is present.
- If present, query the Redis Cache for an existing session ID (`donation_wa_session_{$donationRequestId}`).
- Pass the session ID to `$service->sendMessage()`.
- If the call is successful, cache/update the returned `session_id` for that donation request.

---

### Automated Tests

#### [NEW] [OpenWAServiceTest.php](file:///home/neurrochmat/Projects/Manajemen-donasi/tests/Unit/OpenWAServiceTest.php)

- Test session stickiness: Verify that when a specific session ID is requested and active, the service uses it.
- Test round-robin fallback: Verify that if the requested session is inactive, it falls back to round-robin and picks another active session.
- Test global round-robin distribution: Verify that consecutive sends without a sticky session alternate between active sessions.

## Verification Plan

### Automated Tests
Run PHPUnit tests for the new unit test and the existing notification tests:
```bash
php artisan test tests/Unit/OpenWAServiceTest.php
php artisan test tests/Feature/WhatsAppNotificationTest.php
```

### Manual Verification
1. Add multiple WhatsApp sessions in the OpenWA dashboard (e.g., `admin1`, `admin2`, `admin3`).
2. Submit **Donasi A**. Verify it sends confirmation via `admin1`.
3. Submit **Donasi B**. Verify it sends confirmation via `admin2`.
4. Update **Donasi A** status to scheduled. Verify the scheduling notification is sent via `admin1` (sticky session).
5. Update **Donasi B** status to scheduled. Verify the scheduling notification is sent via `admin2` (sticky session).
