ALTER TABLE public.ai_response_cache
  ADD COLUMN status text NOT NULL DEFAULT 'pending_verification',
  ADD COLUMN answer_version integer NOT NULL DEFAULT 1,
  ADD COLUMN intent_category text NOT NULL DEFAULT 'other',
  ADD COLUMN subject text,
  ADD COLUMN topic text,
  ADD COLUMN asked_count bigint NOT NULL DEFAULT 0,
  ADD COLUMN last_asked_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN exact_hit_count bigint NOT NULL DEFAULT 0,
  ADD COLUMN semantic_hit_count bigint NOT NULL DEFAULT 0,
  ADD COLUMN cache_miss_count bigint NOT NULL DEFAULT 0,
  ADD COLUMN ai_generations_avoided bigint NOT NULL DEFAULT 0,
  ADD COLUMN positive_feedback_count bigint NOT NULL DEFAULT 0,
  ADD COLUMN negative_feedback_count bigint NOT NULL DEFAULT 0;

ALTER TABLE public.ai_response_cache
  ALTER COLUMN hit_count TYPE bigint USING hit_count::bigint,
  ADD CONSTRAINT ai_response_cache_status_check
    CHECK (status IN ('pending_verification', 'verified', 'disabled', 'expired')),
  ADD CONSTRAINT ai_response_cache_version_check CHECK (answer_version > 0),
  ADD CONSTRAINT ai_response_cache_intent_check
    CHECK (intent_category ~ '^[a-z][a-z0-9_]{0,63}$');

-- Existing answers predate verification and safety metadata. Keep them for
-- administrator review, but quarantine them from the new chat cache namespace.
UPDATE public.ai_response_cache
SET status = 'disabled',
    request_type = request_type || ':legacy-unverified';

DROP INDEX IF EXISTS public.ai_response_cache_hash_uidx;
CREATE UNIQUE INDEX ai_response_cache_request_hash_uidx
  ON public.ai_response_cache (request_type, question_hash);
CREATE INDEX ai_response_cache_status_expiry_idx
  ON public.ai_response_cache (status, expires_at);
CREATE INDEX ai_response_cache_subject_topic_idx
  ON public.ai_response_cache (subject, topic);
CREATE INDEX ai_response_cache_last_asked_idx
  ON public.ai_response_cache (last_asked_at DESC);

CREATE TABLE public.ai_response_cache_variants (
  question_hash text NOT NULL CHECK (question_hash ~ '^[0-9a-f]{64}$'),
  request_type text NOT NULL CHECK (length(request_type) BETWEEN 1 AND 100),
  question_text text NOT NULL CHECK (length(question_text) BETWEEN 1 AND 1000),
  embedding vector(768) NOT NULL,
  canonical_question_id uuid REFERENCES public.ai_response_cache(id) ON DELETE SET NULL,
  intent_category text NOT NULL CHECK (intent_category ~ '^[a-z][a-z0-9_]{0,63}$'),
  subject text,
  topic text,
  asked_count bigint NOT NULL DEFAULT 0 CHECK (asked_count >= 0),
  cache_hit_count bigint NOT NULL DEFAULT 0 CHECK (cache_hit_count >= 0),
  cache_miss_count bigint NOT NULL DEFAULT 0 CHECK (cache_miss_count >= 0),
  embedding_requests_avoided bigint NOT NULL DEFAULT 0 CHECK (embedding_requests_avoided >= 0),
  last_similarity double precision CHECK (last_similarity BETWEEN 0 AND 1),
  last_hit_tier text CHECK (last_hit_tier IN ('exact', 'semantic')),
  last_asked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (request_type, question_hash)
);

CREATE INDEX ai_response_cache_variants_canonical_idx
  ON public.ai_response_cache_variants (canonical_question_id, last_asked_at DESC);
CREATE INDEX ai_response_cache_variants_last_asked_idx
  ON public.ai_response_cache_variants (last_asked_at DESC);

