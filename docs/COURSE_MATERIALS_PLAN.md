# Past Questions to Course Materials — Product and Delivery Plan

**Status:** Proposed; planning document only  
**Audience:** Product, engineering, design, research and course-content reviewers  
**Purpose:** Define a reliable way to turn a learner's past Lerna questions into
course-specific, researched, curated learning materials and a downloadable PDF.

## 1. Product outcome

Help a learner move from questions they have already asked to a coherent,
course-aligned set of notes that explains the underlying ideas, fills essential
gaps and gives them a useful way to study. The material must be grounded in
identifiable, suitable sources—not generic model recall—and must clearly show
what it covers, where its claims came from and what remains uncertain.

The AI should do the time-consuming work: identify themes, find and assess
sources, plan the learning sequence, draft and check the notes, and lay them out
for PDF. The learner should choose the questions and course context, review the
proposed scope, and be able to correct or regenerate the result.

### Product principles

1. **Question-led, not question-limited.** Past questions are evidence of the
   learner's needs, not a complete syllabus. Include prerequisites and
   foundational concepts needed to answer them well; label useful adjacent
   topics rather than silently expanding scope.
2. **Research before writing.** Establish relevant, credible sources and a
   coverage plan before drafting. Do not present model memory or search snippets
   as research.
3. **Traceable claims.** Learners can follow citations to the source and,
   where available, to the exact page, section or chapter.
4. **Curated teaching.** Organize and explain; do not dump search results,
   concatenate chat answers, or reproduce published notes.
5. **Honest limitations.** Identify missing sources, conflicting accounts,
   inaccessible material and unverified claims. Never fabricate citations.
6. **Learner-owned work.** Keep inputs and generated outputs private to their
   owner, provide clear retention and deletion behavior, and let the learner
   inspect and remove questions included in a generation.
7. **Useful artifact.** The PDF is readable on a phone and printable, has a
   navigable structure, working citations and no hidden placeholders.

## 2. Scope

### First release

- Start from a learner-uploaded past-question file. Do not select or fetch a
  course, saved questions, or existing course materials during generation.
- Infer the subject and topic from the uploaded questions and use them to
  guide bounded research and a question-to-topic coverage map.
- Research a bounded set of relevant published sources; prefer authoritative
  and educational sources appropriate to the subject and learner level.
- Generate structured notes with explanations, worked examples where
  appropriate, concise summaries, glossary terms, common misconceptions and
  self-check questions with answers/explanations.
- Let the learner review the generated draft before deciding whether to save.
- Saving is optional; the learner chooses a title and destination course
  explicitly. Never preselect a course.
- Export a versioned PDF with source citations and a reference list.
- Make explicitly saved material available from the destination course.

### Not in the first release

- Automatically inferring a university's official syllabus without evidence.
- Claiming comprehensive coverage of an entire course based on a few chats.
- Importing paid or restricted textbooks, bypassing access controls, or
  reproducing substantial copyrighted text.
- Publishing or sharing generated course packs with other learners.
- Replacing existing tutoring, session notes, uploaded-material processing,
  quizzes or course records.
- Automatically emailing, printing, or distributing PDFs.
- Guaranteeing exam predictions, grades or mastery based only on chat history.

## 3. Learner journey

1. **Start:** Open **Past-question study guides** from the sidebar or a course.
2. **Upload:** Choose a local past-question file. Selecting it must not upload,
   read, or process it; processing begins only after the learner clicks
   **Generate**.
3. **Analyze:** Show detected themes, the question-to-topic mapping, estimated
   coverage and likely prerequisites. Highlight ambiguous questions or
   insufficient context in the resulting guide.
4. **Research and outline:** Find candidate sources, show source names/types,
   publication details and access status, then propose a sequenced outline.
5. **Generate and review:** Produce an unsaved draft from the uploaded
   questions and retrieved source evidence. Present a readable preview with citations, coverage summary,
   source warnings and checks. Let the learner request focused changes or
   discard the draft without creating a course record.
6. **Save and export:** Offer a title field and a blank destination-course
   selector only after generation. Save only after the learner chooses both;
   allow PDF export for the draft or saved guide.
7. **Revisit:** Open explicitly saved guides from their destination course.

Do not block generation on a failed optional source if enough validated
evidence remains. Instead, explain the gap and let the learner decide whether
to continue with a narrower result or retry research.

## 4. Learning design and coverage

### Derive the learning need

- Treat each selected question as a learning signal. Preserve its meaning and
  map it to one or more concepts; keep the mapping available for audit and
  learner correction.
