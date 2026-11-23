import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useSession, useWorkshopId } from "~contexts/session";
import { messages } from "~messages";
import { useFlowNavigation } from "~services/navigation";
import { Button } from "~sharing/atoms/button";
import { LegalLinks } from "~sharing/molecules/legal-links";
import { StepScreen } from "~sharing/organisms/step-screen";

import { useWorkshop } from "~queries";

/** The instructor's account: sign out, or go to delete it. */
export default function AccountScreen() {
	const router = useRouter();
	const client = useQueryClient();
	const { back } = useFlowNavigation();
	const { session, signOut } = useSession();
	const workshop = useWorkshop(useWorkshopId());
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
