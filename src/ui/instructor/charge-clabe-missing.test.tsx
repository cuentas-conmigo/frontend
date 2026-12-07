import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, userEvent } from "@testing-library/react-native";
import { describe, expect, it, vi } from "vitest";
import { SessionProvider } from "~contexts/session";

import PayScreen from "../../app/(instructor)/cobrar/[studentId]/pago";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("expo-router", () => ({
	useRouter: () => ({
		replace: vi.fn(),
		push,
		back: vi.fn(),
		canGoBack: () => true,
		dismissTo: vi.fn(),
	}),
	useLocalSearchParams: () => ({ studentId: "s-1", cobro: "monthly-2026-12" }),
}));
vi.mock("expo-speech", () => ({ speak: vi.fn(), stop: vi.fn(() => Promise.resolve()) }));
vi.mock("expo-haptics", () => ({
	notificationAsync: vi.fn(() => Promise.resolve()),
	NotificationFeedbackType: { Success: "success", Error: "error" },
}));
vi.mock("~services/api", async () => {
	const actual =
		await vi.importActual<typeof import("~services/api/mock-api")>("~services/api/mock-api");
	const types =
		await vi.importActual<typeof import("~services/api/api.types")>("~services/api/api.types");
	return {
		...types,
		api: actual.createMockApi({ latencyMs: 0, settleAfterMs: 60_000, bankAccount: null }),
	};
});

describe("Charge step 3 for an account without a bank account", () => {
	it("explains the missing CLABE instead of a network error and offers to add it", async () => {
		const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
		await render(
			<QueryClientProvider client={client}>
				<SessionProvider
					initial={{ name: "María González", role: "instructor", workshopId: "w-tejido" }}
				>
					<PayScreen />
				</SessionProvider>
			</QueryClientProvider>
		);

		expect(
			await screen.findByRole("heading", { name: "Falta la cuenta para recibir el pago" })
		).toBeOnTheScreen();
		expect(screen.queryByText("Revisa tu internet. No se cobró nada.")).not.toBeOnTheScreen();

		await userEvent.press(screen.getByRole("button", { name: "Anotar la CLABE" }));
		expect(push).toHaveBeenCalledWith("/cuenta/clabe");
	});
});