- Normalize duplicates and near-duplicates without discarding distinct
  requirements, constraints or examples.
- Identify the concept, apparent task (e.g. explain, compare, calculate), level
  and any prerequisite knowledge. Mark uncertain classification for review.
- Group related concepts into a progression from prerequisites to the ideas
  needed to answer the questions. Do not infer the learner's misconception or
  ability as fact from a question alone.

### Build a coverage map

For each proposed topic, record:

- which question(s) motivated it;
- whether it is directly requested, a necessary prerequisite, or optional
  adjacent context;
- the intended learning outcome;
- which source evidence supports teaching it;
- whether enough reliable evidence is available;
- its planned treatment in the notes and any self-check.

The outline should distinguish **covered**, **partially covered** and
**not covered / needs learner input**. If a syllabus or official learning
outcomes are supplied, map to them explicitly; otherwise label the result as
question-derived coverage, not official course coverage.

### Standard lesson structure

Use only sections that suit the subject, but prefer this order:

1. Course-pack title, course/context, scope and generation date.
2. How to use this pack and its learning outcomes.
3. Prerequisite review and concise concept explanations.
4. Main topics in a dependency-aware sequence.
5. Worked examples, diagrams or tables where they genuinely aid learning.
6. Common errors or misconceptions, stated carefully and supported.
7. Topic summaries and key terms.
8. Retrieval-practice questions with answer explanations.
9. Coverage map, limitations and references.

Every practice item must align to an outcome and taught content. Avoid
unsupported or ambiguous questions, answers that rely on unstated assumptions,
and assessments whose answer is not explained.

## 5. Research and source handling

### Source selection

Use approved, lawful search and retrieval integrations selected during
implementation. Do not hard-code an unverified provider or imply that a search
integration exists today. Search queries should derive from the approved
course/topic map rather than from raw private chat text whenever possible.

Rank candidate sources using documented criteria:

- authority and fit for the subject (e.g. official standards, universities,
  established educational institutions, peer-reviewed or primary sources when
  appropriate);
- direct relevance to the topic and learner level;
- identifiable author or responsible institution;
- publication/update date and whether freshness matters for the subject;
- accessible full text or sufficient licensed excerpts for verification;
- stable URL and sufficient bibliographic metadata;
- independence and diversity of evidence where a claim warrants corroboration.

Search result snippets are discovery aids only, not evidence for a lesson claim.
Prefer a source's original publication over copied summaries. For current,
fast-changing subjects, enforce a freshness window and state the checked date.
For foundational topics, do not rank a source as invalid merely because it is
older; judge whether it remains relevant.

### Evidence and citations

Maintain a source manifest per generated version: title, author/institution,
publisher/site, publication date if available, URL, access/retrieval date,
source type, rights/access status, and the sections or page/paragraph locators
used. Store bounded excerpts or internal evidence references only as permitted
by the source and provider terms.

Draft from retrieved evidence scoped to the approved outline. Attach source
references to the claims/sections they support; generate a reference list from
the manifest, not from model-created bibliographic text. Validate that each
citation resolves to a retrieved source and that each referenced locator exists
when the source format permits checking it. Clearly identify paraphrases and
quotes; avoid direct quotation unless necessary, brief, licensed and attributed.

Where reputable sources disagree, explain the disagreement and cite both.
Where evidence is too weak, omit the claim or mark it for learner/reviewer
attention. Never synthesize a source title, URL, author, quotation, page number
or publication date from model memory.

### Rights and responsible use

- Use published material to ground original explanations, not as permission to
  republish it.
- Prefer openly licensed or public-domain material where suitable; record the
  applicable license/rights status and required attribution.
- Respect source terms, robots/access controls, provider terms and applicable
  copyright rules. No paywall circumvention, bulk copying or extraction of
  restricted full texts.
- Keep quotations short and exceptional; default to original paraphrase and
  learner-focused synthesis with citations.
- Provide a report/feedback route for incorrect, inappropriate or rights-
  sensitive output, plus a process to remove or regenerate affected material.

## 6. Generation and quality gates

Use separate, inspectable stages rather than one open-ended prompt:

1. **Input snapshot:** validate ownership and capture stable IDs/revisions of
   selected sessions, questions, course context and materials.
2. **Topic analysis:** produce a structured, schema-validated question/topic
   map and flag ambiguity.
3. **Research plan:** create bounded search queries from the approved topics.
4. **Source review:** retrieve candidates, deduplicate, assess suitability and
   store provenance/rights metadata.
