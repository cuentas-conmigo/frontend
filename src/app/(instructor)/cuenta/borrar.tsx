import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "~contexts/session";
import { messages } from "~messages";
import { useFeedback } from "~services/feedback";
import { useFlowNavigation } from "~services/navigation";
import { StepScreen } from "~sharing/organisms/step-screen";

/** Asks once more before deleting the account; keeping it is the main button. */
export default function DeleteAccountScreen() {
	const feedback = useFeedback();
	const client = useQueryClient();
	const { back } = useFlowNavigation();
	const { deleteAccount } = useSession();
	const copy = messages.account;
	const remove = useMutation({
		mutationFn: deleteAccount,
		onSuccess: () => {
			client.clear();
			feedback.success(copy.done);
		},
		onError: () => feedback.error(copy.failed),
	});

	return (
		<StepScreen
			eyebrow={copy.eyebrow}
			title={copy.confirmTitle}
			hint={copy.confirmHint}
			onBack={back}
			primaryAction={{ label: copy.keep, icon: "account-check", onPress: back }}
			secondaryAction={{
				label: copy.confirm,
				icon: "account-remove",
				variant: "destructive",
				busy: remove.isPending,
				onPress: () => remove.mutate(),
			}}
		/>
	);
}
