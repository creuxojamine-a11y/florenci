# Documentação do projeto

## Visão geral
Este projeto é uma interface simples para montar e testar fluxos de automação a partir de uma conversa. Ele foi pensado para que o usuário preencha dados reais do negócio, veja como o fluxo funciona, teste com uma mensagem real e só depois aprove.

## O que faz
- coleta dados do negócio
- permite escolher canal de entrada e destino
- permite configurar conexão com WhatsApp Web ou API
- permite informar modelo e chave de IA
- mostra o processo de teste passo a passo
- permite solicitar ajustes antes da aprovação

## Ferramentas usadas
- React 18
- TypeScript
- Vite
- Nginx para containerização
- Docker e Docker Compose

## Estrutura do projeto
- src/App.tsx: interface principal
- src/flowUtils.ts: regras de processamento e resumo do fluxo
- public/: arquivos estáticos
- Dockerfile: imagem do frontend
- docker-compose.yml: execução do frontend

## Como funciona
1. O usuário preenche os dados do negócio.
2. Escolhe o canal de entrada e destino.
3. Define a forma de conexão e o agente IA.
4. Clica em Explicar fluxo.
5. Testa com uma mensagem real.
6. Se estiver tudo certo, aprova.

## Como executar localmente
```bash
npm install
npm run dev
```

A aplicação fica disponível em http://localhost:5173.

## Como executar com Docker
```bash
docker compose up --build
```

A aplicação fica disponível em http://localhost:8080.
