import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { EMBEDDING_DIMENSIONS } from "@/lib/gemini/client";

export type CacheAnswerStatus =
  | "pending_verification"
  | "verified"
  | "disabled"
  | "expired";

export interface CacheQuestionMetadata {
  intentCategory: string;
  subject: string | null;
  topic: string | null;
}

export interface CacheAnswerRecord extends CacheQuestionMetadata {
  id: string;
  questionText: string;
  answerText: string;
  status: CacheAnswerStatus;
  expiresAt: string | null;
  answerVersion: number;
}

export interface CacheQuestionVariant extends CacheQuestionMetadata {
  questionText: string;
  embedding: number[];
  canonicalQuestionId: string | null;
  answer: CacheAnswerRecord | null;
}

function parseEmbedding(value: unknown): number[] {
  if (Array.isArray(value)) {
    if (
      value.length === EMBEDDING_DIMENSIONS &&
      value.every((item) => typeof item === "number" && Number.isFinite(item))
    ) {
      return value;
    }
  } else if (typeof value === "string" && value.startsWith("[") && value.endsWith("]")) {
    const values = value.slice(1, -1).split(",").map(Number);
    if (
      values.length === EMBEDDING_DIMENSIONS &&
      values.every(Number.isFinite)
    ) {
      return values;
    }
  }

  throw new Error("The stored response-cache embedding is invalid.");
}

function toAnswerRecord(row: Record<string, unknown>): CacheAnswerRecord {
  return {
    id: String(row.id),
    questionText: String(row.question_text),
    answerText: String(row.answer_text),
    status: row.status as CacheAnswerStatus,
    expiresAt: typeof row.expires_at === "string" ? row.expires_at : null,
    answerVersion: Number(row.answer_version),
    intentCategory: String(row.intent_category),
    subject: typeof row.subject === "string" ? row.subject : null,
    topic: typeof row.topic === "string" ? row.topic : null,
  };
}

export async function findResponseCacheVariant(
  questionHash: string,
  requestType: string
): Promise<CacheQuestionVariant | null> {
  const db = createSupabaseAdminClient();
  const { data: variant, error } = await db
    .from("ai_response_cache_variants")
    .select("question_text, embedding, canonical_question_id, intent_category, subject, topic")
    .eq("question_hash", questionHash)
    .eq("request_type", requestType)
    .maybeSingle();

  if (error) throw error;
  if (!variant) return null;

  let answer: CacheAnswerRecord | null = null;
  if (variant.canonical_question_id) {
    const { data, error: answerError } = await db
      .from("ai_response_cache")
      .select("id, question_text, answer_text, status, expires_at, answer_version, intent_category, subject, topic")
      .eq("id", variant.canonical_question_id)
      .maybeSingle();

    if (answerError) throw answerError;
    if (data) answer = toAnswerRecord(data);
  }

  return {
    questionText: String(variant.question_text),
    embedding: parseEmbedding(variant.embedding),
    canonicalQuestionId: typeof variant.canonical_question_id === "string"
      ? variant.canonical_question_id
      : null,
    intentCategory: String(variant.intent_category),
    subject: typeof variant.subject === "string" ? variant.subject : null,
    topic: typeof variant.topic === "string" ? variant.topic : null,
    answer,
  };
}

export async function storeResponseCacheEmbedding(input: {
  questionHash: string;
  questionText: string;
  embedding: number[];
  requestType: string;
  metadata: CacheQuestionMetadata;
}): Promise<number[]> {
  const db = createSupabaseAdminClient();
  const { error } = await db
    .from("ai_response_cache_variants")
    .upsert(
      {
        question_hash: input.questionHash,
        question_text: input.questionText,
        embedding: input.embedding,
        request_type: input.requestType,
        intent_category: input.metadata.intentCategory,
        subject: input.metadata.subject,
        topic: input.metadata.topic,
      },
      { onConflict: "request_type,question_hash", ignoreDuplicates: true }
    );

  if (error) throw error;

  const { data: variant, error: lookupError } = await db
    .from("ai_response_cache_variants")
    .select("embedding")
    .eq("question_hash", input.questionHash)
    .eq("request_type", input.requestType)
    .maybeSingle();
  if (lookupError) throw lookupError;
  if (!variant) throw new Error("The response-cache embedding was not persisted.");
  return parseEmbedding(variant.embedding);
}

