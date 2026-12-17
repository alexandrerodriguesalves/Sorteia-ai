export const telaLista = document.getElementById("tela-lista");
export const telaConfirmar = document.getElementById("tela-confirmar");
export const telaRevelar = document.getElementById("tela-revelar");

let pessoaAtual = "";

export function getPessoaAtual() {
  return pessoaAtual;
}

export function setPessoaAtual(nome) {
  pessoaAtual = nome || "";
}

export function mostrarTela(tela) {
  telaLista.hidden = true;
  telaConfirmar.hidden = true;
  telaRevelar.hidden = true;
  if (tela) {
    tela.hidden = false;
  }
}
