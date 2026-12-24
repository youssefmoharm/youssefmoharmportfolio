import test from "node:test";
import assert from "node:assert/strict";
import { analyse, EXAMPLES } from "../src/lib/newsSignals.js";
import { attend, tokenize, HEADS } from "../src/lib/attention.js";
import { searchAnswer } from "../src/lib/knowledge.js";

test("clickbait scores higher than wire copy", () => {
  const score = (id) => analyse(EXAMPLES.find((e) => e.id === id).text).score;
  assert.ok(score("bait") > score("wire"));
});

test("text that is too short is not scored", () => {
  assert.equal(analyse(""), null);
  assert.equal(analyse("hi"), null);
});

test("attention rows sum to 1 for every head", () => {
  const tokens = tokenize("The cat sat on the mat.");
  const heads = attend(tokens);
  assert.equal(heads.length, HEADS.length);
  for (const head of heads) {
    for (const row of head) assert.ok(Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  }
});

test("keyword search finds the matching project", () => {
  const [top] = searchAnswer("text-to-sql platform");
  assert.match(top.title, /Text-to-SQL/);
  assert.deepEqual(searchAnswer("the of and"), []);
});
