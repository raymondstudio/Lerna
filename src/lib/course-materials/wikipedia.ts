const WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php";
const MAX_RESULTS = 4;
const MAX_EXTRACT_CHARS = 4_000;
const STOP_WORDS = new Set([
  "about", "account", "access", "address", "after", "again", "also", "and", "are", "because", "been", "before",
  "being", "between", "both", "could", "describe", "does", "explain", "from",
  "code", "email", "give", "have", "into", "key", "make", "me", "more", "most",
  "name", "password", "personal", "phone", "private", "secret", "that", "their",
  "there", "these", "this", "through", "token", "using", "what", "when", "where",
  "which", "with", "would",
]);

export type OpenSourceReference = {
  id: string;
  type: "wikipedia";
  title: string;
  url: string;
  license: "CC BY-SA 4.0";
  revisionId: number;
  accessedAt: string;
};

export type OpenSourceEvidence = {
  source: OpenSourceReference;
  excerpt: string;
};

type SearchResponse = {
  query?: {
    search?: Array<{ pageid?: number; title?: string }>;
  };
};

type PagesResponse = {
  query?: {
    pages?: Array<{
      pageid?: number;
      title?: string;
      extract?: string;
      revisions?: Array<{ revid?: number }>;
    }>;
  };
};

export class OpenSourceResearchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OpenSourceResearchError";
  }
}

function publicSearchQuery(questions: string[]) {
  const searchText = questions.join(" ")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, " ")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, " ")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, " ");
  const words = searchText
    .toLocaleLowerCase()
    .match(/[\p{L}]{3,}/gu) ?? [];
  const unique = [...new Set(words.filter((word) => !STOP_WORDS.has(word)))].slice(0, 18);
  if (unique.length < 2) {
    throw new OpenSourceResearchError("The uploaded questions do not include enough topic details to research this subject.");
  }
  return unique.join(" ");
}

async function fetchWikiJson<T>(params: URLSearchParams): Promise<T> {
  const url = new URL(WIKIPEDIA_API);
  url.search = params.toString();
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "LernaCourseMaterials/1.0 (https://www.uselerna.app)",
      },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
      redirect: "error",
    });
  } catch {
    throw new OpenSourceResearchError("Open educational references could not be reached. Retry shortly.");
  }
  if (!response.ok) {
    throw new OpenSourceResearchError("Open educational references are temporarily unavailable.");
  }
  try {
    return await response.json() as T;
  } catch {
    throw new OpenSourceResearchError("Open educational references returned an unreadable response.");
  }
}

export async function searchOpenReferences(questions: string[]): Promise<OpenSourceEvidence[]> {
  const searchParams = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    list: "search",
    srnamespace: "0",
    srlimit: String(MAX_RESULTS),
    srsearch: publicSearchQuery(questions),
  });
  const searchResult = await fetchWikiJson<SearchResponse>(searchParams);
  const pageIds = [...new Set((searchResult.query?.search ?? [])
    .map((item) => item.pageid)
    .filter((id): id is number => Number.isSafeInteger(id) && Number(id) > 0))];
  if (!pageIds.length) return [];

  const pageParams = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "extracts|revisions",
    exchars: String(MAX_EXTRACT_CHARS),
    explaintext: "1",
    rvprop: "ids",
    rvlimit: "1",
    pageids: pageIds.join("|"),
  });
  const pageResult = await fetchWikiJson<PagesResponse>(pageParams);
  const accessedAt = new Date().toISOString();
  const pages = (pageResult.query?.pages ?? [])
    .filter((page) =>
      Number.isSafeInteger(page.pageid) &&
      Number.isSafeInteger(page.revisions?.[0]?.revid) &&
      typeof page.title === "string" &&
      typeof page.extract === "string" &&
      page.extract.trim().length >= 300
    )
    .slice(0, MAX_RESULTS);

  return pages.map((page, index) => {
    const pageId = Number(page.pageid);
    const revisionId = Number(page.revisions?.[0]?.revid);
    const title = page.title!.replace(/\s+/g, " ").trim();
    return {
      source: {
        id: `W${index + 1}`,
        type: "wikipedia",
        title,
        url: `https://en.wikipedia.org/w/index.php?curid=${pageId}&oldid=${revisionId}`,
        license: "CC BY-SA 4.0",
        revisionId,
        accessedAt,
      },
      excerpt: page.extract!.trim().slice(0, MAX_EXTRACT_CHARS),
    };
  });
}