CREATE TABLE public.ai_response_cache_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_id uuid NOT NULL REFERENCES public.ai_response_cache(id) ON DELETE CASCADE,
  answer_version integer NOT NULL CHECK (answer_version > 0),
  answer_text text NOT NULL,
  status text NOT NULL,
  expires_at timestamptz,
  changed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cache_id, answer_version)
);

CREATE TABLE public.ai_response_cache_feedback (
  cache_id uuid NOT NULL REFERENCES public.ai_response_cache(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating IN (-1, 1)),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cache_id, user_id)
);

ALTER TABLE public.ai_response_cache_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_response_cache_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_response_cache_feedback ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.ai_response_cache, public.ai_response_cache_variants,
  public.ai_response_cache_versions, public.ai_response_cache_feedback
  FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_response_cache,
  public.ai_response_cache_variants, public.ai_response_cache_versions,
  public.ai_response_cache_feedback TO service_role;

DROP FUNCTION IF EXISTS public.find_cached_response(vector, double precision, text);

CREATE FUNCTION public.find_cached_response(
  p_embedding vector(768),
  p_threshold double precision,
  p_request_type text,
  p_intent_category text,
  p_subject text,
  p_topic text
)
RETURNS TABLE (
  id uuid,
  question_text text,
  answer_text text,
  status text,
  expires_at timestamptz,
  answer_version integer,
  intent_category text,
  subject text,
  topic text,
  similarity double precision
)
LANGUAGE sql
STABLE
SET search_path = public, extensions, pg_temp
AS $$
  SELECT
    c.id,
    c.question_text,
    c.answer_text,
    c.status,
    c.expires_at,
    c.answer_version,
    c.intent_category,
    c.subject,
    c.topic,
    1 - (c.embedding <=> p_embedding) AS similarity
  FROM public.ai_response_cache AS c
  WHERE c.request_type = p_request_type
    AND c.status = 'verified'
    AND (c.expires_at IS NULL OR c.expires_at > now())
    AND c.intent_category = p_intent_category
    AND c.subject IS NOT DISTINCT FROM p_subject
    AND c.topic IS NOT DISTINCT FROM p_topic
    AND p_threshold BETWEEN 0 AND 1
    AND 1 - (c.embedding <=> p_embedding) >= p_threshold
  ORDER BY c.embedding <=> p_embedding
  LIMIT 1;
$$;

