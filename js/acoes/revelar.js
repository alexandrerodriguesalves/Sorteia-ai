const textoRevelar = document.getElementById("texto-revelar");
const nomeAmigo = document.getElementById("nome-amigo");
const btnOcultar = document.getElementById("btn-ocultar");

function mostrarRevelacao() {
  textoRevelar.textContent = pessoaAtual + ", seu amigo secreto é:";
  nomeAmigo.textContent = estado.amigos[pessoaAtual];
  mostrarTela(telaRevelar);
}

btnOcultar.addEventListener("click", function () {
  pessoaAtual = "";
  nomeAmigo.textContent = "";
  desenharGrade();
  mostrarTela(telaLista);
});
