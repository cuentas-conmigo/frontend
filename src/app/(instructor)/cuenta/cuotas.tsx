import { useRouter } from "expo-router";
import { useWorkshopId } from "~contexts/session";
import { messages } from "~messages";
import { useFeedback } from "~services/feedback";
import { useFlowNavigation } from "~services/navigation";
import { useAppForm } from "~sharing/organisms/form";
import { StepScreen } from "~sharing/organisms/step-screen";

import type { Workshop } from "~typing/students";

import { useUpdateFees, useWorkshop } from "~queries";
import { WorkshopSchema } from "~schemas/workshops";

/** "Cuotas del taller": the monthly fee and the annual inscription that new charges use. */
export default function FeesScreen() {
	const { back } = useFlowNavigation();
	const workshopId = useWorkshopId();
	const workshop = useWorkshop(workshopId);
	const copy = messages.fees;

	return (
		<StepScreen
			eyebrow={copy.eyebrow}
			title={copy.title}
			hint={copy.hint}
			onBack={back}
			loading={workshop.isPending}
		>
			{workshop.data && <FeesForm workshopId={workshopId} workshop={workshop.data} />}
		</StepScreen>
	);
}

function FeesForm({ workshopId, workshop }: { workshopId: string; workshop: Workshop }) {
	const router = useRouter();
	const feedback = useFeedback();
	const save = useUpdateFees(workshopId);
	const copy = messages.fees;
	const form = useAppForm({
		defaultValues: {
			monthlyFee: String(workshop.monthlyFee),
			enrollmentFee: String(workshop.enrollmentFee ?? 0),
		},
		validators: { onBlur: WorkshopSchema.Fees, onSubmit: WorkshopSchema.Fees },
		onSubmit: async ({ value }) => {
			const fees = WorkshopSchema.Fees.parse(value);
			try {
				await save.mutateAsync({
					monthlyFee: Number(fees.monthlyFee),
					enrollmentFee: Number(fees.enrollmentFee),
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
			<form.AppForm>
				<form.ErrorSummary />
			</form.AppForm>
			<form.AppField name="monthlyFee">
				{(field) => <field.AmountField label={messages.signUp.fee} />}
			</form.AppField>
			<form.AppField name="enrollmentFee">
				{(field) => <field.AmountField label={messages.signUp.enrollmentFee} />}
			</form.AppField>
			<form.AppForm>
				<form.Submit label={copy.submit} />
			</form.AppForm>
		</>
	);
}
