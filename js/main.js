import { carregarEstado } from "./armazenamento.js";
import { desenharGrade } from "./acoes/listar.js";
import "./acoes/confirmar.js";
import "./acoes/refazer.js";

async function iniciar() {
  await carregarEstado();
  desenharGrade();
}

iniciar();
