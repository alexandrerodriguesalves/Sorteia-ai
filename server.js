require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");
const path = require("path");
const crypto = require("node:crypto");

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

function gerarHashPin(pin) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(pin), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verificarPin(pin, hashSalvo) {
  if (!hashSalvo || !pin) return false;
  const [salt, hashOriginal] = hashSalvo.split(":");
  if (!salt || !hashOriginal) return false;

  const hashTentativa = crypto.scryptSync(String(pin), salt, 64);
  const originalBuffer = Buffer.from(hashOriginal, "hex");

  if (hashTentativa.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(hashTentativa, originalBuffer);
}

function pinValido(pin) {
  return typeof pin === "string" && /^\d{4}$/.test(pin.trim());
}

async function iniciarBanco() {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS participantes (nome TEXT PRIMARY KEY, amigo TEXT, pin_hash TEXT)",
  );
  await pool.query(
    "ALTER TABLE participantes ADD COLUMN IF NOT EXISTS pin_hash TEXT",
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
    const resultado = await pool.query(
      "SELECT nome, amigo, pin_hash FROM participantes",
    );
    const jaSorteou = {};
    const protegido = {};

    for (let i = 0; i < resultado.rows.length; i++) {
      const row = resultado.rows[i];
      jaSorteou[row.nome] = row.amigo !== null;
      protegido[row.nome] = Boolean(row.pin_hash);
    }

    res.json({
      participantes: PARTICIPANTES,
      jaSorteou: jaSorteou,
      protegido: protegido,
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: "Erro ao ler o banco." });
  }
});


app.post("/api/sortear", async function (req, res) {
  const quem = String(req.body?.quem || "").trim();
  const pin = String(req.body?.pin || "").trim();

  if (PARTICIPANTES.indexOf(quem) === -1) {
    return res.status(400).json({ erro: "Nome inválido." });
  }

  if (!pinValido(pin)) {
    return res
      .status(400)
      .json({ erro: "Informe um PIN numérico de 4 dígitos." });
  }

  const cliente = await pool.connect();

  try {
    await cliente.query("BEGIN");

    const resultado = await cliente.query(
      "SELECT nome, amigo, pin_hash FROM participantes FOR UPDATE",
    );

    const amigos = {};
    const hashes = {};
    const jaTirados = [];

    for (let i = 0; i < resultado.rows.length; i++) {
      const row = resultado.rows[i];
      amigos[row.nome] = row.amigo;
      hashes[row.nome] = row.pin_hash;

      if (row.amigo !== null) {
        jaTirados.push(row.amigo);
      }
    }

    
    if (amigos[quem] !== null) {
      if (hashes[quem] && !verificarPin(pin, hashes[quem])) {
        await cliente.query("ROLLBACK");
        return res.status(401).json({ erro: "PIN incorreto." });
      }

      if (!hashes[quem]) {
        const novoHash = gerarHashPin(pin);
        await cliente.query(
          "UPDATE participantes SET pin_hash = $1 WHERE nome = $2",
          [novoHash, quem],
        );
      }

      await cliente.query("COMMIT");
      return res.json({ amigo: amigos[quem] });
    }

    
    if (hashes[quem] && !verificarPin(pin, hashes[quem])) {
      await cliente.query("ROLLBACK");
      return res.status(401).json({ erro: "PIN incorreto." });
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
        erro: "Não foi possível sortear. Peça para refazer o sorteio.",
      });
    }

    const pinHashFinal = hashes[quem] || gerarHashPin(pin);

    await cliente.query(
      "UPDATE participantes SET amigo = $1, pin_hash = $2 WHERE nome = $3",
      [escolhido, pinHashFinal, quem],
    );
    await cliente.query("COMMIT");

    res.json({ amigo: escolhido, pinCriado: !hashes[quem] });
  } catch (erro) {
    await cliente.query("ROLLBACK");
    console.error(erro);
    res.status(500).json({ erro: "Erro ao sortear." });
  } finally {
    cliente.release();
  }
});

app.post("/api/revelar", async function (req, res) {
  const nome = String(req.body?.nome || "").trim();
  const pin = String(req.body?.pin || "").trim();

  if (PARTICIPANTES.indexOf(nome) === -1) {
    return res.status(400).json({ erro: "Participante inválido." });
  }

  if (!pinValido(pin)) {
    return res
      .status(400)
      .json({ erro: "Informe um PIN numérico de 4 dígitos." });
  }

  try {
    const { rows } = await pool.query(
      "SELECT nome, amigo, pin_hash FROM participantes WHERE nome = $1",
      [nome],
    );

    const participante = rows[0];
    if (!participante) {
      return res.status(404).json({ erro: "Participante não encontrado." });
    }

    if (!participante.amigo) {
      return res
        .status(400)
        .json({ erro: "Esse participante ainda não realizou o sorteio." });
    }

    if (!participante.pin_hash) {
      const novoHash = gerarHashPin(pin);
      await pool.query(
        "UPDATE participantes SET pin_hash = $1 WHERE nome = $2",
        [novoHash, nome],
      );
      return res.json({
        nome: participante.nome,
        amigo: participante.amigo,
        pinCriado: true,
      });
    }

    if (!verificarPin(pin, participante.pin_hash)) {
      return res.status(401).json({ erro: "PIN incorreto." });
    }

    return res.json({
      nome: participante.nome,
      amigo: participante.amigo,
      pinCriado: false,
    });
  } catch (err) {
    console.error("Erro ao revelar amigo secreto:", err);
    return res
      .status(500)
      .json({ erro: "Erro interno ao consultar o sorteio." });
  }
});

app.post("/api/refazer", async function (req, res) {
  var senhaAdmin = process.env.ADMIN_SENHA;
  var senha = String(req.body?.senha || "");

  if (!senhaAdmin) {
    return res
      .status(500)
      .json({ erro: "ADMIN_SENHA não configurada no servidor." });
  }

  if (senha !== senhaAdmin) {
    return res.status(401).json({ erro: "Senha de administrador incorreta." });
  }

  try {
    await pool.query("UPDATE participantes SET amigo = NULL, pin_hash = NULL");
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
