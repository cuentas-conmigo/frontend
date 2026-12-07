import { describe, expect, it } from "vitest";

import { isValidClabe, maskClabe, normalizeClabe } from "./clabe";

/** CLABE of Pey's public test account, from their documentation. */
const clabePey = "012180015826225713";

describe("isValidClabe", () => {
	it("accepts a valid CLABE, ignoring spaces and dashes", () => {
		expect(isValidClabe(clabePey)).toBe(true);
		expect(isValidClabe("0121 8001 5826 2257 13")).toBe(true);
		expect(isValidClabe("0021-8000-0000-1234-52")).toBe(true);
	});

	it("refuses a short CLABE and a wrong check digit", () => {
		expect(isValidClabe("01218001582622571")).toBe(false);
		expect(isValidClabe("012180015826225714")).toBe(false);
		expect(isValidClabe("")).toBe(false);
	});

	it("passes a made-up CLABE: the check digit only catches typos", () => {
		expect(isValidClabe("000000000000000000")).toBe(true);
	});
});

describe("normalizeClabe and maskClabe", () => {
	it("keeps only the digits", () => {
		expect(normalizeClabe("0121 8001-5826 2257 13")).toBe(clabePey);
	});

	it("shows only the last 4 digits", () => {
		expect(maskClabe(clabePey)).toBe("•••• 5713");
		expect(maskClabe("")).toBe("••••");
	});
});
