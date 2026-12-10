import type { ChargeOption, Payment, StartPayment } from "~typing/charges";
import type { BankAccount, SaveBankAccount } from "~typing/schemas/bank-account";
import type { CardWorkshopValues } from "~typing/schemas/card";
import type {
	Credentials,
	NewAccount,
	NewStudent,
	ReviewEntry,
	RosterEntry,
	Session,
	StudentProfile,
	Workshop,
	WorkshopFees,
} from "~typing/students";

/** A workshop on a student's card with its charges, newest first. */
export type CardWorkshop = CardWorkshopValues;

/** Everything the app asks the backend; the Actix API will implement the same contract. */
export interface Api {
	/** Checks the login; later calls carry it until `signOut`. */
	signIn(credentials: Credentials): Promise<Session>;
	signOut(): void;
	/** Creates an instructor account with its first workshop and signs in with it. */
	signUp(input: NewAccount): Promise<Session>;
	/** Deletes the signed-in account and everything tied to it, then signs out. */
	deleteAccount(): Promise<void>;
	/** The bank account this instructor's CoDi charges go to; `hasAccount` is false when none is saved. */
	getBankAccount(): Promise<BankAccount>;
	/** Saves the CLABE and registers it with Pey; returns the account with its status. */
	saveBankAccount(input: SaveBankAccount): Promise<BankAccount>;
	getWorkshop(workshopId: string): Promise<Workshop>;
	/** Sets the workshop's monthly fee and annual inscription; returns the workshop with them. */
	updateFees(workshopId: string, fees: WorkshopFees): Promise<Workshop>;
	getRoster(workshopId: string): Promise<RosterEntry[]>;
	getStudent(studentId: string): Promise<StudentProfile>;
	/** With `studentId`, each option says whether that student already paid it. */
	getChargeOptions(workshopId: string, studentId?: string): Promise<ChargeOption[]>;
	startPayment(input: StartPayment): Promise<Payment>;
	getPayment(paymentId: string): Promise<Payment>;
	getCard(studentId: string): Promise<CardWorkshop[]>;
	getReviewList(workshopId: string): Promise<ReviewEntry[]>;
	approve(workshopId: string, studentId: string): Promise<void>;
	release(workshopId: string, studentId: string): Promise<void>;
	addStudent(workshopId: string, input: NewStudent): Promise<StudentProfile>;
	getEnrollmentCode(workshopId: string): Promise<string>;
	rotateEnrollmentCode(workshopId: string): Promise<string>;
	joinWorkshop(studentId: string, code: string): Promise<Workshop>;
	/** Deletes the photo and its consent record. */
	removePhoto(studentId: string): Promise<StudentProfile>;
}

/** A failure the screen can explain in plain words. */
export class ApiError extends Error {
	constructor(
		readonly code:
			| "unauthorized"
			| "not-found"
			| "duplicate-phone"
			| "invalid-code"
			| "already-joined"
			| "charges-not-approved"
			| "clabe-missing"
			| "already-paid"
			| "username-taken",
		message: string
	) {
		super(message);
		this.name = "ApiError";
	}
}
