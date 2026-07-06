# Fluxo de automação por chat

Este projeto é uma interface simples para montar e testar fluxos de automação a partir de uma conversa. Ele foi pensado para que o usuário informe os dados do negócio, veja como o fluxo funcionará, teste com uma mensagem real e só depois aprove.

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
- Nginx
- Docker e Docker Compose

## Estrutura principal
- src/App.tsx: interface principal
- src/flowUtils.ts: regras de processamento e resumo do fluxo
- docs/README.md: documentação técnica
- docs/MANUAL.md: manual de uso e execução
- Dockerfile: imagem do frontend
- docker-compose.yml: execução com Docker

## Executar localmente
```bash
npm install
npm run dev
```

A aplicação fica disponível em http://localhost:5173.

## Executar com Docker
```bash
docker compose up --build -d
```

A aplicação fica disponível em http://localhost:8080.

## Documentação
- [docs/README.md](docs/README.md)
- [docs/MANUAL.md](docs/MANUAL.md)
