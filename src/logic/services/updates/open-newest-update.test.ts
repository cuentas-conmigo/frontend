import { Platform } from "react-native";
import * as Updates from "expo-updates";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { openNewestUpdate } from "./open-newest-update";

const updates = vi.hoisted(() => ({ enabled: true }));

vi.mock("expo-updates", () => ({
	get isEnabled() {
		return updates.enabled;
	},
	checkForUpdateAsync: vi.fn(),
	fetchUpdateAsync: vi.fn(),
	reloadAsync: vi.fn(),
}));

const check = vi.mocked(Updates.checkForUpdateAsync);
const fetchUpdate = vi.mocked(Updates.fetchUpdateAsync);
const reload = vi.mocked(Updates.reloadAsync);
const platform = Platform.OS;

const available = { isAvailable: true } as Awaited<ReturnType<typeof Updates.checkForUpdateAsync>>;
const upToDate = { isAvailable: false } as Awaited<ReturnType<typeof Updates.checkForUpdateAsync>>;
const downloaded = { isNew: true } as Awaited<ReturnType<typeof Updates.fetchUpdateAsync>>;

function trackOpen(waitMs = 6000) {
	const state = { opened: false };
	openNewestUpdate(waitMs).then(() => {
		state.opened = true;
	});
	return state;
}

beforeEach(() => {
	vi.useFakeTimers();
	vi.clearAllMocks();
	updates.enabled = true;
	reload.mockResolvedValue(undefined);
});

afterEach(() => {
	vi.useRealTimers();
	Platform.OS = platform;
});

describe("openNewestUpdate", () => {
	it("restarts into a newer update and keeps the splash until the restart", async () => {
		check.mockResolvedValue(available);
		fetchUpdate.mockResolvedValue(downloaded);

		const launch = trackOpen();
		await vi.advanceTimersByTimeAsync(0);

		expect(reload).toHaveBeenCalledTimes(1);
		expect(launch.opened).toBe(false);
	});

	it("opens right away when the installed version is the newest", async () => {
		check.mockResolvedValue(upToDate);

		const launch = trackOpen();
		await vi.advanceTimersByTimeAsync(0);

		expect(launch.opened).toBe(true);
		expect(fetchUpdate).not.toHaveBeenCalled();
		expect(reload).not.toHaveBeenCalled();
	});

	it("opens without restarting when there is no internet", async () => {
		check.mockRejectedValue(new Error("network"));

		const launch = trackOpen();
		await vi.advanceTimersByTimeAsync(0);

		expect(launch.opened).toBe(true);
		expect(reload).not.toHaveBeenCalled();
	});

	it("opens the installed version on a slow network and never restarts mid-use", async () => {
		check.mockResolvedValue(available);
		let finishDownload: (result: typeof downloaded) => void = () => undefined;
		fetchUpdate.mockReturnValue(
			new Promise((resolve) => {
				finishDownload = resolve;
			})
		);

		const launch = trackOpen(6000);
		await vi.advanceTimersByTimeAsync(5999);
		expect(launch.opened).toBe(false);

		await vi.advanceTimersByTimeAsync(1);
		expect(launch.opened).toBe(true);

		finishDownload(downloaded);
		await vi.advanceTimersByTimeAsync(0);
		expect(reload).not.toHaveBeenCalled();
	});

	it("opens when the restart fails", async () => {
		check.mockResolvedValue(available);
		fetchUpdate.mockResolvedValue(downloaded);
		reload.mockRejectedValue(new Error("no runtime"));

		const launch = trackOpen();
		await vi.advanceTimersByTimeAsync(0);

		expect(launch.opened).toBe(true);
	});

	it("skips the check where updates are off, like Expo Go or development", async () => {
		updates.enabled = false;

		const launch = trackOpen();
		await vi.advanceTimersByTimeAsync(0);

		expect(launch.opened).toBe(true);
		expect(check).not.toHaveBeenCalled();
	});

	it("skips the check on the web, where a refresh already loads the newest version", async () => {
		Platform.OS = "web";

		const launch = trackOpen();
		await vi.advanceTimersByTimeAsync(0);

		expect(launch.opened).toBe(true);
		expect(check).not.toHaveBeenCalled();
	});
});
