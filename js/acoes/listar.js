const grade = document.getElementById("grade");
const progresso = document.getElementById("progresso");
const avisoFim = document.getElementById("aviso-fim");
const nomeConfirmar = document.getElementById("nome-confirmar");


function desenharGrade() {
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

  if (total === estado.participantes.length) {
    avisoFim.hidden = false;
  } else {
    avisoFim.hidden = true;
  }
}


grade.addEventListener("click", function (evento) {
  const nome = evento.target.dataset.nome;

  if (nome !== undefined) {
    pessoaAtual = nome;
    nomeConfirmar.textContent = nome;
    mostrarTela(telaConfirmar);
  }
});
