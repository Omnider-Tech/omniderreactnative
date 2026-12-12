import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { OmniderClient } from "../dist/index.js";
import { loadEnv } from "./load-env.js";

loadEnv();

const token = process.env.OMNIDER_API_TOKEN || "";
const baseUri = process.env.OMNIDER_BASE_URI || "";
const skip = !token || !baseUri;

describe("contacts integration", { skip }, () => {
  it("lists contacts against live API", async () => {
    const client = new OmniderClient(token, { baseUri });
    const response = await client.contacts.list({ page: 1 });
    assert.equal(response.success, true);
    assert.ok(Array.isArray(response.data));
  });
});
