import { createContext, useContext, useState } from "react";
import { api } from "~services/api";

import type { ReactNode } from "react";
import type { Credentials, NewAccount, Session } from "~typing/students";

interface SessionValue {
	session: Session | null;
	signIn: (credentials: Credentials) => Promise<Session>;
	signUp: (input: NewAccount) => Promise<Session>;
	signOut: () => void;
	/** Deletes the account on the backend, then signs out. */
	deleteAccount: () => Promise<void>;
}

const SessionContext = createContext<SessionValue>({
	session: null,
	signIn: () => Promise.reject(new Error("SessionProvider is missing")),
	signUp: () => Promise.reject(new Error("SessionProvider is missing")),
	signOut: () => undefined,
	deleteAccount: () => Promise.reject(new Error("SessionProvider is missing")),
});

/** The signed-in tallerista or student; the login is checked by the backend. */
export function SessionProvider({
	children,
	initial = null,
}: {
	children: ReactNode;
	initial?: Session | null;
}) {
	const [session, setSession] = useState<Session | null>(initial);

	const signIn = async (credentials: Credentials) => {
		const next = await api.signIn(credentials);
		setSession(next);
		return next;
	};

	const signUp = async (input: NewAccount) => {
		const next = await api.signUp(input);
		setSession(next);
		return next;
	};

	const signOut = () => {
		api.signOut();
		setSession(null);
	};

	const deleteAccount = async () => {
		await api.deleteAccount();
		setSession(null);
	};

	return (
		<SessionContext value={{ session, signIn, signUp, signOut, deleteAccount }}>
			{children}
		</SessionContext>
	);
}

export function useSession(): SessionValue {
	return useContext(SessionContext);
}

/** Workshop of the signed-in instructor; empty outside the instructor screens. */
export function useWorkshopId(): string {
	return useSession().session?.workshopId ?? "";
}

/** Profile of the signed-in student; empty outside the student screens. */
export function useStudentId(): string {
	return useSession().session?.studentId ?? "";
}
