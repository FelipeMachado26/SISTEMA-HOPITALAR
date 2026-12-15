# Sistema Hospitalar

Projeto de sistema para ambiente hospitalar, desenvolvido com back-end em Node.js/TypeScript e front-end em HTML, CSS e JavaScript. A aplicação conta com API, integração com banco de dados PostgreSQL e ambiente conteinerizado com Docker.

## Tecnologias

- Node.js
- TypeScript
- Express
- APIs REST
- PostgreSQL (driver `pg`)
- Axios
- HTML5, CSS3 e JavaScript (pasta `front-and`)
- Docker / Docker Compose
- dotenv e CORS

## Estrutura do projeto

- `src/` — código-fonte do back-end
- `front-and/` — interface web (HTML, CSS e JavaScript)
- `docker-compose.yaml` — configuração dos serviços com Docker
- `tsconfig.json` — configuração do TypeScript

## Como rodar

Pré-requisitos: Node.js instalado e um banco PostgreSQL disponível (local ou via Docker).

```bash
# Clone o repositório
git clone https://github.com/FelipeMachado26/SISTEMA-HOPITALAR.git
cd SISTEMA-HOPITALAR

# Instale as dependências
npm install
```

Configure as variáveis de ambiente em um arquivo `.env` na raiz do projeto (credenciais do banco de dados etc.). Se preferir, suba os serviços com Docker:

```bash
docker compose up -d
```

Em modo de desenvolvimento (com recarregamento automático):

```bash
npm run dev
```

Para compilar e rodar a versão de produção:

```bash
npm run build
npm start
```

## Autor

Felipe Machado — [github.com/FelipeMachado26](https://github.com/FelipeMachado26)
