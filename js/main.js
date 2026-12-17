
async function iniciar() {
  try {
    await carregarEstado();
    desenharGrade();
    mostrarTela(telaLista);
  } catch (erro) {
    alert("Não foi possível carregar. Atualize a página.");
  }
}

iniciar();
