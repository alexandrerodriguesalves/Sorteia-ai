export let estado = {
  participantes: [],
  jaSorteou: {},
  protegido: {},
};

export async function carregarEstado() {
  const resposta = await fetch("/api/estado");
  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || "Erro ao carregar o estado do sorteio.");
  }

  estado = {
    participantes: dados.participantes || [],
    jaSorteou: dados.jaSorteou || {},
    protegido: dados.protegido || {},
  };

  return estado;
}

export async function sortearNoServidor(quem, pin) {
  const resposta = await fetch("/api/sortear", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quem, pin }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    return { erro: dados.erro || "Erro ao realizar o sorteio." };
  }

  if (estado.jaSorteou) {
    estado.jaSorteou[quem] = true;
  }
  if (estado.protegido) {
    estado.protegido[quem] = true;
  }

  return { amigo: dados.amigo, pinCriado: dados.pinCriado };
}

export async function solicitarRevelacao(nome, pin) {
  const resposta = await fetch("/api/revelar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, pin }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || "Não foi possível revelar o resultado.");
  }

  if (estado.protegido) {
    estado.protegido[nome] = true;
  }

  return dados;
}

export async function refazerNoServidor(quem, pin) {
  const resposta = await fetch("/api/refazer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quem, pin }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || "Erro ao refazer o sorteio.");
  }

  estado = {
    participantes: estado.participantes,
    jaSorteou: {},
    protegido: {},
  };

  return dados;
}
