# REST API contract (proposed)
Base /api/v1. NestJS modules Auth/Profile, Categories, Requests, Offers, Chat, Notifications, Moderation, Admin, Media, Deletion. OpenAPI DTO + generated/types shared. Bearer Supabase access JWT, verified issuer/audience/expiry/signature; actor from JWT, never accept arbitrary user_id. Auth via Supabase SDK OAuth/OTP, do not design competing auth tokens. /me provisioning idempotent. 
| Method | Endpoint | Purpose |
|---|---|---|
| GET/PATCH | /me | profile and mode |
| GET/PATCH | /me/preferences | privacy/locale/theme/notifications |
| GET/PUT | /me/seller-categories | category + area selections |
| GET | /categories, /locations | active trees |
| POST/GET | /requests | create/list (mine/matching/general) |
| GET/PATCH | /requests/:id | detail/edit |
| POST | /requests/:id/publish, /pause, /resume, /close | transition |
| POST/GET | /requests/:id/offers | create/list with authorization |
| GET/PATCH | /offers/:id | detail/update |
| POST | /offers/:id/accept, /reject, /withdraw | guarded atomic state |
| GET | /offers?mine=true | seller offers |
| GET | /conversations | participant list |
| GET/POST | /conversations/:id/messages | history/send |
| POST | /conversations/:id/receipts | delivered/read ack |
| PATCH | /conversations/:id/archive | own archive |
| GET/PATCH | /notifications | own notifications/read status |
| POST/DELETE | /devices, /devices/:id | push token |
| POST | /media/uploads | validated presigned upload reservation |
| POST | /media/uploads/:id/complete | validate ownership/content |
| POST | /reports | reason/details/snapshot server side |
| GET/POST/DELETE | /blocks, /blocks/:id | list/block/unblock |
| POST | /reviews | eligible rating |
| POST/GET | /me/deletion | verified account deletion request/status |
| GET/POST | /admin/* | role-guarded dashboard/moderation/categories |
| GET | /health | readiness/liveness without secrets |

Cursor pagination, limit capped; structured errors {code,message,field_errors,request_id}; HTTP 401/403/404/409/422/429; never reveal other user's object existence. Idempotency-Key scope actor + operation, body hash; retried accepts/sends do not duplicate. Body/DTO strict validation. Amount integer qəpik or exact numeric string. Dates ISO UTC. Limits config. 
Realtime: private channel authorized per conversation, notifications user scoped. Persist first, then event; reconnect re-fetch cursor; typing broadcast TTL/throttle, respect preferences; delivered/read ACK from recipient not server assumption. Outbox worker with retries/dead-letter, Expo receipt processing. Don't use in-process timers as durable jobs; select Render worker/cron after budget approval. Push payload minimal, deep link to guarded route.

