import { describe, expect, it } from "vitest";

import { SessionSchema } from "./index";

const issues = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
	result.error?.issues.map((issue) => issue.message) ?? [];

describe("SessionSchema.Signin", () => {
	it("takes a login and trims the user", () => {
		expect(SessionSchema.Signin.parse({ usuario: " maria ", clave: "secreta" })).toEqual({
			usuario: "maria",
			clave: "secreta",
		});
	});

	it("asks for both fields in plain words", () => {
		expect(issues(SessionSchema.Signin.safeParse({ usuario: "  ", clave: "" }))).toEqual([
			"Escribe tu usuario.",
			"Escribe tu contraseña.",
		]);
	});
});

describe("SessionSchema.Session", () => {
	it("reads an instructor session and treats null ids as missing", () => {
		expect(
			SessionSchema.Session.parse({
				name: "María",
				role: "instructor",
				workshopId: "5",
				studentId: null,
			})
		).toEqual({ name: "María", role: "instructor", workshopId: "5", studentId: undefined });
	});

	it("refuses an unknown role", () => {
		expect(SessionSchema.Session.safeParse({ name: "María", role: "admin" }).success).toBe(false);
	});
});

describe("SessionSchema.Signup", () => {
	const valid = {
		name: " Lupe Hernández ",
		trade: "cerámica",
		workshop: "Taller de barro",
		monthlyFee: "150",
		enrollmentFee: "0",
		usuario: " lupita ",
		clave: "barro-2026",
	};

	it("takes a complete sign-up and trims the text fields", () => {
		expect(SessionSchema.Signup.parse(valid)).toEqual({
			...valid,
			name: "Lupe Hernández",
			usuario: "lupita",
		});
	});

	it("follows the backend's username and password rules", () => {
		const refused = (change: Partial<typeof valid>) =>
			issues(SessionSchema.Signup.safeParse({ ...valid, ...change }));

		expect(refused({ usuario: "lupe h" })).toEqual([
			"Usa de 3 a 30 letras o números, sin espacios.",
		]);
		expect(refused({ usuario: "lu" })).toEqual(["Usa de 3 a 30 letras o números, sin espacios."]);
		expect(refused({ usuario: "Begoña" })).toEqual([]);
		expect(refused({ clave: "12345" })).toEqual(["Usa de 6 a 100 caracteres."]);
		expect(refused({ monthlyFee: "0" })).toEqual(["Escribe una cuota mayor a cero."]);
		expect(refused({ enrollmentFee: "" })).toEqual([
			"Escribe la inscripción en pesos, o 0 si no cobras.",
		]);
		expect(refused({ enrollmentFee: "200" })).toEqual([]);
		expect(refused({ workshop: "x".repeat(81) })).toEqual([
			"Escríbelo más corto, hasta 80 letras.",
		]);
	});
});
