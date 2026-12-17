
function carregarEstado() {
  const listaAtual = PARTICIPANTES.join("|");
  const salvo = localStorage.getItem(CHAVE);

  if (salvo !== null) {
    const dados = JSON.parse(salvo);

    if (dados.lista === listaAtual) {
      return dados;
    }
  }

  return { lista: listaAtual, pares: {} };
}

let estado = carregarEstado();

function salvarEstado() {
  localStorage.setItem(CHAVE, JSON.stringify(estado));
}
