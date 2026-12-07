/** CLABE: 18 dígitos con dígito verificador de Banxico (pesos 3-7-1). */

/** Only the digits, so spaces or dashes typed by hand do not matter. */
export function normalizeClabe(value: string): string {
	return value.replace(/\D/g, "");
}

/**
 * Checks a CLABE: 18 digits and Banxico's check digit. The check digit only catches
 * typos: a made-up CLABE can pass it (for example, all zeroes do). What proves the
 * account exists is Pey registering it with Banxico, not this check.
 */
export function isValidClabe(value: string): boolean {
	const digits = normalizeClabe(value);
	if (digits.length !== 18) return false;
	const weights = [3, 7, 1];
	const sum = [...digits.slice(0, 17)].reduce(
		(total, digit, index) => total + Number(digit) * (weights[index % 3] ?? 0),
		0
	);
	return (10 - (sum % 10)) % 10 === Number(digits[17]);
}

/** The only part of the CLABE the app ever shows: its last 4 digits. */
export function maskClabe(value: string): string {
	const digits = normalizeClabe(value);
	return digits.length >= 4 ? `•••• ${digits.slice(-4)}` : "••••";
}
