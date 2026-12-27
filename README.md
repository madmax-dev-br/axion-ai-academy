# Axion IA

Curso aberto de inteligência artificial em português: https://madmax-dev-br.github.io/axion-ai-academy/

São 69 aulas em 15 semanas (0 a 14). Quem começa precisa saber somar e multiplicar. O curso ensina o resto: Python, a matemática necessária, aprendizado de máquina, redes neurais, Transformers, LLMs atuais (atenção econômica, MoE, prefill, janela de contexto, modelos locais, harness), geração de imagem e áudio, RAG, agentes e como colocar um modelo em produção.

## O que tem

- Aulas com exemplo resolvido passo a passo, código que roda na página, exercícios com solução e quiz.
- 17 exercícios de Python com testes automáticos, executados no navegador.
- 6 simuladores visuais, entre eles uma rede neural treinando ao vivo e um mapa de atenção.
- 6 terminais de cluster simulados, com saídas gravadas, para treinar diagnóstico. Não são máquinas reais.
- Cartões de revisão espaçada, folha de fórmulas e glossário.
- Prova final com 56 questões, projeto final e um certificado autodeclarado, sem verificação externa.

O progresso fica salvo no navegador e pode ser exportado. Quem entra com o Google guarda o progresso na conta e continua em outro aparelho.

## Rodar no seu computador

```bash
npm install
npm run dev
```

O laboratório opcional em Docker fica em `docker-lab/`:

```bash
cd docker-lab
docker compose up --build
```

## Editar o curso

O conteúdo está em `src/data/`. Leia antes o [guia de escrita e visual](docs/ESTILO.md).

```bash
npm run validar
npm run build
```

`npm run validar` confere fórmulas, quizzes, código e saídas esperadas. Ele usa um ambiente Python em `.venv` com numpy, pandas, scikit-learn e matplotlib.

## Conta e progresso

O login e o progresso usam o projeto `axion-ai-academy` no Firebase. O código está em `src/conta/` e as regras de acesso, em `firestore.rules`: cada pessoa só lê, grava e apaga o próprio progresso.

```bash
npm run testar:mescla
firebase emulators:exec --only firestore "npm run testar:regras"
firebase deploy --only firestore
```

O segundo comando precisa do Firebase CLI e de Java. Para abrir o site ligado aos emuladores, use `VITE_FIREBASE_EMULADOR=1 npm run dev`.
