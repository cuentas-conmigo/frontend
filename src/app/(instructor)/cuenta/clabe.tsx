import { useRouter } from "expo-router";
import { messages } from "~messages";
import { useFeedback } from "~services/feedback";
import { useFlowNavigation } from "~services/navigation";
import { Notice } from "~sharing/molecules/notice";
import { submitForm, useAppForm } from "~sharing/organisms/form";
import { StepScreen } from "~sharing/organisms/step-screen";
import { normalizeClabe } from "~utils/clabe";

import type { BankAccount } from "~typing/schemas/bank-account";

import { useBankAccount, useSaveBankAccount } from "~queries";
import { BankAccountSchema } from "~schemas/bank-account";

/** "¿Dónde llega el dinero?": the CLABE CoDi charges go to, with its status in Pey. */
export default function BankAccountScreen() {
	const { back } = useFlowNavigation();
	const account = useBankAccount();
	const copy = messages.bankAccount;

	return (
		<StepScreen
			eyebrow={copy.eyebrow}
			title={copy.title}
			hint={copy.hint}
			onBack={back}
			loading={account.isPending}
		>
			{account.data && <BankAccountForm account={account.data} />}
		</StepScreen>
	);
}

function BankAccountForm({ account }: { account: BankAccount }) {
	const router = useRouter();
	const feedback = useFeedback();
	const copy = messages.bankAccount;
	const save = useSaveBankAccount();
	const form = useAppForm({
		defaultValues: { clabe: "", holderName: account.holderName ?? "", alias: "" },
		validators: { onBlur: BankAccountSchema.Form, onSubmit: BankAccountSchema.Form },
		onSubmit: async ({ value }) => {
			const parsed = BankAccountSchema.Form.parse(value);
			try {
				await save.mutateAsync({
					clabe: normalizeClabe(parsed.clabe),
					holderName: parsed.holderName,
					alias: parsed.alias.trim() || undefined,
				});
				feedback.success(copy.saved);
				router.back();
			} catch {
				feedback.error(copy.failed);
			}
		},
	});

	return (
		<>
			{!account.hasAccount && <Notice icon="bank" text={copy.missing} />}
			{account.hasAccount && account.status === "ACTIVE" && (
				<Notice icon="bank" tone="success" text={copy.active(account.clabeLast4 ?? "")} />
			)}
			{account.hasAccount && (account.status === "PENDING" || account.status === "PROCESSING") && (
				<Notice icon="bank" tone="warning" text={copy.pending} />
			)}
			{account.hasAccount && account.status === "ERROR" && (
				<Notice icon="bank" tone="warning" text={copy.error} />
			)}
			<form.AppForm>
				<form.ErrorSummary />
			</form.AppForm>
			<form.AppField name="clabe">
				{(field) => (
					<field.TextField
						label={copy.clabe}
						placeholder={copy.clabePlaceholder}
						keyboardType="number-pad"
						maxLength={18}
						autoCapitalize="none"
						autoCorrect={false}
					/>
				)}
			</form.AppField>
			<form.AppField name="holderName">
				{(field) => (
					<field.TextField
						label={copy.holder}
						placeholder={copy.holderPlaceholder}
						autoCapitalize="words"
					/>
				)}
			</form.AppField>
			<form.AppField name="alias">
				{(field) => (
					<field.TextField
						label={copy.alias}
						placeholder={copy.aliasPlaceholder}
						autoCapitalize="words"
						onSubmitEditing={() => submitForm(form)}
					/>
				)}
			</form.AppField>
			<form.AppForm>
				<form.Submit label={account.hasAccount ? copy.change : copy.submit} />
			</form.AppForm>
		</>
	);
}
