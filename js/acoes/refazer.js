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

  const senha = window.prompt("Digite a senha de administrador:");
  if (senha === null) return;

  try {
    await refazerNoServidor(senha);
    await carregarEstado();
    desenharGrade();
    mostrarTela(telaLista);
  } catch (erro) {
    window.alert(erro.message);
  }
});