export async function findSimilarResponseCache(input: {
  embedding: number[];
  threshold: number;
  requestType: string;
  metadata: CacheQuestionMetadata;
}): Promise<(CacheAnswerRecord & { similarity: number }) | null> {
  const { data, error } = await createSupabaseAdminClient().rpc("find_cached_response", {
    p_embedding: input.embedding,
    p_threshold: input.threshold,
    p_request_type: input.requestType,
    p_intent_category: input.metadata.intentCategory,
    p_subject: input.metadata.subject,
    p_topic: input.metadata.topic,
  });

  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return null;

  return {
    ...toAnswerRecord(row),
    similarity: Number(row.similarity),
  };
}

export async function recordResponseCacheHit(input: {
  cacheId: string;
  questionHash: string;
  requestType: string;
  similarity: number;
  tier: "exact" | "semantic";
}): Promise<boolean> {
  const { data, error } = await createSupabaseAdminClient().rpc(
    "record_response_cache_hit",
    {
      p_cache_id: input.cacheId,
      p_question_hash: input.questionHash,
      p_request_type: input.requestType,
      p_similarity: input.similarity,
      p_tier: input.tier,
    }
  );

  if (error) throw error;
  return data === true;
}

export async function recordResponseCacheQuestionAsk(input: {
  questionHash: string;
  requestType: string;
  embeddingReused: boolean;
}): Promise<boolean> {
  const { data, error } = await createSupabaseAdminClient().rpc(
    "record_response_cache_question_ask",
    {
      p_question_hash: input.questionHash,
      p_request_type: input.requestType,
      p_embedding_reused: input.embeddingReused,
    }
  );

  if (error) throw error;
  return data === true;
}

export async function recordResponseCacheMiss(
  questionHash: string,
  requestType: string
): Promise<void> {
  const { error } = await createSupabaseAdminClient().rpc(
    "record_response_cache_miss",
    {
      p_question_hash: questionHash,
      p_request_type: requestType,
    }
  );

  if (error) throw error;
}

export async function storeResponseCacheAnswer(input: {
  questionHash: string;
  questionText: string;
  embedding: number[];
  answerText: string;
  modelUsed: string | null;
  requestType: string;
  expiresAt: string | null;
  metadata: CacheQuestionMetadata;
}): Promise<string> {
  const { data, error } = await createSupabaseAdminClient().rpc(
    "store_response_cache_answer",
    {
      p_question_hash: input.questionHash,
      p_question_text: input.questionText,
      p_embedding: input.embedding,
      p_answer_text: input.answerText,
      p_model_used: input.modelUsed,
      p_request_type: input.requestType,
      p_expires_at: input.expiresAt,
      p_intent_category: input.metadata.intentCategory,
      p_subject: input.metadata.subject,
      p_topic: input.metadata.topic,
    }
  );

  if (error) throw error;
  if (typeof data !== "string") {
    throw new Error("The response-cache answer was not persisted.");
  }
  return data;
}

export async function getResponseCacheAnalytics(): Promise<Record<string, unknown>> {
  const { data, error } = await createSupabaseAdminClient().rpc(
    "get_response_cache_analytics"
  );

  if (error) throw error;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Response-cache analytics returned an invalid result.");
  }
  return data as Record<string, unknown>;
}

export async function updateResponseCacheAnswer(input: {
  cacheId: string;
  status: CacheAnswerStatus;
  answerText?: string;
  expiresAt?: string | null;
}): Promise<boolean> {
  const { data, error } = await createSupabaseAdminClient().rpc(
    "update_response_cache_answer",
    {
      p_cache_id: input.cacheId,
      p_status: input.status,
      p_answer_text: input.answerText ?? null,
      p_expires_at: input.expiresAt ?? null,
      p_update_answer: input.answerText !== undefined,
      p_update_expiry: input.expiresAt !== undefined,
    }
  );

  if (error) throw error;
  return typeof data === "string";
}

export async function deleteResponseCacheEntry(cacheId?: string): Promise<void> {
  let query = createSupabaseAdminClient()
    .from("ai_response_cache")
    .delete();

  if (cacheId) query = query.eq("id", cacheId);
  else query = query.neq("id", "00000000-0000-0000-0000-000000000000");

  const { error } = await query;
  if (error) throw error;
}

export async function recordResponseCacheFeedback(input: {
  cacheId: string;
  userId: string;
  rating: -1 | 1;
}): Promise<boolean> {
  const { data, error } = await createSupabaseAdminClient().rpc(
    "record_response_cache_feedback",
    {
      p_cache_id: input.cacheId,
      p_user_id: input.userId,
      p_rating: input.rating,
    }
  );

  if (error) throw error;
  return data === true;
}
