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
  await refazerNoServidor();
  await carregarEstado();
  desenharGrade();
  mostrarTela(telaLista);
});
