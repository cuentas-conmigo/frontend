import { Redirect, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { useSession } from "~contexts/session";
import { messages } from "~messages";
import { ApiError } from "~services/api";
import { useFeedback } from "~services/feedback";
import { Button } from "~sharing/atoms/button";
import { LegalLinks } from "~sharing/molecules/legal-links";
import { Notice } from "~sharing/molecules/notice";
import { serverError, submitForm, useAppForm } from "~sharing/organisms/form";
import { StepScreen } from "~sharing/organisms/step-screen";

import type { NewAccount } from "~typing/students";

import { SessionSchema } from "~schemas/session";

const isTaken = (error: unknown) => error instanceof ApiError && error.code === "username-taken";

/** Sign-up for instructors: their name, their first workshop and a login, in one screen. */
export default function SignUpScreen() {
	const router = useRouter();
	const feedback = useFeedback();
	const { session, signUp } = useSession();
	const copy = messages.signUp;
	const create = useMutation({
		mutationFn: (input: NewAccount) => signUp(input),
		onError: (error) => feedback.error(isTaken(error) ? copy.taken : messages.signIn.offline),
	});
	const form = useAppForm({
		defaultValues: {
			name: "",
			trade: "",
			workshop: "",
			monthlyFee: "",
			enrollmentFee: "",
			usuario: "",
			clave: "",
		},
		validators: { onBlur: SessionSchema.Signup, onSubmit: SessionSchema.Signup },
		onSubmit: async ({ value, formApi }) => {
			const account = SessionSchema.Signup.parse(value);
			try {
				await create.mutateAsync({
					...account,
					monthlyFee: Number(account.monthlyFee),
					enrollmentFee: Number(account.enrollmentFee),
				});
			} catch (error) {
				if (isTaken(error)) formApi.setFieldMeta("usuario", serverError(copy.taken));
			}
		},
	});

	if (session) return <Redirect href={session.role === "student" ? "/tarjeta" : "/"} />;

	const toSignIn = () => (router.canGoBack() ? router.back() : router.replace("/entrar"));

	return (
		<StepScreen eyebrow={copy.eyebrow} title={copy.title} hint={copy.hint} onBack={toSignIn}>
			<form.AppForm>
				<form.ErrorSummary />
			</form.AppForm>
			<form.AppField name="name">
				{(field) => (
					<field.TextField
						label={copy.name}
						placeholder={copy.namePlaceholder}
						autoComplete="name"
						textContentType="name"
						autoCapitalize="words"
					/>
				)}
			</form.AppField>
			<form.AppField name="trade">
				{(field) => <field.TextField label={copy.trade} placeholder={copy.tradePlaceholder} />}
			</form.AppField>
			<form.AppField name="workshop">
				{(field) => (
					<field.TextField label={copy.workshop} placeholder={copy.workshopPlaceholder} />
				)}
			</form.AppField>
			<form.AppField name="monthlyFee">
				{(field) => <field.AmountField label={copy.fee} />}
			</form.AppField>
			<form.AppField name="enrollmentFee">
				{(field) => <field.AmountField label={copy.enrollmentFee} />}
			</form.AppField>
			<form.AppField
				name="usuario"
				listeners={{ onChange: ({ fieldApi }) => fieldApi.setMeta(serverError(undefined)) }}
			>
				{(field) => (
					<field.TextField
						label={copy.username}
						placeholder={copy.usernamePlaceholder}
						autoCapitalize="none"
						autoCorrect={false}
						autoComplete="username-new"
						textContentType="username"
					/>
				)}
			</form.AppField>
			<form.AppField name="clave">
				{(field) => (
					<field.TextField
						label={copy.password}
						secureTextEntry
						autoCapitalize="none"
						autoCorrect={false}
						autoComplete="new-password"
						textContentType="newPassword"
						onSubmitEditing={() => submitForm(form)}
					/>
				)}
			</form.AppField>
			<form.AppForm>
				<form.Submit label={copy.submit} />
			</form.AppForm>
			<Notice icon="information" text={copy.review} />
			<Button variant="link" icon="login" label={copy.haveAccount} onPress={toSignIn} />
			<LegalLinks />
		</StepScreen>
	);
}
