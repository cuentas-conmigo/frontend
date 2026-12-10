import { z } from "zod/mini";
import { messages } from "~messages";

import { CommonSchema, optional } from "../common";
import { StudentSchema } from "../students";

/** A workshop, its roster and the people asking for a place. */
export const WorkshopSchema = {
	Workshop: z.object({
		id: z.string(),
		name: z.string(),
		instructor: z.string(),
		schedule: z.string(),
		monthlyFee: z.number(),
		/** Annual inscription in MXN; 0 means the workshop charges none. */
		enrollmentFee: optional(z.number()),
		capacity: z.number(),
	}),
	/** "Cuotas del taller": both fees as typed; the backend checks the same ranges. */
	Fees: z.object({
		monthlyFee: z
			.string()
			.check(
				z.refine((value) => /^\d+$/.test(value) && Number(value) > 0, messages.signUp.invalidFee)
			),
		enrollmentFee: z
			.string()
			.check(z.refine((value) => /^\d+$/.test(value), messages.signUp.invalidEnrollmentFee)),
	}),
	RosterEntry: z.object({ student: StudentSchema.Profile, status: CommonSchema.PaymentStatus }),
	ReviewEntry: z.object({
		student: StudentSchema.Profile,
		status: z.enum(["pending", "waitlist"]),
	}),
	Code: z.object({ code: z.string() }),
};
