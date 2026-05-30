/* ELEMENTOS */
const cards = document.querySelectorAll(".space-card");

const hiddenInput = document.getElementById("sectorSeleccionado");

const form = document.getElementById("hybridReserveForm");

const totalPago = document.getElementById("totalPago");

const montoTotal = document.getElementById("montoTotal");

const qrContainer = document.getElementById("qrContainer");

const comprobanteContainer = document.getElementById("comprobanteContainer");

const comprobanteInput = document.getElementById("comprobante");

const status = document.getElementById("statusMessage");

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyO8KmNpmYvk45b_VaIUmahvmaboUNjuoLuQaADYAaOqmk4xj7iyH6jq34WKLc7qYebCQ/exec";

/* PRECIOS */
const precios = {
  C1: 4,
  C2: 4,
  C3: 4,
  C4: 4,
};

/* ARRAY CASAS */
let casasSeleccionadas = [];

/* SELECCIONAR CASAS */
cards.forEach((card) => {
  card.addEventListener("click", () => {
    const casa = card.getAttribute("data-space");

    if (casasSeleccionadas.includes(casa)) {
      casasSeleccionadas = casasSeleccionadas.filter((item) => item !== casa);

      card.classList.remove("active");
    } else {
      casasSeleccionadas.push(casa);

      card.classList.add("active");
    }

    hiddenInput.value = casasSeleccionadas.join(", ");

    actualizarTotal();
  });
});

/* CALCULAR MONTO */
function calcularMonto() {
  let total = 0;

  casasSeleccionadas.forEach((casa) => {
    total += precios[casa] || 0;
  });

  return total;
}

/* ACTUALIZAR RESUMEN */
function actualizarTotal() {
  const cantidad = casasSeleccionadas.length;

  const total = calcularMonto();

  totalPago.innerHTML = "Propiedades seleccionadas: " + cantidad;

  montoTotal.innerHTML = "Total a pagar: Bs. " + total;

  if (cantidad > 0) {
    qrContainer.style.display = "block";

    comprobanteContainer.style.display = "block";

    comprobanteInput.required = true;
  } else {
    qrContainer.style.display = "none";

    comprobanteContainer.style.display = "none";

    comprobanteInput.required = false;
  }
}

/* ENVIAR FORMULARIO */
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const btn = document.getElementById("btnSubmit");

  /* VALIDAR CASAS */
  if (casasSeleccionadas.length === 0) {
    status.innerHTML = "Selecciona al menos una propiedad.";

    status.style.color = "#ef4444";

    return;
  }

  /* VALIDAR COMPROBANTE */
  if (!comprobanteInput.files.length) {
    status.innerHTML = "Debes adjuntar el comprobante de pago.";

    status.style.color = "#ef4444";

    return;
  }

  const archivo = comprobanteInput.files[0];

  /* ESTADO CARGANDO */
  btn.disabled = true;

  btn.innerText = "Enviando...";

  status.innerHTML = "Procesando solicitud...";

  status.style.color = "#38bdf8";

  const reader = new FileReader();

  reader.onload = function () {
    const datos = {
      nombreCompleto: document.getElementById("nombre").value,

      telefono: document.getElementById("telefono").value,

      correoElectronico: document.getElementById("correo").value,

      solicitud: casasSeleccionadas.join(", "),

      cantidadCasas: casasSeleccionadas.length,

      montoTotal: calcularMonto(),

      fileData: reader.result,

      fileName: archivo.name,

      fileType: archivo.type,
    };

    console.log(datos);

    fetch(APPS_SCRIPT_URL, {
      method: "POST",

      body: JSON.stringify(datos),

      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
    })
      .then((response) => response.json())

      .then((data) => {
        console.log(data);

        if (data.status === "success") {
          status.innerHTML = "✅ Solicitud enviada correctamente.";

          status.style.color = "#10b981";

          form.reset();

          cards.forEach((c) => {
            c.classList.remove("active");
          });

          casasSeleccionadas = [];

          hiddenInput.value = "";

          qrContainer.style.display = "none";

          comprobanteContainer.style.display = "none";

          actualizarTotal();
        } else {
          status.innerHTML = "❌ " + (data.message || "Error al enviar.");

          status.style.color = "#ef4444";
        }
      })

      .catch((error) => {
        console.error(error);

        status.innerHTML = "❌ Error al enviar la solicitud.";

        status.style.color = "#ef4444";
      })

      .finally(() => {
        btn.disabled = false;

        btn.innerText = "Enviar Solicitud";
      });
  };

  reader.readAsDataURL(archivo);
});

/* INICIAR */
actualizarTotal();
