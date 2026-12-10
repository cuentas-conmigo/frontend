import { useEffect, useState } from "react";

import { openNewestUpdate } from "./open-newest-update";

/** True once the launch update check is over and the app can open. */
export function useLaunchUpdate(): boolean {
	const [settled, setSettled] = useState(false);

	useEffect(() => {
		let mounted = true;
		openNewestUpdate().then(() => {
			if (mounted) setSettled(true);
		});
		return () => {
			mounted = false;
		};
	}, []);

	return settled;
}
