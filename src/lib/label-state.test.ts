import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { labelStateName, normalizeLabelState, parseLabelState, parseLabelStateUpdate } from "./label-state";

describe("label state", () => {
  it("parses slugs and codes", () => {
    assert.equal(parseLabelState("nj"), "NJ");
    assert.equal(parseLabelState("PA"), "PA");
    assert.equal(parseLabelState("ny"), null);
    assert.equal(parseLabelState(undefined), null);
  });
  it("treats unknown values as not confirmed", () => {
    assert.equal(normalizeLabelState(null), null);
    assert.equal(normalizeLabelState("Unknown"), null);
  });
  it("names states", () => {
    assert.equal(labelStateName("PA"), "Pennsylvania");
    assert.equal(labelStateName(null), null);
  });
  it("accepts owner picker values and clears not confirmed", () => {
    assert.deepEqual(parseLabelStateUpdate("NJ"), { ok: true, labelState: "NJ" });
    assert.deepEqual(parseLabelStateUpdate("pa"), { ok: true, labelState: "PA" });
    assert.deepEqual(parseLabelStateUpdate(""), { ok: true, labelState: null });
    assert.deepEqual(parseLabelStateUpdate(null), { ok: true, labelState: null });
    assert.deepEqual(parseLabelStateUpdate("Not confirmed"), { ok: true, labelState: null });
  });
  it("rejects unknown owner picker values", () => {
    const result = parseLabelStateUpdate("NY");
    assert.equal(result.ok, false);
  });
});
