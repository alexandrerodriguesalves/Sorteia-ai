const telaLista = document.getElementById("tela-lista");
const telaConfirmar = document.getElementById("tela-confirmar");
const telaRevelar = document.getElementById("tela-revelar");


let pessoaAtual = "";


function mostrarTela(tela) {
  telaLista.hidden = true;
  telaConfirmar.hidden = true;
  telaRevelar.hidden = true;
  tela.hidden = false;
}
