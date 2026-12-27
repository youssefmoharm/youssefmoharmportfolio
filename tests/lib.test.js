import test from "node:test";
import assert from "node:assert/strict";
import { analyse, EXAMPLES } from "../src/lib/newsSignals.js";
import { colour } from "../src/lib/codeIntro.js";
import { attend, tokenize, HEADS } from "../src/lib/attention.js";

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

test("the loading screen's code keeps every character when it is coloured", () => {
  const line = '    if "--" in sql: raise UnsafeSQL("no")  # why';
  const cells = colour(line);
  assert.equal(cells.map((c) => c.ch).join(""), line);
  assert.equal(cells[line.indexOf("raise")].tone, 1);
  assert.equal(cells[line.indexOf("--")].tone, 2);
  assert.equal(cells[line.indexOf("sql")].tone, 0);
  assert.equal(cells.at(-1).tone, 2);
});
