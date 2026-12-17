function contarQuemTirou() {
  let total = 0;

  for (const nome in estado.pares) {
    total = total + 1;
  }

  return total;
}

function jaFoiTirado(nome) {
  for (const quem in estado.pares) {
    if (estado.pares[quem] === nome) {
      return true;
    }
  }

  return false;
}

function jaTirou(nome) {
  if (estado.pares[nome] === undefined) {
    return false;
  }

  return true;
}

function sorteioContinuaPossivel(quem, escolhido) {
  const faltamTirar = [];
  const faltamSerTirados = [];

  for (let i = 0; i < PARTICIPANTES.length; i++) {
    const nome = PARTICIPANTES[i];

    if (!jaTirou(nome) && nome !== quem) {
      faltamTirar.push(nome);
    }

    if (!jaFoiTirado(nome) && nome !== escolhido) {
      faltamSerTirados.push(nome);
    }
  }

  if (faltamTirar.length === 1 && faltamSerTirados.length === 1) {
    if (faltamTirar[0] === faltamSerTirados[0]) {
      return false;
    }
  }

  return true;
}

function podeTirar(quem, escolhido) {
  if (RESTRICOES[quem] === undefined) {
    return true;
  }

  const bloqueados = RESTRICOES[quem];

  for (let i = 0; i < bloqueados.length; i++) {
    if (bloqueados[i] === escolhido) {
      return false;
    }
  }

  return true;
}
function escolherAmigo(quem) {
  const candidatos = [];

  for (let i = 0; i < PARTICIPANTES.length; i++) {
    const nome = PARTICIPANTES[i];

    if (
      nome !== quem &&
      !jaFoiTirado(nome) &&
      sorteioContinuaPossivel(quem, nome) &&
      podeTirar(quem, nome)
    ) {
      candidatos.push(nome);
    }
  }

  if (candidatos.length === 0) {
    return null;
  }

  const posicao = Math.floor(Math.random() * candidatos.length);
  return candidatos[posicao];
}