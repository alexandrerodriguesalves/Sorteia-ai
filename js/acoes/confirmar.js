const btnSim = document.getElementById("btn-sim");
const btnVoltar = document.getElementById("btn-voltar");


btnSim.addEventListener("click", async function () {
  if (!jaTirou(pessoaAtual)) {
    const resultado = await sortearNoServidor(pessoaAtual);

    if (resultado.erro) {
      alert(resultado.erro);
      return;
    }

    estado.amigos[pessoaAtual] = resultado.amigo;
  }

  mostrarRevelacao();
});

btnVoltar.addEventListener("click", function () {
  pessoaAtual = "";
  mostrarTela(telaLista);
});