5. **Evidence map:** associate usable source passages with topics and outcomes;
   reject unsupported topics or ask for more context.
6. **Outline:** generate the coverage map and lesson order for learner approval.
7. **Draft:** write each section against the approved outline and evidence
   map, maintaining citations and avoiding unsupported additions.
8. **Validate and curate:** run deterministic structural, citation and
   coverage checks; run a separate critique for clarity, level, pedagogy,
   contradictions and redundancy. Repair or mark failures; do not silently
   claim success.
9. **Review and export:** show warnings, then render the reviewed version to
   PDF and verify the resulting file before making it downloadable.

### Minimum release quality bar

A version is exportable only when:

- all required sections and approved learning outcomes have a disposition;
- every selected past question is mapped, intentionally excluded with a
  reason, or visibly unresolved;
- every factual section has source support appropriate to its claims;
- citations refer to actual manifest entries, and the references page is
  complete;
- no unresolved fabricated-source, unsupported-claim, broken-link or
  rights-status warning remains;
- the notes are coherent, at the selected level, nonduplicative and materially
  more useful than a concatenation of the original answers;
- practice items and answer explanations match the taught material;
- PDF creation, text extraction and basic layout checks pass.

Quality scores should not conceal a failed hard gate. A human course-content
review is required during the pilot and should remain available for high-risk,
specialist or low-confidence content. For lower-risk material, the product may
offer a clearly labeled AI-curated draft, not an endorsement by the institution.

## 7. PDF and generated-content requirements

- A4-first layout suitable for likely learner printing, with responsive
  on-screen HTML preview before export.
- Cover page, clear title/course identity, version/date, table of contents,
  consistent heading hierarchy, page numbers and section breaks.
- Selectable/searchable text; embedded or reliably available fonts; readable
  contrast and no clipped/overlapping content.
- Clickable in-text citations and a references section containing complete,
  usable source links and access dates where appropriate.
- Tables and code/math must wrap or paginate safely; avoid splitting headings
  from their first paragraph and keep examples with their explanations where
  practical.
- Include a concise scope/limitations note and the approved question-derived
  coverage map.
- Verify generated PDF size/type, non-empty pages, text extraction, links,
  page boundaries and a representative visual sample before marking ready.
- Failed/partial rendering must be an explicit failure with a retry path; never
  return an empty, stale or success-shaped PDF.

## 8. Proposed data and system boundaries

This section is a design proposal, not a migration specification.

### Existing product surfaces to reuse

The current app already has learner-owned courses, study sessions/messages,
uploaded course materials, session notes and quizzes. The course detail page
and course APIs are the natural entry point. Use existing ownership-checked
server APIs and the repository/service layer; do not add direct browser
Supabase queries. Do not repurpose session notes or quizzes as the generated
course-pack store.

### New logical records

Introduce an owned **course-material generation** record, with subordinate
versioned artifacts, if the existing schema does not already provide an
appropriate equivalent:

- **Generation request:** owner, course, selected session/message IDs and
  revision snapshot, optional material IDs, learner level/context, status,
  stage, progress, timestamps and failure code suitable for user display.
- **Generated version:** immutable approved inputs, outline, coverage map,
  content, quality results, source-manifest reference, PDF storage reference,
  version number and review/export timestamps.
- **Source/evidence records:** normalized source metadata, access/rights
  status, retrieval time, stable locator and topic/section associations;
  enforce bounded retention and permitted excerpt storage.
- **Operation/event record:** stable operation ID, stage transitions, retry
  state and safe outcome metadata for idempotent recovery and diagnostics.

Use additive, backward-compatible schema work only after implementation review.
Enforce ownership in server handlers and database policies, validate that
selected messages belong to selected sessions and selected sessions/materials
belong to the course owner, and use private storage with short-lived download
access. Do not expose source excerpts, prompts, other learners' questions or
provider credentials in public responses or logs.

### Long-running work and failure handling

Research, multi-section generation and PDF rendering can outlast an HTTP
request. Use durable job state and a bounded worker/execution mechanism chosen
after deployment constraints are known. Do not depend on an in-memory promise,
browser tab lifetime or a request-response connection to finish the job.

Each stage should be retryable and idempotent, with explicit timeouts, resource
and provider budgets, concurrency limits, cancellation semantics and safe
partial progress. Record the exact input revision and generator/source versions
so a retry cannot silently mix old and new inputs. Keep a prior successful
version available if a regeneration fails. A job that cannot proceed must
report a clear failed/needs-input state, not "complete."

