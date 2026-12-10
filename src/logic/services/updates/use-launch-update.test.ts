import { renderHook, waitFor } from "@testing-library/react-native";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { openNewestUpdate } from "./open-newest-update";
import { useLaunchUpdate } from "./use-launch-update";

vi.mock("./open-newest-update", () => ({ openNewestUpdate: vi.fn() }));

const openNewest = vi.mocked(openNewestUpdate);

beforeEach(() => {
	vi.clearAllMocks();
});

describe("useLaunchUpdate", () => {
	it("holds the launch until the update check is over", async () => {
		let finish: () => void = () => undefined;
		openNewest.mockReturnValue(
			new Promise((resolve) => {
				finish = resolve;
			})
		);

		const { result } = await renderHook(() => useLaunchUpdate());
		expect(result.current).toBe(false);

		finish();
		await waitFor(() => expect(result.current).toBe(true));
		expect(openNewest).toHaveBeenCalledTimes(1);
	});
});
