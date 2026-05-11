import { describe, expect, it } from "vitest";
import { makeJWT, validateJWT } from "./auth.js";

const SECRET = "test-secret";

describe("makeJWT / validateJWT", () => {
	it("round-trips a userID", () => {
		const token = makeJWT("user-123", 60, SECRET);
		const sub = validateJWT(token, SECRET);
		expect(sub).toBe("user-123");
	});

	it("rejects a token signed with the wrong secret", () => {
		const token = makeJWT("user-123", 60, SECRET);
		expect(() => validateJWT(token, "wrong-secret")).toThrow();
	});

	it("rejects an expired token", async () => {
		const token = makeJWT("user-123", -1, SECRET);
		expect(() => validateJWT(token, SECRET)).toThrow();
	});
});
