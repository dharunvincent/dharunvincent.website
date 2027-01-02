// Clear requests for advice. These win even when Dharun is named, for example
// "What career advice would Dharun give?".
// "should i" was deliberately dropped: it's part of the spec's own section 9
// GENERAL acceptance test ("What should I do to become a Product Manager?"),
// so keeping it made that test always misroute to ADVICE.
const ADVICE_REQUESTS = [/\bhelp me\b/i, /\badvice\b/i];

// Life topics. Checked only AFTER the "is this about Dharun?" checks, because
// "Tell me about Dharun's career" is a question about him, not a request for
// advice. Whole words only, so "product lifecycle" does not count as "life".
const ADVICE_TOPICS = [
  /\brelationships?\b/i,
  /\bcareers?\b/i,
  /\blife\b/i,
  /\bvirtues?\b/i,
  /\bstruggling\b/i,
  /\bconfused about my\b/i,
];

const PORTFOLIO_PATTERNS = [
  /\bdharun\b/i,
  /\byou(r)?\s+(work|skills?|projects?|experience|career|background)\b/i,
  /\bthis site\b/i,
  /\b(he|his|him)\b/i,
  /\bhire\b/i,
  /\bresume\b/i,
  /\bblog\b/i,
];

// Named projects, features, and companies from knowledge/*.md that a visitor
// might ask about without mentioning Dharun by name. When a project is added to
// the knowledge files, add its name here too.
const PORTFOLIO_ENTITIES = [
  "r21",
  "offline download",
  "upi autopay",
  "ottplay",
  "uncle john",
  "experience bank",
  "hbo max",
  "discovery+",
  "warner bros",
  "robosoft",
  "ai sidekick",
  "software factory",
  "recommendation engine",
  "screwdriver",
  // His background before product work.
  "civil engineer",
];

// Order matters:
// 1. Quick-reply buttons send mode: "advice" explicitly, so trust it.
// 2. A clear request for advice.
// 3. Anything about Dharun (by name, "he/his/him", or a known project).
// 4. A life topic with no mention of Dharun.
// 5. Everything else is general. A wrong guess here is safe: chat.js sends
//    Dharun's notes in every mode, and the prompt tells the bot to use them
//    whenever the question turns out to be about him.
export function routeMessage(message, explicitMode) {
  if (explicitMode === "advice") return "advice";

  const lower = message.toLowerCase();

  if (ADVICE_REQUESTS.some((re) => re.test(message))) return "advice";
  if (PORTFOLIO_PATTERNS.some((re) => re.test(message))) return "portfolio";
  if (PORTFOLIO_ENTITIES.some((e) => lower.includes(e))) return "portfolio";
  if (ADVICE_TOPICS.some((re) => re.test(message))) return "advice";

  return "general";
}
