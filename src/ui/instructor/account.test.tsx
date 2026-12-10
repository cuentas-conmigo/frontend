import { Text } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, userEvent } from "@testing-library/react-native";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SessionProvider, useSession } from "~contexts/session";

import type { ReactNode } from "react";
import type { Session } from "~typing/students";

import DeleteAccountScreen from "../../app/(instructor)/cuenta/borrar";
import FeesScreen from "../../app/(instructor)/cuenta/cuotas";
import SignUpScreen from "../../app/crear-cuenta";

const router = vi.hoisted(() => ({
	replace: vi.fn(),
	push: vi.fn(),
	back: vi.fn(),
	canGoBack: vi.fn(() => true),
	dismissTo: vi.fn(),
}));

vi.mock("expo-router", async () => {
	const { Text: NativeText } = await vi.importActual<typeof import("react-native")>("react-native");
	return {
		useRouter: () => router,
		useLocalSearchParams: () => ({}),
		Redirect: ({ href }: { href: string }) => <NativeText>{`Ir a ${href}`}</NativeText>,
	};
});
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
	return { ...types, api: actual.createMockApi({ latencyMs: 0 }) };
});

function SessionProbe() {
	const { session } = useSession();
	return <Text>{session ? `Sesión de ${session.name}` : "Sin sesión"}</Text>;
}

async function show(screenUnderTest: ReactNode, initial: Session | null = null) {
	const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
	await render(
		<QueryClientProvider client={client}>
			<SessionProvider initial={initial}>
				{screenUnderTest}
				<SessionProbe />
			</SessionProvider>
		</QueryClientProvider>
	);
}

beforeEach(() => {
	vi.clearAllMocks();
});

describe("Sign-up", () => {
	it("explains each missing field in plain words", async () => {
		await show(<SignUpScreen />);

		await userEvent.press(screen.getByRole("button", { name: "Crear cuenta" }));

		expect(await screen.findByLabelText("Tu nombre. Escribe tu nombre.")).toBeOnTheScreen();
		expect(
			screen.getByLabelText("Nombre de tu taller. Escribe el nombre de tu taller.")
		).toBeOnTheScreen();
		expect(
			screen.getByLabelText("Cuota mensual, en pesos. Escribe una cuota mayor a cero.")
		).toBeOnTheScreen();
		expect(
			screen.getByLabelText(
				"Inscripción anual (0 si no cobras), en pesos. Escribe la inscripción en pesos, o 0 si no cobras."
			)
		).toBeOnTheScreen();
		expect(screen.getByLabelText("Contraseña. Usa de 6 a 100 caracteres.")).toBeOnTheScreen();
		expect(screen.getByText("Sin sesión")).toBeOnTheScreen();
	});

	it("asks for another username when it is taken, then opens the new account", async () => {
		await show(<SignUpScreen />);

		await userEvent.type(screen.getByLabelText("Tu nombre"), "Lupe Hernández");
		await userEvent.type(screen.getByLabelText("¿Qué enseñas?"), "cerámica");
		await userEvent.type(screen.getByLabelText("Nombre de tu taller"), "Taller de barro");
		await userEvent.type(screen.getByLabelText("Cuota mensual, en pesos"), "150");
		await userEvent.type(
			screen.getByLabelText("Inscripción anual (0 si no cobras), en pesos"),
			"200"
		);
		await userEvent.type(screen.getByLabelText("Usuario"), "maria");
		await userEvent.type(screen.getByLabelText("Contraseña"), "barro-2026");
		await userEvent.press(screen.getByRole("button", { name: "Crear cuenta" }));

		expect(
			await screen.findByLabelText("Usuario. Ese usuario ya existe. Prueba con otro.")
		).toBeOnTheScreen();
		expect(screen.getByText("Sin sesión")).toBeOnTheScreen();

		await userEvent.clear(screen.getByLabelText(/^Usuario/));
		await userEvent.type(screen.getByLabelText(/^Usuario/), "lupita");
		await userEvent.press(screen.getByRole("button", { name: "Crear cuenta" }));

		expect(await screen.findByText("Sesión de Lupe Hernández")).toBeOnTheScreen();
		expect(screen.getByText("Ir a /")).toBeOnTheScreen();
	});
});

describe("Deleting the account", () => {
	const instructor: Session = {
		name: "María González",
		role: "instructor",
		workshopId: "w-tejido",
	};

	it("keeps the account with the main button", async () => {
		await show(<DeleteAccountScreen />, instructor);

		await userEvent.press(screen.getByRole("button", { name: "No, conservarla" }));

		expect(router.back).toHaveBeenCalled();
		expect(screen.getByText("Sesión de María González")).toBeOnTheScreen();
	});

	it("deletes it and signs out after the second, explicit choice", async () => {
		await show(<DeleteAccountScreen />, instructor);

		expect(screen.getByRole("heading", { name: "¿Borrar tu cuenta?" })).toBeOnTheScreen();
		await userEvent.press(screen.getByRole("button", { name: "Sí, borrar mi cuenta" }));

		expect(await screen.findByText("Sin sesión")).toBeOnTheScreen();
	});
});

describe("Cuotas del taller", () => {
	const instructor: Session = {
		name: "María González",
		role: "instructor",
		workshopId: "w-tejido",
	};

	it("shows the workshop's fees and saves new ones", async () => {
		await show(<FeesScreen />, instructor);

		const monthly = await screen.findByLabelText("Cuota mensual, en pesos");
		expect(monthly).toHaveDisplayValue("130");
		await userEvent.clear(monthly);
		await userEvent.type(monthly, "20");
		const enrollment = screen.getByLabelText("Inscripción anual (0 si no cobras), en pesos");
		await userEvent.clear(enrollment);
		await userEvent.type(enrollment, "50");
		await userEvent.press(screen.getByRole("button", { name: "Guardar cuotas" }));

		await vi.waitFor(() => expect(router.back).toHaveBeenCalled());
	});

	it("asks for a monthly fee above zero", async () => {
		await show(<FeesScreen />, instructor);

		const monthly = await screen.findByLabelText("Cuota mensual, en pesos");
		await userEvent.clear(monthly);
		await userEvent.type(monthly, "0");
		await userEvent.press(screen.getByRole("button", { name: "Guardar cuotas" }));

		expect(
			await screen.findByLabelText("Cuota mensual, en pesos. Escribe una cuota mayor a cero.")
		).toBeOnTheScreen();
		expect(router.back).not.toHaveBeenCalled();
	});
});
