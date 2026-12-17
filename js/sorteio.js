function contarQuemTirou() {
  let total = 0;

  for (const nome in estado.amigos) {
    if (estado.amigos[nome] !== null) {
      total = total + 1;
    }
  }

  return total;
}

function jaTirou(nome) {
  return estado.amigos[nome] !== null && estado.amigos[nome] !== undefined;
}