### Privacy, retention and deletion

Use only selected question content and the minimum context needed. Avoid
sending unrelated conversation history to search or generation providers.
Show the learner which records are included. Define retention for raw search
results/excerpts and generated versions before release. Deleting a generation
must remove its private PDF and associated derived artifacts according to the
retention policy without deleting the original course, session or uploaded
material. Provider-side retention and training terms must be reviewed before
sending learner content.

## 9. Rollout and implementation sequence

This is a candidate feature after the existing stabilization and release gates,
not a reason to bypass them. In particular, grounding/retrieval correctness,
durable processing/recovery, active-user authorization and clear failure
semantics are prerequisites.

### Phase 0 — Product and evidence decisions

- Interview a small set of learners and educators; collect anonymized examples
  of question sets and target course outlines.
- Decide initial target subject/level, source discovery and retrieval
  integration, source terms, PDF renderer, generation budget and retention.
- Set up a safe, isolated development/staging path and synthetic question
  fixtures. No production learner data or paid provider activity for the
  prototype without explicit approval.
- Approve learning-content review rubric and rights-escalation process.

**Exit:** agreed pilot audience, bounded sources/subjects, safe test fixtures,
review ownership and measurable acceptance criteria.

### Phase 1 — Research and curriculum prototype

- Build a non-production vertical slice using representative synthetic or
  consented/appropriately anonymized question sets.
- Evaluate question classification, concept coverage, source relevance,
  citation validity, pedagogical quality and PDF layout against a human-
  reviewed rubric.
- Include missing-source, conflicting-source, irrelevant-source, stale-source
  and ambiguous-course cases.

**Exit:** reviewers can trace claims to evidence; coverage is adequate for the
approved scope; citations and PDFs meet the hard gates; unsafe or unsupported
cases fail visibly.

### Phase 2 — Durable application MVP

- Add a course entry point, question selection, scope/outline review, status
  recovery, generated-version preview and PDF export.
- Implement server-owned data boundaries, durable job lifecycle, budget
  reservations/usage accounting, safe provider errors and private artifact
  storage.
- Add focused tests for cross-user access denial, input revision changes,
  retries, cancellation, partial provider failure, deletion and PDF validation.

**Exit:** an authorized learner can complete the end-to-end journey; a reload
does not lose job state; failures do not produce false-ready material or
duplicate charges/artifacts; previous successful versions remain intact.

### Phase 3 — Controlled pilot and release

- Invite a small opt-in cohort and require human review of generated packs.
- Collect structured feedback on usefulness, missing topics, citation
  quality, reading level, PDF usability and correction effort.
- Monitor source failure, citation defect, regeneration, export and support
  rates without retaining raw chat text in analytics.
- Fix systematic quality and accessibility issues before broad rollout.

**Exit:** pilot quality thresholds are met, unresolved severe issues are
closed, cost/support burden is acceptable, and an owner approves expansion.

### Phase 4 — Expand carefully

Add supported subjects, levels, source types, language/localization, more
question-selection controls or collaborative review only when pilot evidence,
source rights and operational capacity support them.

## 10. Verification and success measures

### Quality measures

- **Question coverage:** proportion of selected questions mapped to at least
  one taught topic or explicitly dispositioned.
- **Outcome coverage:** proportion of approved outcomes taught and supported.
- **Citation validity:** citations that resolve to retrieved, matching sources;
  track broken links and unsupported locators separately.
- **Evidence support:** reviewer-judged factual claims with sufficient
  evidence, sampled by subject and source type.
- **Source relevance:** reviewer rating of whether retrieved sources actually
  support the topic and learner level.
- **Teaching quality:** correctness, clarity, sequence, example usefulness,
  assessment alignment, redundancy and level fit from a defined rubric.
- **PDF defects:** broken links, clipped text, empty pages, unreadable
  typography or extraction failures.
- **Correction burden:** learner/reviewer time and edits required before the
  pack is considered useful.

Set thresholds during Phase 0/1 using a reviewed baseline; do not invent
quality percentages before evaluation. Report sample size and subject mix.
Human assessment remains the reference for quality; automated checks are
necessary controls, not proof of correctness.

### Product and operations measures

- Flow start-to-completion and export completion, with explicit failure
  reasons.
- Time to first useful outline and time to verified PDF.
- Regeneration and section-edit rates.
- Learner rating of usefulness and whether the notes helped them answer or
  explain the original questions later.
- Provider/source cost per completed generation and budget-denial rate.
- Support reports and deletion/retention requests.

