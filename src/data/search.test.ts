import assert from "node:assert/strict";
import { test } from "node:test";
import { exactFirst } from "./search.ts";

test("exact names come before longer ones, and the rest keeps its order", () => {
  const results = ["RestClientProtocol", "RestClient.apiKey()", "RoundTrip.RestClient", "RestClient"].map((title) => ({ url: "", excerpt: "", meta: { title, module: "", kind: "" } }));
  assert.deepEqual(exactFirst(results, "restclient").map(({ meta }) => meta.title), ["RestClient", "RoundTrip.RestClient", "RestClientProtocol", "RestClient.apiKey()"]);
});
