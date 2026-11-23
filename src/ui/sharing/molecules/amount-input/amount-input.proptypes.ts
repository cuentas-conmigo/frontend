export interface Props {
	/** What the amount is for; "Monto a cobrar" by default. */
	label?: string;
	/** Digits typed so far, without the peso sign. */
	value: string;
	onChangeText: (value: string) => void;
	onBlur?: () => void;
	error?: string;
}
