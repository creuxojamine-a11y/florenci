# Manual de uso

## 1. Requisitos
- Docker instalado e rodando
- Docker Compose instalado
- Internet para baixar as imagens

## 2. Instalar Docker
No Ubuntu/Debian:
```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg lsb-release
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Ative o Docker para iniciar com o sistema:
```bash
sudo systemctl enable docker
sudo systemctl start docker
```

## 3. Rodar o projeto
Na pasta do projeto:
```bash
docker compose up --build -d
```

## 4. Acessar a aplicação
- Frontend: http://localhost:8080

## 5. Parar o projeto
```bash
docker compose down
```

## 6. Como usar a interface
1. Preencha o nome do negócio.
2. Informe o tipo de negócio.
3. Defina o canal de entrada.
4. Informe o canal de destino.
5. Selecione WhatsApp Web ou API.
6. Informe o modelo IA e a chave.
7. Clique em Explicar fluxo.
8. Digite uma mensagem de teste.
9. Clique em Testar.
10. Se tudo estiver certo, clique em Aprovar.
