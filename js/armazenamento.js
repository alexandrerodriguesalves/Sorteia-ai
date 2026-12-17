
let estado = { participantes: [], amigos: {} };

async function carregarEstado() {
  const resposta = await fetch("/api/estado");
  estado = await resposta.json();
}


async function sortearNoServidor(quem) {
  const resposta = await fetch("/api/sortear", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quem: quem }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    return { erro: dados.erro };
  }

  return { amigo: dados.amigo };
}


async function refazerNoServidor() {
  await fetch("/api/refazer", { method: "POST" });
}
