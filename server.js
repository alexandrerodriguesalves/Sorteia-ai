require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");
const path = require("path");


const PARTICIPANTES = [
  "Alex",
  "Sara",
  "Fernanda",
  "Jocelia",
  "Elyssa",
  "Emerson",
  "Samara",
  "Raylane",
  "Luisa",
];

const RESTRICOES = {
  Emerson: ["Alex"],
};

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const app = express();
app.use(express.json());

app.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "index.html"));
});
app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));

async function iniciarBanco() {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS participantes (nome TEXT PRIMARY KEY, amigo TEXT)",
  );

  for (let i = 0; i < PARTICIPANTES.length; i++) {
    await pool.query(
      "INSERT INTO participantes (nome) VALUES ($1) ON CONFLICT (nome) DO NOTHING",
      [PARTICIPANTES[i]],
    );
  }
}

function podeTirar(quem, alvo) {
  const bloqueados = RESTRICOES[quem] || [];
  return quem !== alvo && bloqueados.indexOf(alvo) === -1;
}


function temSolucao(faltam, alvos) {
  if (faltam.length === 0) {
    return true;
  }

  const quem = faltam[0];
  const restantes = faltam.slice(1);

  for (let i = 0; i < alvos.length; i++) {
    const alvo = alvos[i];

    if (podeTirar(quem, alvo)) {
      const novosAlvos = alvos.slice(0, i).concat(alvos.slice(i + 1));

      if (temSolucao(restantes, novosAlvos)) {
        return true;
      }
    }
  }

  return false;
}


function embaralhar(lista) {
  const copia = lista.slice();

  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }

  return copia;
}

app.get("/api/estado", async function (req, res) {
  try {
    const resultado = await pool.query("SELECT nome, amigo FROM participantes");
    const amigos = {};

    for (let i = 0; i < resultado.rows.length; i++) {
      amigos[resultado.rows[i].nome] = resultado.rows[i].amigo;
    }

    res.json({ participantes: PARTICIPANTES, amigos: amigos });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: "Erro ao ler o banco." });
  }
});


app.post("/api/sortear", async function (req, res) {
  const quem = req.body.quem;

  if (PARTICIPANTES.indexOf(quem) === -1) {
    return res.status(400).json({ erro: "Nome inv├ílido." });
  }

  const cliente = await pool.connect();

  try {
    await cliente.query("BEGIN");


    const resultado = await cliente.query(
      "SELECT nome, amigo FROM participantes FOR UPDATE",
    );

    const amigos = {};
    const jaTirados = [];

    for (let i = 0; i < resultado.rows.length; i++) {
      amigos[resultado.rows[i].nome] = resultado.rows[i].amigo;

      if (resultado.rows[i].amigo !== null) {
        jaTirados.push(resultado.rows[i].amigo);
      }
    }

  
    if (amigos[quem] !== null) {
      await cliente.query("COMMIT");
      return res.json({ amigo: amigos[quem] });
    }


    const faltamTirar = PARTICIPANTES.filter(function (n) {
      return n !== quem && amigos[n] === null;
    });
    const alvosLivres = PARTICIPANTES.filter(function (n) {
      return jaTirados.indexOf(n) === -1;
    });

    const candidatos = embaralhar(
      alvosLivres.filter(function (n) {
        return podeTirar(quem, n);
      }),
    );

    let escolhido = null;

    for (let i = 0; i < candidatos.length; i++) {
      const restam = alvosLivres.filter(function (n) {
        return n !== candidatos[i];
      });

      if (temSolucao(faltamTirar, restam)) {
        escolhido = candidatos[i];
        break;
      }
    }

    if (escolhido === null) {
      await cliente.query("ROLLBACK");
      return res.status(409).json({
        erro: "N├úo foi poss├¡vel sortear. Pe├ºa para refazer o sorteio.",
      });
    }

    await cliente.query("UPDATE participantes SET amigo = $1 WHERE nome = $2", [
      escolhido,
      quem,
    ]);
    await cliente.query("COMMIT");

    res.json({ amigo: escolhido });
  } catch (erro) {
    await cliente.query("ROLLBACK");
    console.error(erro);
    res.status(500).json({ erro: "Erro ao sortear." });
  } finally {
    cliente.release();
  }
});

app.post("/api/refazer", async function (req, res) {
  try {
    await pool.query("UPDATE participantes SET amigo = NULL");
    res.json({ ok: true });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: "Erro ao refazer." });
  }
});

const PORT = process.env.PORT || 3000;

iniciarBanco()
  .then(function () {
    app.listen(PORT, function () {
      console.log("Servidor rodando na porta " + PORT);
    });
  })
  .catch(function (erro) {
    console.error(erro);
    process.exit(1);
  });
