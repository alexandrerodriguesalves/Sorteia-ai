import { estado } from "../armazenamento.js";
import { revelarAmigoSecreto } from "./revelar.js";

const grade = document.getElementById("grade");
const progresso = document.getElementById("progresso");
const avisoFim = document.getElementById("aviso-fim");
const nomeConfirmar = document.getElementById("nome-confirmar");

function jaTirou(nome) {
  return Boolean(estado.jaSorteou && estado.jaSorteou[nome]);
}

function contarQuemTirou() {
  return estado.participantes.filter(function (nome) {
    return jaTirou(nome);
  }).length;
}

export function desenharGrade() {
  grade.innerHTML = "";

  for (let i = 0; i < estado.participantes.length; i++) {
    const nome = estado.participantes[i];
    const botao = document.createElement("button");

    botao.className = "btn-nome";
    botao.dataset.nome = nome;
    botao.textContent = nome;

    if (jaTirou(nome)) {
      botao.classList.add("ja-tirou");
      botao.textContent = nome + " ✓";
    }

    grade.appendChild(botao);
  }

  const total = contarQuemTirou();
  progresso.textContent =
    total + " de " + estado.participantes.length + " já tiraram";

  avisoFim.hidden = total !== estado.participantes.length;
}

grade.addEventListener("click", async function (evento) {
  const botao = evento.target.closest("[data-nome]");
  if (!botao) return;

  const nome = botao.dataset.nome;
  if (typeof pessoaAtual !== "undefined") {
    pessoaAtual = nome;
  }

  if (jaTirou(nome)) {
    await revelarAmigoSecreto({
      nome: nome,
      protegido: Boolean(estado.protegido && estado.protegido[nome]),
    });
    return;
  }

  nomeConfirmar.textContent = nome;
  if (
    typeof mostrarTela === "function" &&
    typeof telaConfirmar !== "undefined"
  ) {
    mostrarTela(telaConfirmar);
  }
});
