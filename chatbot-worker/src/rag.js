const SCORE_THRESHOLD = 0.55;
const TOP_K = 5;
const TOPICS = ["career", "relationship", "virtue"];

// The life-advice files ship as templates until Dharun writes them. This keeps
// only real advice: it drops any paragraph still marked PLACEHOLDER, and any
// paragraph that is just headings, since a title alone is not advice.
// Returns "" when nothing real is left.
export function removePlaceholders(text) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph && !paragraph.includes("PLACEHOLDER"))
    .filter((paragraph) => !paragraph.split("\n").every((line) => line.startsWith("#")))
    .join("\n\n");
}

function detectTopic(message) {
  const lower = message.toLowerCase();
  return TOPICS.find((topic) => lower.includes(topic)) || null;
}

// Embeds the query, searches Vectorize, keeps score > 0.55, and always
// includes chunks from the matching life-advice/<topic> file when the
// visitor's message names a quick-reply topic (career/relationship/virtue) —
// even if those chunks didn't make the similarity cut.
export async function getAdviceContext(env, message) {
  const embedResp = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
    text: [message],
  });
  const vector = embedResp.data?.[0];
  if (!vector) return "";

  const results = await env.VECTORIZE.query(vector, {
    topK: TOP_K,
    returnMetadata: "all",
  });

  const matches = (results.matches || []).filter((m) => m.score > SCORE_THRESHOLD);

  const topic = detectTopic(message);
  if (topic) {
    const prefix = `life-advice/${topic}`;
    const alreadyIncluded = new Set(matches.map((m) => m.id));
    // Vectorize has no native "starts with" filter, so pull a wider window
    // of the same query and filter client-side to guarantee topic chunks
    // are included even if they didn't clear the similarity threshold.
    const wideResults = await env.VECTORIZE.query(vector, {
      topK: 20,
      returnMetadata: "all",
    });
    for (const m of wideResults.matches || []) {
      if (
        !alreadyIncluded.has(m.id) &&
        typeof m.metadata?.source === "string" &&
        m.metadata.source.startsWith(prefix)
      ) {
        matches.push(m);
        alreadyIncluded.add(m.id);
      }
    }
  }

  return matches
    .map((m) => removePlaceholders(m.metadata?.text || ""))
    .filter(Boolean)
    // Cost guardrail: never send more than 5 chunks to Claude. Applied after
    // the filter so templates can't push out real advice.
    .slice(0, TOP_K)
    .join("\n\n---\n\n");
}
