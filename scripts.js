window.setEsp32Connected = (connected) => {
	const status = document.querySelector("#connection-status");
	const label = document.querySelector("#connection-label");
	status.classList.toggle("conectado", connected);
	label.textContent = connected ? "ESP32 conectado" : "ESP32 desconectado";
};
// Cambiá esta IP por la IP que imprime el ESP32 en la consola al conectarse
const ESP32_IP = "192.168.1.100";
const BASE_URL = `http://${ESP32_IP}`;

const colorInputs = [
	document.querySelector("#color-1"),
	document.querySelector("#color-2"),
	document.querySelector("#color-3"),
];

window.setEsp32Connected = (connected) => {
	const status = document.querySelector("#connection-status");
	const label = document.querySelector("#connection-label");
	if (!status || !label) return;
	status.classList.toggle("conectado", connected);
	label.textContent = connected ? "ESP32 conectado" : "ESP32 desconectado";
};

function aplicarColoresEnInputs(colores) {
	if (!Array.isArray(colores)) return;
	colores.slice(0, 3).forEach((hex, idx) => {
		if (colorInputs[idx] && typeof hex === "string") {
			colorInputs[idx].value = hex;
		}
	});
}

async function consultarEstado() {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 1500);

	try {
		const res = await fetch(`${BASE_URL}/api/status`, {
			signal: controller.signal,
		});
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const data = await res.json();
		window.setEsp32Connected(Boolean(data.connected ?? true));
		if (Array.isArray(data.colors)) {
			aplicarColoresEnInputs(data.colors);
		}
	} catch (_) {
		window.setEsp32Connected(false);
	} finally {
		clearTimeout(timer);
	}
}

async function enviarColores() {
	const payload = {
		color1: colorInputs[0]?.value,
		color2: colorInputs[1]?.value,
		color3: colorInputs[2]?.value,
	};

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 2000);

	try {
		const res = await fetch(`${BASE_URL}/api/colors`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
			signal: controller.signal,
		});
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		window.setEsp32Connected(true);
	} catch (_) {
		window.setEsp32Connected(false);
	} finally {
		clearTimeout(timer);
	}
}

colorInputs.forEach((input) => {
	if (!input) return;
	// "change" envía el color al soltar el selector o elegirlo
	input.addEventListener("change", enviarColores);
});

consultarEstado();
setInterval(consultarEstado, 3000);
