import { solicitarRevelacao } from "../armazenamento.js";

const textoRevelar = document.getElementById("texto-revelar");
const nomeAmigo = document.getElementById("nome-amigo");
const btnOcultar = document.getElementById("btn-ocultar");

function pedirPin(protegido) {
  const mensagem = protegido
    ? "Digite o seu PIN de 4 dígitos para ver quem você tirou:"
    : "Crie um PIN de 4 dígitos para proteger o seu resultado:";

  const valor = window.prompt(mensagem);
  if (valor === null) return null;

  const pinLimpo = valor.trim();
  if (!/^\d{4}$/.test(pinLimpo)) {
    window.alert("O PIN deve conter exatamente 4 números.");
    return null;
  }

  return pinLimpo;
}

export function mostrarRevelacao(nomeParticipante, amigoSecreto) {
  textoRevelar.textContent = nomeParticipante + ", seu amigo secreto é:";
  nomeAmigo.textContent = amigoSecreto;

  if (typeof mostrarTela === "function" && typeof telaRevelar !== "undefined") {
    mostrarTela(telaRevelar);
  }
}

export async function revelarAmigoSecreto(participante) {
  const pin = pedirPin(Boolean(participante.protegido));
  if (!pin) return;

  try {
    const resultado = await solicitarRevelacao(participante.nome, pin);
    participante.protegido = true;

    const amigo = resultado.amigo || resultado.amigoSecreto;
    mostrarRevelacao(participante.nome, amigo);

    return resultado;
  } catch (erro) {
    window.alert(erro.message);
  }
}

if (btnOcultar) {
  btnOcultar.addEventListener("click", function () {
    nomeAmigo.textContent = "";
    textoRevelar.textContent = "";

    if (typeof desenharGrade === "function") {
      desenharGrade();
    }
    if (typeof mostrarTela === "function" && typeof telaLista !== "undefined") {
      mostrarTela(telaLista);
    }
  });
}
