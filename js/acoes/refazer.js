import { carregarEstado, refazerNoServidor } from "../armazenamento.js";
import { desenharGrade } from "./listar.js";
import { mostrarTela, telaLista } from "../telas.js";

const btnRefazer = document.getElementById("btn-refazer");

let aguardandoConfirmacao = false;
let temporizador = null;

function cancelarRefazer() {
  clearTimeout(temporizador);
  aguardandoConfirmacao = false;
  btnRefazer.textContent = "Refazer sorteio";
  btnRefazer.classList.remove("confirmar");
}

btnRefazer.addEventListener("click", async function () {
  if (aguardandoConfirmacao === false) {
    aguardandoConfirmacao = true;
    btnRefazer.textContent = "Toque de novo para apagar";
    btnRefazer.classList.add("confirmar");
    temporizador = setTimeout(cancelarRefazer, 4000);
    return;
  }

  cancelarRefazer();

  const quem = window.prompt("Digite o seu nome para confirmar:");
  if (quem === null) return;

  const pin = window.prompt("Digite o seu PIN de 4 dígitos:");
  if (pin === null) return;

  try {
    await refazerNoServidor(quem.trim(), pin.trim());
    await carregarEstado();
    desenharGrade();
    mostrarTela(telaLista);
  } catch (erro) {
    window.alert(erro.message);
  }
});

