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

O progresso fica salvo no navegador e pode ser exportado.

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
