import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { labelStateName, normalizeLabelState, parseLabelState } from "./label-state";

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
});
