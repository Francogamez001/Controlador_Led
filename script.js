const colorInputs = [
	document.querySelector("#color-1"),
	document.querySelector("#color-2"),
	document.querySelector("#color-3"),
];

const estado = document.querySelector("#connection-status");
const etiqueta = document.querySelector("#connection-label");

function mostrarConexion(conectado) {
	estado.classList.toggle("conectado", conectado);
	etiqueta.textContent = conectado ? "ESP32 conectado" : "ESP32 desconectado";
}

function aplicarColoresEnInputs(colores) {
	if (!Array.isArray(colores)) return;
	colores.slice(0, 3).forEach((hex, idx) => {
		if (colorInputs[idx] && typeof hex === "string") {
			colorInputs[idx].value = hex;
		}
	});
}

async function enviarColores() {
	const paquete = {
		color1: colorInputs[0].value,
		color2: colorInputs[1].value,
		color3: colorInputs[2].value,
	};

	try {
		const respuesta = await fetch("/update", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(paquete),
		});
		mostrarConexion(respuesta.ok);
	} catch (error) {
		mostrarConexion(false);
	}
}

colorInputs.forEach((input) => {
	if (!input) return;
	// "change" envía el color al soltar el selector o elegirlo
	input.addEventListener("change", enviarColores);
});
