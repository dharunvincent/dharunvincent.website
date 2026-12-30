// Checks which notes the bot opens for each kind of question.
// Run from chatbot-worker/ with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { routeMessage } from "../src/router.js";
import { removePlaceholders } from "../src/rag.js";

const EXPECTED_MODES = {
  portfolio: [
    "What's his experience in streaming and OTT?",
    "What has he actually shipped, not just worked on?",
    "Can he code, or is he purely product?",
    "How does he use AI in his work?",
    "Why did a civil engineer move into product?",
    "Is he open to new roles, and where?",
    "Tell me about Dharun's career",
    "Why did he change careers?",
    "Tell me about your background",
    "How can I contact him?",
    "What is Screwdriver?",
    "What is the Software Factory?",
    "How many markets is Offline Downloads in?",
    "What is Dharun's current role?",
  ],
  advice: [
    "help me",
    "What career advice would Dharun give?",
    "I'm struggling at work",
    "How do I fix my relationship?",
    "I'm confused about my career",
  ],
  general: [
    "hello",
    "What should I do to become a Product Manager?",
    "Best way to learn React?",
    "What is a product lifecycle?",
  ],
};

for (const [mode, questions] of Object.entries(EXPECTED_MODES)) {
  for (const question of questions) {
    test(`${mode}: ${question}`, () => assert.equal(routeMessage(question), mode));
  }
}

test("quick reply buttons always open advice", () => {
  assert.equal(routeMessage("Career", "advice"), "advice");
});

test("template advice is removed and real advice is kept", () => {
  const mixed = "# Career Advice\n\n## On burnout\nPLACEHOLDER: later.\n\n## On focus\nPick one thing.";
  assert.equal(removePlaceholders(mixed), "## On focus\nPick one thing.");
});

test("text without placeholders is left alone", () => {
  const real = "Q: How do you rest?\nDharun's answer: I take walks.";
  assert.equal(removePlaceholders(real), real);
});