CREATE FUNCTION public.record_response_cache_question_ask(
  p_question_hash text,
  p_request_type text,
  p_embedding_reused boolean
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE canonical_id uuid;
BEGIN
  UPDATE public.ai_response_cache_variants AS v
  SET asked_count = v.asked_count + 1,
      embedding_requests_avoided = v.embedding_requests_avoided
        + CASE WHEN p_embedding_reused THEN 1 ELSE 0 END,
      last_asked_at = clock_timestamp()
  WHERE v.question_hash = p_question_hash
    AND v.request_type = p_request_type
  RETURNING v.canonical_question_id INTO canonical_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF canonical_id IS NOT NULL THEN
    UPDATE public.ai_response_cache AS c
    SET asked_count = c.asked_count + 1,
        last_asked_at = clock_timestamp()
    WHERE c.id = canonical_id;
  END IF;
  RETURN true;
END;
$$;

CREATE FUNCTION public.record_response_cache_miss(
  p_question_hash text,
  p_request_type text
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE canonical_id uuid;
BEGIN
  UPDATE public.ai_response_cache_variants AS v
  SET cache_miss_count = v.cache_miss_count + 1
  WHERE v.question_hash = p_question_hash
    AND v.request_type = p_request_type
  RETURNING v.canonical_question_id INTO canonical_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF canonical_id IS NOT NULL THEN
    UPDATE public.ai_response_cache AS c
    SET cache_miss_count = c.cache_miss_count + 1
    WHERE c.id = canonical_id;
  END IF;
  RETURN true;
END;
$$;

CREATE FUNCTION public.record_response_cache_hit(
  p_cache_id uuid,
  p_question_hash text,
  p_request_type text,
  p_similarity double precision,
  p_tier text
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE answer_status text; old_canonical_id uuid; variant_asked_count bigint;
BEGIN
  IF p_tier NOT IN ('exact', 'semantic')
    OR p_similarity IS NULL
    OR p_similarity NOT BETWEEN 0 AND 1 THEN
    RETURN false;
  END IF;

  SELECT v.canonical_question_id, v.asked_count
  INTO old_canonical_id, variant_asked_count
  FROM public.ai_response_cache_variants AS v
  WHERE v.question_hash = p_question_hash
    AND v.request_type = p_request_type
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  SELECT c.status INTO answer_status
  FROM public.ai_response_cache AS c
  WHERE c.id = p_cache_id
    AND c.status = 'verified'
    AND (c.expires_at IS NULL OR c.expires_at > now())
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  UPDATE public.ai_response_cache_variants AS v
  SET canonical_question_id = p_cache_id,
      cache_hit_count = v.cache_hit_count + 1,
      last_similarity = p_similarity,
      last_hit_tier = p_tier,
      last_asked_at = clock_timestamp()
  WHERE v.question_hash = p_question_hash
    AND v.request_type = p_request_type;

  UPDATE public.ai_response_cache AS c
  SET hit_count = c.hit_count + 1,
      exact_hit_count = c.exact_hit_count + CASE WHEN p_tier = 'exact' THEN 1 ELSE 0 END,
      semantic_hit_count = c.semantic_hit_count + CASE WHEN p_tier = 'semantic' THEN 1 ELSE 0 END,
      ai_generations_avoided = c.ai_generations_avoided + 1,
      asked_count = c.asked_count
        + CASE WHEN old_canonical_id IS DISTINCT FROM p_cache_id
          THEN coalesce(variant_asked_count, 0) ELSE 0 END,
      last_asked_at = clock_timestamp(),
      last_hit_at = clock_timestamp()
  WHERE c.id = p_cache_id;

  RETURN true;
END;
$$;

CREATE FUNCTION public.store_response_cache_answer(
  p_question_hash text,
  p_question_text text,
  p_embedding vector(768),
  p_answer_text text,
  p_model_used text,
  p_request_type text,
  p_expires_at timestamptz,
  p_intent_category text,
  p_subject text,
  p_topic text
)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE cache_id uuid;
BEGIN
  PERFORM 1
  FROM public.ai_response_cache_variants AS v
  WHERE v.request_type = p_request_type
    AND v.question_hash = p_question_hash
  FOR UPDATE;

  INSERT INTO public.ai_response_cache (
    question_hash, question_text, embedding, answer_text, model_used,
    request_type, expires_at, status, answer_version, intent_category,
    subject, topic
  )
  VALUES (
    p_question_hash, p_question_text, p_embedding, p_answer_text, p_model_used,
    p_request_type, p_expires_at, 'pending_verification', 1,
    p_intent_category, p_subject, p_topic
  )
  ON CONFLICT (request_type, question_hash) DO NOTHING
  RETURNING id INTO cache_id;

  IF cache_id IS NULL THEN
    SELECT c.id INTO cache_id
    FROM public.ai_response_cache AS c
    WHERE c.request_type = p_request_type
      AND c.question_hash = p_question_hash;
  END IF;

  UPDATE public.ai_response_cache_variants AS v
  SET canonical_question_id = cache_id
  WHERE v.request_type = p_request_type
    AND v.question_hash = p_question_hash;

  UPDATE public.ai_response_cache AS c
  SET asked_count = (
    SELECT coalesce(sum(v.asked_count), 0)
    FROM public.ai_response_cache_variants AS v
    WHERE v.canonical_question_id = cache_id
  ),
  cache_miss_count = (
    SELECT coalesce(sum(v.cache_miss_count), 0)
    FROM public.ai_response_cache_variants AS v
    WHERE v.canonical_question_id = cache_id
  ),
  last_asked_at = coalesce((
    SELECT max(v.last_asked_at)
    FROM public.ai_response_cache_variants AS v
    WHERE v.canonical_question_id = cache_id
  ), clock_timestamp())
  WHERE c.id = cache_id;

  RETURN cache_id;
END;
$$;

CREATE FUNCTION public.update_response_cache_answer(
  p_cache_id uuid,
  p_status text,
  p_answer_text text,
  p_expires_at timestamptz,
  p_update_answer boolean,
  p_update_expiry boolean
)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE current_answer public.ai_response_cache;
BEGIN
  IF p_status NOT IN ('pending_verification', 'verified', 'disabled', 'expired')
    OR (p_update_answer AND (p_answer_text IS NULL OR length(p_answer_text) NOT BETWEEN 1 AND 50000)) THEN
    RAISE EXCEPTION 'Invalid response-cache update';
  END IF;

  SELECT c.* INTO current_answer
  FROM public.ai_response_cache AS c
  WHERE c.id = p_cache_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF p_update_answer AND p_answer_text IS DISTINCT FROM current_answer.answer_text THEN
    INSERT INTO public.ai_response_cache_versions (
      cache_id, answer_version, answer_text, status, expires_at
    )
    VALUES (
      current_answer.id, current_answer.answer_version, current_answer.answer_text,
      current_answer.status, current_answer.expires_at
    );
  END IF;

  UPDATE public.ai_response_cache AS c
  SET answer_text = CASE WHEN p_update_answer THEN p_answer_text ELSE c.answer_text END,
      answer_version = c.answer_version
        + CASE WHEN p_update_answer AND p_answer_text IS DISTINCT FROM current_answer.answer_text THEN 1 ELSE 0 END,
      status = p_status,
      expires_at = CASE WHEN p_update_expiry THEN p_expires_at ELSE c.expires_at END
  WHERE c.id = p_cache_id;

  RETURN p_cache_id;
END;
$$;

CREATE FUNCTION public.record_response_cache_feedback(
  p_cache_id uuid,
  p_user_id uuid,
  p_rating smallint
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF p_rating NOT IN (-1, 1) OR NOT EXISTS (
    SELECT 1 FROM public.ai_response_cache AS c WHERE c.id = p_cache_id
  ) THEN
    RETURN false;
  END IF;

  INSERT INTO public.ai_response_cache_feedback (cache_id, user_id, rating)
  VALUES (p_cache_id, p_user_id, p_rating)
  ON CONFLICT (cache_id, user_id)
  DO UPDATE SET rating = EXCLUDED.rating, updated_at = clock_timestamp();

  UPDATE public.ai_response_cache AS c
  SET positive_feedback_count = (
        SELECT count(*) FROM public.ai_response_cache_feedback AS f
        WHERE f.cache_id = p_cache_id AND f.rating = 1
      ),
      negative_feedback_count = (
        SELECT count(*) FROM public.ai_response_cache_feedback AS f
        WHERE f.cache_id = p_cache_id AND f.rating = -1
      )
  WHERE c.id = p_cache_id;
  RETURN true;
END;
$$;

CREATE FUNCTION public.get_response_cache_analytics()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
DECLARE
  total_hits bigint;
  total_misses bigint;
  generations_avoided bigint;
  average_chat_tokens numeric;
  average_chat_cost numeric;
  actual_provider_tokens bigint;
  actual_provider_generations bigint;
  actual_provider_embeddings bigint;
BEGIN
  SELECT coalesce(sum(c.exact_hit_count + c.semantic_hit_count), 0),
         coalesce(sum(c.ai_generations_avoided), 0)
  INTO total_hits, generations_avoided
  FROM public.ai_response_cache AS c;

  SELECT coalesce(sum(v.cache_miss_count), 0)
  INTO total_misses
  FROM public.ai_response_cache_variants AS v;

  SELECT coalesce(avg(r.total_tokens), 0),
         coalesce(avg(r.estimated_cost), 0)
  INTO average_chat_tokens, average_chat_cost
  FROM public.ai_requests AS r
  WHERE r.request_type = 'chat'
    AND r.status = 'success'
    AND r.created_at >= now() - interval '90 days';

  SELECT
    coalesce(sum(
      coalesce((e.properties ->> 'prompt_tokens')::bigint, 0)
      + coalesce((e.properties ->> 'completion_tokens')::bigint, 0)
    ) FILTER (WHERE e.properties ->> 'token_source' = 'provider'), 0),
    count(*) FILTER (
      WHERE e.properties ->> 'token_source' = 'provider'
        AND e.properties ->> 'request_type' = 'chat'
    ),
    count(*) FILTER (
      WHERE e.properties ->> 'request_type' = 'response_cache_embedding'
    )
  INTO actual_provider_tokens, actual_provider_generations, actual_provider_embeddings
  FROM public.events AS e
  WHERE e.event_type = 'ai.request.completed'
    AND e.created_at >= now() - interval '30 days';

  RETURN jsonb_build_object(
    'totalCanonicalQuestions',
      (SELECT count(*) FROM public.ai_response_cache
       WHERE request_type NOT LIKE '%:legacy-unverified'),
    'totalQuestionVariants',
      (SELECT count(*) FROM public.ai_response_cache_variants),
    'totalQuestionsAsked',
      (SELECT coalesce(sum(v.asked_count), 0) FROM public.ai_response_cache_variants AS v),
    'totalCacheHits', total_hits,
    'totalCacheMisses', total_misses,
    'cacheHitRate',
      CASE WHEN total_hits + total_misses = 0 THEN 0
        ELSE round(total_hits::numeric / (total_hits + total_misses), 4) END,
    'exactHits',
      (SELECT coalesce(sum(c.exact_hit_count), 0) FROM public.ai_response_cache AS c),
    'semanticHits',
      (SELECT coalesce(sum(c.semantic_hit_count), 0) FROM public.ai_response_cache AS c),
    'aiGenerationsAvoided', generations_avoided,
    'embeddingRequestsAvoided',
      (SELECT coalesce(sum(v.embedding_requests_avoided), 0)
       FROM public.ai_response_cache_variants AS v),
    'estimatedTokensSaved', round(average_chat_tokens * generations_avoided),
    'estimatedMoneySaved', round(average_chat_cost * generations_avoided, 6),
    'actualProviderTokens30d', actual_provider_tokens,
    'actualProviderGenerationRequests30d', actual_provider_generations,
    'actualProviderEmbeddingRequests30d', actual_provider_embeddings,
    'pendingVerification',
      (SELECT count(*) FROM public.ai_response_cache WHERE status = 'pending_verification'),
    'disabled',
      (SELECT count(*) FROM public.ai_response_cache WHERE status = 'disabled'),
    'expired',
      (SELECT count(*) FROM public.ai_response_cache
       WHERE status = 'expired'
         OR (status = 'verified' AND expires_at IS NOT NULL AND expires_at <= now())),
    'mostAskedQuestions',
      coalesce((
        SELECT jsonb_agg(to_jsonb(q))
        FROM (
          SELECT c.id, c.question_text AS question, c.status, c.answer_version,
                 left(c.answer_text, 500) AS answer_preview, c.subject, c.topic,
                 c.intent_category, c.asked_count, c.hit_count,
                 c.cache_miss_count, c.ai_generations_avoided,
                 c.positive_feedback_count, c.negative_feedback_count,
                 c.last_asked_at, c.last_hit_at
          FROM public.ai_response_cache AS c
          WHERE c.last_asked_at >= now() - interval '90 days'
            AND c.request_type NOT LIKE '%:legacy-unverified'
          ORDER BY c.asked_count DESC, c.last_asked_at DESC
          LIMIT 20
        ) AS q
      ), '[]'::jsonb),
    'answerReviewQueue',
      coalesce((
        SELECT jsonb_agg(to_jsonb(r))
        FROM (
          SELECT c.id, c.question_text, c.answer_text, c.status,
                 c.answer_version, c.expires_at, c.created_at,
                 c.last_asked_at, c.positive_feedback_count,
                 c.negative_feedback_count
          FROM public.ai_response_cache AS c
          WHERE c.status IN ('pending_verification', 'disabled', 'expired')
            AND c.request_type NOT LIKE '%:legacy-unverified'
          ORDER BY CASE c.status
            WHEN 'pending_verification' THEN 0
            WHEN 'expired' THEN 1
            ELSE 2
          END, c.last_asked_at DESC
          LIMIT 20
        ) AS r
      ), '[]'::jsonb),
    'topQuestionVariants',
      coalesce((
        SELECT jsonb_agg(to_jsonb(v))
        FROM (
          SELECT v.question_text AS variant, v.canonical_question_id,
                 v.asked_count, v.cache_hit_count, v.cache_miss_count,
                 v.embedding_requests_avoided, v.last_similarity,
                 v.last_hit_tier, v.last_asked_at
          FROM public.ai_response_cache_variants AS v
          ORDER BY v.asked_count DESC, v.last_asked_at DESC
          LIMIT 20
        ) AS v
      ), '[]'::jsonb),
    'popularSubjects',
      coalesce((
        SELECT jsonb_agg(to_jsonb(s))
        FROM (
          SELECT c.subject, sum(c.asked_count)::bigint AS asked_count
          FROM public.ai_response_cache AS c
          WHERE c.subject IS NOT NULL
            AND c.last_asked_at >= now() - interval '90 days'
          GROUP BY c.subject
          ORDER BY sum(c.asked_count) DESC
          LIMIT 10
        ) AS s
      ), '[]'::jsonb),
    'popularTopics',
      coalesce((
        SELECT jsonb_agg(to_jsonb(t))
        FROM (
          SELECT c.topic, sum(c.asked_count)::bigint AS asked_count
          FROM public.ai_response_cache AS c
          WHERE c.topic IS NOT NULL
            AND c.last_asked_at >= now() - interval '90 days'
          GROUP BY c.topic
          ORDER BY sum(c.asked_count) DESC
          LIMIT 10
        ) AS t
      ), '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.find_cached_response(vector, double precision, text, text, text, text),
  public.record_response_cache_question_ask(text, text, boolean),
  public.record_response_cache_miss(text, text),
  public.record_response_cache_hit(uuid, text, text, double precision, text),
  public.store_response_cache_answer(text, text, vector, text, text, text, timestamptz, text, text, text),
  public.update_response_cache_answer(uuid, text, text, timestamptz, boolean, boolean),
  public.record_response_cache_feedback(uuid, uuid, smallint),
  public.get_response_cache_analytics()
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.find_cached_response(vector, double precision, text, text, text, text),
  public.record_response_cache_question_ask(text, text, boolean),
  public.record_response_cache_miss(text, text),
  public.record_response_cache_hit(uuid, text, text, double precision, text),
  public.store_response_cache_answer(text, text, vector, text, text, text, timestamptz, text, text, text),
  public.update_response_cache_answer(uuid, text, text, timestamptz, boolean, boolean),
  public.record_response_cache_feedback(uuid, uuid, smallint),
  public.get_response_cache_analytics()
  TO service_role;

REVOKE ALL ON FUNCTION public.record_cache_hit(uuid) FROM PUBLIC, anon, authenticated;