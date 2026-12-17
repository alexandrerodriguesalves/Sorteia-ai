const btnSim = document.getElementById("btn-sim");
const btnVoltar = document.getElementById("btn-voltar");

btnSim.addEventListener("click", function () {
  if (!jaTirou(pessoaAtual)) {
    const amigo = escolherAmigo(pessoaAtual);

    if (amigo === null) {
      alert("Não foi possível sortear. Tente refazer o sorteio.");
      return;
    }

    estado.pares[pessoaAtual] = amigo;
    salvarEstado();
  }

  mostrarRevelacao();
});


btnVoltar.addEventListener("click", function () {
  pessoaAtual = "";
  mostrarTela(telaLista);
});
