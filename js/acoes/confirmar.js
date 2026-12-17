import { estado, sortearNoServidor } from "../armazenamento.js";
import { mostrarRevelacao } from "./revelar.js";

const btnSim = document.getElementById("btn-sim");
const btnVoltar = document.getElementById("btn-voltar");

function pedirPin(protegido) {
  const mensagem = protegido
    ? "Digite o seu PIN de 4 dígitos para confirmar:"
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

btnSim.addEventListener("click", async function () {
  const jaSorteou = Boolean(estado.jaSorteou?.[pessoaAtual]);

  if (!jaSorteou) {
    const protegido = Boolean(estado.protegido?.[pessoaAtual]);
    const pin = pedirPin(protegido);
    if (!pin) return;

    const resultado = await sortearNoServidor(pessoaAtual, pin);

    if (resultado.erro) {
      alert(resultado.erro);
      return;
    }

    mostrarRevelacao(pessoaAtual, resultado.amigo);
    return;
  }

  mostrarRevelacao(pessoaAtual);
});

btnVoltar.addEventListener("click", function () {
  pessoaAtual = "";
  if (typeof mostrarTela === "function" && typeof telaLista !== "undefined") {
    mostrarTela(telaLista);
  }
});
