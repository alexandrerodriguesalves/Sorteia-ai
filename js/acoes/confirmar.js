import { estado, sortearNoServidor } from "../armazenamento.js";
import { mostrarRevelacao, revelarAmigoSecreto } from "./revelar.js";
import {
  getPessoaAtual,
  setPessoaAtual,
  mostrarTela,
  telaLista,
} from "../telas.js";

const btnSim = document.getElementById("btn-sim");
const btnVoltar = document.getElementById("btn-voltar");

function pedirPin(protegido) {
  const mensagem = protegido
    ? "Digite o seu PIN de 4 dígitos para confirmar:"
    : "Crie um PIN de 4 dígitos para proteger o seu resultado:";

  const valor = window.prompt(mensagem);
  if (valor === null) return null;

  const pinLimpo = valor.trim();
  if (!/^\d{4}$/.test(pinLimpo)) {
    window.alert("O PIN deve conter exatamente 4 números.");
    return null;
  }

  return pinLimpo;
}

btnSim.addEventListener("click", async function () {
  const pessoaAtual = getPessoaAtual();
  if (!pessoaAtual) return;

  const jaSorteou = Boolean(estado.jaSorteou?.[pessoaAtual]);
  const protegido = Boolean(estado.protegido?.[pessoaAtual]);

  if (jaSorteou) {
    await revelarAmigoSecreto({
      nome: pessoaAtual,
      protegido,
    });
    return;
  }

  const pin = pedirPin(protegido);
  if (!pin) return;

  const resultado = await sortearNoServidor(pessoaAtual, pin);

  if (resultado.erro) {
    alert(resultado.erro);
    return;
  }

  mostrarRevelacao(pessoaAtual, resultado.amigo);
});

btnVoltar.addEventListener("click", function () {
  setPessoaAtual("");
  mostrarTela(telaLista);
});
