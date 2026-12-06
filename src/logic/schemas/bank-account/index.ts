import { z } from "zod/mini";
import { messages } from "~messages";
import { isValidClabe } from "~utils/clabe";

import { optional } from "../common";

const copy = messages.bankAccount;

/** The bank account the instructor's CoDi charges go to. */
export const BankAccountSchema = {
	/** The form on "¿Dónde llega el dinero?"; the backend checks the same rules. */
	Form: z.object({
		// The second refine skips empty values so a blank field reports only
		// `missingClabe`, not both messages at once.
		clabe: z.string().check(
			z.trim(),
			z.minLength(1, copy.missingClabe),
			z.refine((value) => value.length === 0 || isValidClabe(value), copy.invalidClabe)
		),
		holderName: z
			.string()
			.check(z.trim(), z.minLength(1, copy.missingHolder), z.maxLength(80, copy.tooLong)),
		alias: z.string().check(z.trim(), z.maxLength(40, copy.aliasTooLong)),
	}),
	/** What `GET /v1/cuenta/clabe` returns; the full CLABE never leaves the backend. */
	BankAccount: z.object({
		hasAccount: z.boolean(),
		clabeLast4: optional(z.string()),
		holderName: optional(z.string()),
		status: optional(z.enum(["PENDING", "PROCESSING", "ACTIVE", "ERROR"])),
		errorMessage: optional(z.string()),
	}),
};
