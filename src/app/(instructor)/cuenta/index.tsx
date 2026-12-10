import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useSession, useWorkshopId } from "~contexts/session";
import { messages } from "~messages";
import { useFlowNavigation } from "~services/navigation";
import { Button } from "~sharing/atoms/button";
import { LegalLinks } from "~sharing/molecules/legal-links";
import { Notice } from "~sharing/molecules/notice";
import { StepScreen } from "~sharing/organisms/step-screen";

import { useBankAccount, useWorkshop } from "~queries";

/** The instructor's account: sign out, the workshop's fees, the bank account CoDi charges go to, or delete it. */
export default function AccountScreen() {
	const router = useRouter();
	const client = useQueryClient();
	const { back } = useFlowNavigation();
	const { session, signOut } = useSession();
	const workshop = useWorkshop(useWorkshopId());
	const bankAccount = useBankAccount();
	const copy = messages.account;

	return (
		<StepScreen
			eyebrow={copy.eyebrow}
			title={session?.name ?? ""}
			hint={workshop.data?.name}
			onBack={back}
			primaryAction={{
				label: copy.signOut,
				icon: "logout",
				variant: "outline",
				onPress: () => {
					signOut();
					client.clear();
				},
			}}
		>
			{bankAccount.data?.hasAccount && bankAccount.data.status === "ACTIVE" && (
				<Notice
					icon="bank"
					tone="success"
					text={copy.bankActive(bankAccount.data.clabeLast4 ?? "")}
				/>
			)}
			{bankAccount.data?.hasAccount &&
				(bankAccount.data.status === "PENDING" || bankAccount.data.status === "PROCESSING") && (
					<Notice icon="bank" tone="warning" text={copy.bankPending} />
				)}
			{bankAccount.data?.hasAccount && bankAccount.data.status === "ERROR" && (
				<Notice icon="bank" tone="warning" text={copy.bankError} />
			)}
			{bankAccount.data && !bankAccount.data.hasAccount && (
				<Notice icon="bank" tone="warning" text={copy.bankMissing} />
			)}
			<Button
				variant="link"
				icon="cash-multiple"
				label={copy.fees}
				onPress={() => router.push("/cuenta/cuotas")}
			/>
			<Button
				variant="link"
				icon="bank"
				label={copy.bankAccount}
				onPress={() => router.push("/cuenta/clabe")}
			/>
			<Button
				variant="link"
				icon="account-remove"
				label={copy.delete}
				onPress={() => router.push("/cuenta/borrar")}
			/>
			<LegalLinks />
		</StepScreen>
	);
}
