# Controle de acesso NFC

Simulador web de um sistema de controle de acesso por NFC. Cada cartão tem um UID, como uma tag NFC real, além de um perfil e um status. O "leitor" aplica as regras de acesso, libera ou nega a entrada e registra cada tentativa em um histórico com data e hora.

**🔗 Demo:** https://jani07-lab.github.io/controle-acesso-nfc/

## Funcionalidades

- Leitura simulada de cartões NFC, com resposta visual de acesso liberado ou negado
- Cadastro e remoção de cartões, com UID gerado no formato de uma tag NFC
- Regras de acesso:
  - o cartão precisa estar **ativo**
  - **visitantes** só entram em horário comercial (8h–18h)
- Histórico das tentativas com data, hora e motivo
- Dados salvos no navegador com `localStorage`
- Acessível pelo teclado (Enter ou Espaço "aproxima" o cartão)

## Tecnologias

HTML, CSS e JavaScript puro, sem bibliotecas.

## Como rodar

Abra o arquivo `index.html` no navegador. Não precisa instalar nada.

## Próximos passos

- Ler tags NFC de verdade com a [Web NFC API](https://developer.mozilla.org/en-US/docs/Web/API/Web_NFC_API) (Chrome no Android) ou com um leitor RC522 ligado a um Arduino ou ESP32
- Guardar cartões e histórico em um banco SQL, com uma API em Java ou Node.js

---

### English

Web simulator of an NFC access control system. Each card has a UID (like a real NFC tag), a role and a status. The reader applies access rules, grants or denies entry, and logs every attempt with a timestamp. Built with plain HTML, CSS and JavaScript. Data is stored in `localStorage`.

Feito por **Janielly Benicio**.
