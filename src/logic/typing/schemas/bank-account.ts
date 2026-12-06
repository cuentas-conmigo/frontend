import type { input as ZodInput, output as ZodOutput } from "zod/mini";
import type { BankAccountSchema } from "~schemas/bank-account";

export type BankAccountFormShape = typeof BankAccountSchema.Form;
export type BankAccountFormValues = ZodOutput<BankAccountFormShape>;
export type BankAccountFormInput = ZodInput<BankAccountFormShape>;

export type BankAccountShape = typeof BankAccountSchema.BankAccount;
/** The instructor's bank account for CoDi charges, as the backend reports it. */
export type BankAccountValues = ZodOutput<BankAccountShape>;
export type BankAccount = BankAccountValues;

/** What the app sends to save the bank account; the CLABE goes as 18 digits. */
export interface SaveBankAccount {
	clabe: string;
	holderName: string;
	alias?: string;
}
