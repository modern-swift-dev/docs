import assert from "node:assert/strict";
import { test } from "node:test";
import { recordOf } from "./search.ts";

const text = (value: string) => [{ type: "text", text: value }];
const symbol = (title: string, extra = {}) => ({
  identifier: { url: `doc://Kit/${title}` },
  metadata: { title, role: "symbol", roleHeading: "Instance Method", ...extra },
  hierarchy: { paths: [["doc://Kit", "doc://Kit/Limiter"]] },
  abstract: text("Waits for a token."),
  references: { "doc://Kit": { title: "Kit" }, "doc://Kit/Limiter": { title: "Limiter" } },
});

test("a member shows its type once", () => {
  assert.equal(recordOf(symbol("acquire()"))?.title, "Limiter.acquire()");
  assert.equal(recordOf(symbol("Limiter.Mode"))?.title, "Limiter.Mode");
});

test("an article is found by its text, code, and linked names", () => {
  const record = recordOf({ ...symbol("Limits"), metadata: { title: "Limits", role: "article", roleHeading: "Article" }, primaryContentSections: [{ kind: "content", content: [
    { type: "paragraph", inlineContent: [...text("Use"), { type: "reference", identifier: "doc://Kit/Limiter" }, { type: "codeVoice", code: "acquire()" }] },
    { type: "codeListing", syntax: "swift", code: ["let a = 1", "let b = 2"] },
  ] }] });
  assert.deepEqual(record, { title: "Limits", kind: "Article", content: "Limits Waits for a token. Use Limiter acquire() let a = 1 let b = 2" });
});

test("inherited members and generated groups are left out", () => {
  assert.equal(recordOf(symbol("padding(_:)", { externalID: "s:7SwiftUI4ViewP::SYNTHESIZED::s:3Kit" })), undefined);
  assert.equal(recordOf(symbol("Equatable Implementations", { role: "collectionGroup" })), undefined);
});
