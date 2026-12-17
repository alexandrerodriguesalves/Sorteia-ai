import { carregarEstado } from "./armazenamento.js";
import { desenharGrade } from "./acoes/listar.js";

async function iniciar() {
  await carregarEstado();
  desenharGrade();
}

iniciar();
