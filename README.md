# 🎁 Sorteia Aí • Amigo Secreto

Site simples para fazer amigo secreto. Cada pessoa toca no próprio nome, confirma que é ela e vê quem tirou. Não precisa de servidor, banco de dados nem instalação.

## Como usar

1. Abra o `index.html` no navegador.
2. Cada pessoa toca no próprio nome na lista.
3. Confirme em **Sim, sou eu**.
4. Veja o amigo secreto e toque em **Ocultar e passar** para passar o celular para a próxima pessoa.

Quando todos tiverem tirado, aparece a mensagem de fim.

## Como mudar os participantes

Abra `js/config.js` e edite a lista `PARTICIPANTES`:

```javascript
const PARTICIPANTES = [
  "Fernanda",
  "Alex",
  "Sara",
];
```

Use pelo menos 3 nomes.

## Refazer o sorteio

Clique em **Refazer sorteio** e depois em **Toque de novo para apagar**. Isso apaga o sorteio salvo no navegador e permite sortear de novo.

## Estrutura do projeto

```
amigo-secreto/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── config.js
    ├── armazenamento.js
    ├── sorteio.js
    ├── telas.js
    ├── main.js
    └── acoes/
        ├── listar.js
        ├── confirmar.js
        ├── revelar.js
        └── refazer.js
```

## Tecnologias

HTML, CSS e JavaScript puro.
