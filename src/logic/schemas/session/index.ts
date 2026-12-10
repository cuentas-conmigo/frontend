import { z } from "zod/mini";
import { messages } from "~messages";

import { optional } from "../common";

const copy = messages.signIn;
const signUp = messages.signUp;

const required = (missing: string) =>
	z.string().check(z.trim(), z.minLength(1, missing), z.maxLength(80, signUp.tooLong));

/** Sign-in form and the session the backend returns for it. */
export const SessionSchema = {
	Signin: z.object({
		usuario: z.string().check(z.trim(), z.minLength(1, copy.missingName)),
		clave: z.string().check(z.minLength(1, copy.missingPassword)),
	}),
	/** The app's sign-up form; the backend checks the same rules. */
	Signup: z.object({
		name: required(signUp.missingName),
		trade: required(signUp.missingTrade),
		workshop: required(signUp.missingWorkshop),
		monthlyFee: z
			.string()
			.check(z.refine((value) => /^\d+$/.test(value) && Number(value) > 0, signUp.invalidFee)),
		enrollmentFee: z
			.string()
			.check(z.refine((value) => /^\d+$/.test(value), signUp.invalidEnrollmentFee)),
		usuario: z.string().check(
			z.trim(),
			z.refine((value) => /^[\p{L}\p{N}]{3,30}$/u.test(value), signUp.usernameRule)
		),
		clave: z
			.string()
			.check(
				z.refine(
					(value) => value.trim().length >= 6 && value.trim().length <= 100,
					signUp.passwordRule
				)
			),
	}),
	Session: z.object({
		name: z.string(),
		role: z.enum(["instructor", "student"]),
		workshopId: optional(z.string()),
		studentId: optional(z.string()),
	}),
};
