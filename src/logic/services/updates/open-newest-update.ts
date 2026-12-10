import { Platform } from "react-native";
import * as Updates from "expo-updates";

/** How long launch waits for a newer update before opening the one already installed. */
export const LAUNCH_UPDATE_WAIT_MS = 6000;

type Outcome = "reloading" | "current";

async function applyNewerUpdate(isLate: () => boolean): Promise<Outcome> {
	try {
		const check = await Updates.checkForUpdateAsync();
		if (!check.isAvailable) return "current";
		const fetched = await Updates.fetchUpdateAsync();
		if (!fetched.isNew || isLate()) return "current";
		await Updates.reloadAsync();
		return "reloading";
	} catch {
		return "current";
	}
}

/**
 * Downloads and restarts into a newer published update during launch.
 * Resolves when the app should open with what it has: no update, an error, or `waitMs` passed.
 * An update that arrives after `waitMs` stays downloaded and opens on the next launch.
 */
export async function openNewestUpdate(waitMs = LAUNCH_UPDATE_WAIT_MS): Promise<void> {
	if (!Updates.isEnabled || Platform.OS === "web") return;

	let late = false;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const deadline = new Promise<void>((resolve) => {
		timer = setTimeout(() => {
			late = true;
			resolve();
		}, waitMs);
	});
	const update = applyNewerUpdate(() => late).then((outcome) =>
		outcome === "reloading" ? deadline : undefined
	);

	await Promise.race([update, deadline]);
	clearTimeout(timer);
}
