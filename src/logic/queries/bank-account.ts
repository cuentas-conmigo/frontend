import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "~services/api";

import type { SaveBankAccount } from "~typing/schemas/bank-account";

import { keys } from "./keys";

/** The instructor's bank account for CoDi charges, if they saved one. */
export function useBankAccount() {
	return useQuery({ queryKey: keys.bankAccount(), queryFn: () => api.getBankAccount() });
}

/** Saves the CLABE and refreshes the account screen with the new status. */
export function useSaveBankAccount() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (input: SaveBankAccount) => api.saveBankAccount(input),
		onSuccess: (account) => client.setQueryData(keys.bankAccount(), account),
	});
}
