import { describe, expect, it } from "vitest";

import { BankAccountSchema } from "./index";

const issues = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
	result.error?.issues.map((issue) => issue.message) ?? [];

describe("BankAccountSchema.Form", () => {
	const valid = {
		clabe: "012180015826225713",
		holderName: "DIF Coyoacán",
		alias: "Cuenta del taller",
	};

	it("takes a complete form and trims the text fields", () => {
		expect(BankAccountSchema.Form.parse(valid)).toEqual(valid);
		expect(
			BankAccountSchema.Form.parse({
				...valid,
				clabe: " 0121 8001 5826 2257 13 ",
				holderName: " DIF ",
			})
		).toEqual({ ...valid, clabe: "0121 8001 5826 2257 13", holderName: "DIF" });
	});

	it("asks for each field in plain words, one message at a time", () => {
		const refused = (change: Partial<typeof valid>) =>
			issues(BankAccountSchema.Form.safeParse({ ...valid, ...change }));

		expect(refused({ clabe: "" })).toEqual(["Escribe la CLABE."]);
		expect(refused({ clabe: "012180015826225714" })).toEqual([
			"Revisa la CLABE: son 18 dígitos y el último no coincide.",
		]);
		expect(refused({ clabe: "123" })).toEqual([
			"Revisa la CLABE: son 18 dígitos y el último no coincide.",
		]);
		expect(refused({ holderName: "  " })).toEqual(["Escribe el nombre del titular."]);
		expect(refused({ alias: "x".repeat(41) })).toEqual(["Escríbelo más corto, hasta 40 letras."]);
	});
});

describe("BankAccountSchema.BankAccount", () => {
	it("reads an active account and treats null fields as missing", () => {
		expect(
			BankAccountSchema.BankAccount.parse({
				hasAccount: true,
				clabeLast4: "5713",
				holderName: "DIF Coyoacán",
				status: "ACTIVE",
				errorMessage: null,
			})
		).toEqual({
			hasAccount: true,
			clabeLast4: "5713",
			holderName: "DIF Coyoacán",
			status: "ACTIVE",
			errorMessage: undefined,
		});
	});

	it("reads an account that does not exist yet", () => {
		expect(
			BankAccountSchema.BankAccount.parse({
				hasAccount: false,
				clabeLast4: null,
				holderName: null,
				status: null,
				errorMessage: null,
			})
		).toEqual({
			hasAccount: false,
			clabeLast4: undefined,
			holderName: undefined,
			status: undefined,
			errorMessage: undefined,
		});
	});

	it("refuses an unknown status", () => {
		expect(
			BankAccountSchema.BankAccount.safeParse({ hasAccount: true, status: "LISTA" }).success
		).toBe(false);
	});
});