Keep started, completed, failed and simulated/test operations distinct.
Do not count failed attempts or retries as successful generated packs.

### Test matrix

Include at least:

- small, overlapping, multi-topic, ambiguous and out-of-scope question sets;
- missing syllabus/context and learner-provided syllabus/context;
- no source, weak source, conflicting sources, inaccessible source, stale
  source and valid diverse sources;
- citation hallucination, malformed locator, unsupported statement,
  duplication, incorrect answer key and mismatch between outcome and practice;
- timeout, rate limit, interrupted worker, retry, duplicate submission,
  cancellation, changed input revision and PDF renderer failure;
- unauthorized cross-user/session/course/material IDs and deleted inputs;
- long content, equations/code/tables where applicable, special characters,
  link handling, multi-page pagination, text extraction and narrow-screen
  preview/accessibility.

## 11. Key risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Generic or inaccurate notes | Research first; map every topic to evidence; require coverage and critique gates; expose limitations. |
| Fabricated or irrelevant citations | Cite only manifest entries retrieved by the job; validate links/locators; block export on unresolved citation failures. |
| Important syllabus gaps | Use an optional syllabus/outcome map; distinguish question-derived scope from official coverage; label gaps. |
| Copyright or source-term violation | Prefer permitted sources; record rights; synthesize rather than copy; bound excerpts and access; review provider/source terms. |
| Private question leakage | Explicit selection, ownership checks, minimal data, no raw question text in telemetry, provider retention review. |
| Long-running job lost or duplicated | Durable stage state, idempotency, bounded retries, operation IDs and explicit failure/recovery UX. |
| Wrong or misleading PDF | Validate content and citations before render; verify the PDF artifact after render; never serve stale output as new. |
| High or unpredictable provider cost | Bound search, tokens, file size, retries and concurrency; estimate/authorize budget before work; report actuals and stop at limits. |
| Overstated educational claims | Describe as study support; do not claim official, exhaustive or guaranteed exam coverage without authoritative evidence. |

## 12. Decisions required before implementation

1. Which initial learner segment, course level and subject area should the
   pilot target?
2. Will generation require a supplied syllabus, or may a learner proceed with
   question-derived scope and a clearly labeled coverage limitation?
3. Which lawful source discovery/retrieval providers and source types are
   approved, and who reviews their terms, privacy and cost?
4. Which PDF rendering approach and storage/retention period are acceptable?
5. What per-generation limits, user confirmation and plan entitlements apply?
6. Which generated packs require expert review, and who owns content/rights
   complaints?
7. Which quality rubric and pilot thresholds will decide whether to expand?
8. Should the learner be able to edit source choices and sections in-app, or
   is outline approval plus focused regeneration sufficient for MVP?

The initial source and export choices below narrow the MVP. Numeric quality
thresholds, provider-retention policy, data-retention periods and commercial
entitlements remain open.

## 13. First-MVP implementation choices and limits

The initial implementation uses a deliberately narrow scope while the wider
product decisions above remain open:

- Learners upload one past-question file (PDF, DOCX, PPTX, TXT, PNG, JPEG, or
  WEBP). This upload is the sole generation input. The page does not choose a
  course or fetch saved questions or existing course files. Selecting a file
  does not upload or process it; it stays in browser state until the learner
  explicitly clicks Generate. The generated guide includes a question-to-topic
  coverage map, source citations, and a limitations section.
- Wikipedia's public MediaWiki API is the initial open-reference source.
  Search is bounded, references are revision-specific, and generated content
  must cite retrieved source IDs. If source retrieval is incomplete, the guide
  displays that limitation rather than presenting it as fully researched.
- On Generate, the uploaded question file is processed and its extracted text
  is sent to Lerna's configured AI services. Image files are sent to Gemini
  for text extraction. Wikipedia receives a bounded keyword query, not the
  question file or full question text. The original question file is not
  retained by the application.
- Guides are generated synchronously as unsaved drafts. The learner can review
  the guide, enter a title, and explicitly choose a destination course before
  saving it to Courses Hub. No course is preselected, and only saved guides
  are written to the owner-scoped table. The migration exists locally but has
  not been applied to any database.
- Export uses the browser's print dialog with Save as PDF. The application does
  not yet create, store, or validate a PDF file.
- Outline approval, expert review, multiple research providers, and durable
  background jobs remain future work. These generated guides are question-led
  study aids, not an official or exhaustive syllabus.

These are implementation decisions for a first MVP, not approval of a full
source catalog, provider-retention policy, commercial entitlement, or
production rollout.
