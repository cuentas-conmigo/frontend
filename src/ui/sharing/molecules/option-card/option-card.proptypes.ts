import type { IconName } from "~sharing/atoms/icon";

export interface Props {
	icon: IconName;
	label: string;
	detail?: string;
	onPress: () => void;
	/** Already taken care of: a check instead of the arrow, and the card can't be tapped. */
	done?: boolean;
}
