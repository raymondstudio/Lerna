# AI response cache and question knowledge

The response cache stores only standalone, context-independent educational
concept explanations. It does not store or serve answers when a request has
conversation history, uploaded-material scope, or profile context. Chat
messages continue to be persisted by the chat route as before.

## Cache controls

- `RESPONSE_CACHE_ENABLED=false` disables cache reads and writes. The default
  is enabled.
- `RESPONSE_CACHE_SIMILARITY_THRESHOLD` is the minimum semantic score for a
  cache hit. The default is `0.92`; configured values must be between `0.92`
  and `1.0`.
- `RESPONSE_CACHE_CANDIDATE_THRESHOLD` is the minimum score considered by
  semantic lookup. The default is `0.80`; candidates below the serving
  threshold fall through to AI generation.
- `RESPONSE_CACHE_TTL_DAYS` controls answer expiry. It defaults to 7 days;
  `0` disables time-based expiry.

Newly stored answers have status `pending_verification` and are not served
until an administrator verifies them. Administrators manage status and answer
versions through `PATCH /api/admin/response-cache`; verification, expiry,
answer changes, and deletion require administrator authorization and MFA.
`GET /api/admin/response-cache` returns bounded question, subject, topic, cache,
provider-usage, and savings analytics. The feedback endpoint is
`POST /api/response-cache/feedback`; it uses the authenticated account and
stores one replaceable vote per account and cached answer, separately from
global question and answer content.

The database stores eligible question variants and embeddings without learner
IDs. Questions that appear personal, contain contact details, require a
calculation, ask for a procedure/comparison, include answer-style or level
instructions, or are time-sensitive are excluded. Semantic hits also require
matching intent, subject, and topic metadata; uncertain matches fall through to
AI. Uploaded-material answers remain outside this global cache.
Legacy cache rows are retained but quarantined as disabled and moved to a
legacy request namespace; they cannot be served by the new chat cache.

## Usage and savings

Cache embedding provider operations use the `response_cache_embedding`
request type. They pass through the existing provider-operation reservation
and settlement path. A repeated normalized variant reuses its stored
embedding; a semantic match for a new wording still needs one embedding
request, but avoids answer generation when a verified answer passes all
checks. Admin analytics distinguish these operations and label derived token
and monetary savings as estimates; actual provider token totals come from
provider-reported usage records.

To confirm a cache hit, verify the chat server logs report a response-cache
hit and compare provider-operation records for that request: no `chat`
generation should be reserved. A first-time semantic variant may still create
one `response_cache_embedding` operation. Repeating that exact normalized
variant should create neither a Gemini embedding nor a generation operation.

## Schema deployment

Review the ordered migration in this branch and run the repository's database
migration tests against the synthetic local schema before applying it to any
Supabase project. Do not apply it to hosted Supabase from this development
workspace. For a real deployment, apply migrations through the project's
approved deployment workflow after reviewing the target project and migration
plan.

## Caveman compatibility

The official Caveman middleware documentation lists the Google adapter as
experimental, supports `google-genai` 2.18 through 3, and permits compression
only when callable tools are used. This repository pins `@google/genai` 2.8.0
and currently uses one-shot `generateContent` calls without callable tools.
The middleware would therefore be version-incompatible and would not compress
these requests even if wrapped.

Caveman Engine is a local Go runtime. Its lossy outputs require exact-source
recovery; this one-shot generation path has no recovery tool to retrieve source
on demand. RAG context is therefore passed through unchanged. No Caveman
runtime, middleware package, or additional AI framework is installed or
enabled. Revisit integration only after the Gemini SDK is deliberately
upgraded, the callable-tool path is adopted, and scoped source recovery can be
preserved without changing original chat history.
