<div align="center">

# CyberUF

### Plataforma educativa de conscientização sobre phishing e segurança da informação

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Java](https://img.shields.io/badge/Java_17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

Universidade Federal do Paraná — UFPR  
Tecnologia em Análise e Desenvolvimento de Sistemas — TADS

</div>

---

## Sobre o projeto

O CyberUF é uma plataforma educativa desenvolvida com o objetivo de contribuir para a conscientização sobre segurança da informação em instituições de ensino superior.

A aplicação apresenta situações fictícias de phishing, permitindo que os participantes identifiquem possíveis ameaças digitais, recebam feedback educativo e acompanhem seu desempenho ao longo dos treinamentos.

O projeto foi desenvolvido no contexto acadêmico da Universidade Federal do Paraná (UFPR), estando relacionado ao artigo científico:

> Segurança de Dados em Instituições de Ensino Superior: Análise da Conscientização sobre Phishing e Prototipação de Plataforma Educativa com PMBOK e Práticas Ágeis.

A plataforma evoluiu de um protótipo de interface para uma aplicação Full Stack, integrando frontend, backend, autenticação, persistência de dados e análise de indicadores institucionais.

## Objetivos

- Promover a conscientização sobre phishing.
- Incentivar boas práticas de segurança digital.
- Simular situações comuns de ameaças no ambiente acadêmico.
- Oferecer feedback educativo sobre as decisões dos participantes.
- Permitir o acompanhamento individual do desempenho.
- Disponibilizar indicadores agregados por instituição.
- Apoiar futuras atividades acadêmicas de conscientização e pesquisa.

## Funcionalidades

### Cadastro e autenticação

- Cadastro de usuários com e-mail e senha.
- Seleção da instituição de ensino superior.
- Pesquisa de instituições por nome, sigla ou estado.
- Identificação de instituições públicas e privadas.
- Login e logout.
- Gerenciamento de sessões.
- Consulta do perfil individual.
- Proteção de rotas da API.

### Simulador de phishing

- Dez cenários educativos fictícios.
- Simulação de e-mails, mensagens e páginas web.
- Apresentação aleatória dos cenários.
- Classificação de situações legítimas ou suspeitas.
- Feedback educativo após cada resposta.
- Explicação dos indicadores de phishing.
- Recomendações de segurança.
- Cálculo de acertos, erros e aproveitamento.
- Validação da pontuação no backend.
- Registro permanente dos treinamentos autenticados.

### Dashboard

- Indicadores agregados dos treinamentos.
- Quantidade de participantes elegíveis para divulgação.
- Média geral de aproveitamento.
- Média das instituições públicas.
- Média das instituições privadas.
- Comparação por categoria institucional.
- Comparação entre instituições com amostras suficientes.
- Representação visual dos indicadores.
- Identificação de amostras insuficientes.

### Histórico individual

- Consulta dos treinamentos realizados.
- Data e horário de conclusão.
- Quantidade de acertos e erros.
- Percentual de aproveitamento.
- Paginação dos resultados.
- Ordenação cronológica.
- Isolamento dos dados entre usuários.

### Central de aprendizado

- Conteúdos educativos sobre phishing.
- Proteção de dados pessoais.
- Segurança de senhas.
- Identificação de mensagens fraudulentas.
- Prevenção de ameaças digitais.
- Boas práticas de segurança da informação.

### Modo visitante

A plataforma permite que visitantes acessem os conteúdos educativos e realizem o simulador sem criar uma conta.

Nesse modo, os resultados são mantidos temporariamente na memória da aplicação e não são registrados no PostgreSQL.

---

## Tecnologias utilizadas

### Frontend

| Tecnologia | Finalidade |
|---|---|
| Angular | Desenvolvimento da interface |
| TypeScript | Linguagem de programação |
| HTML | Estrutura das páginas |
| CSS | Estilização e responsividade |
| Angular Signals | Gerenciamento de estado |
| Reactive Forms | Formulários e validações |
| Angular Router | Navegação entre páginas |
| RxJS | Operações assíncronas |
| HttpClient | Comunicação com a API |

### Backend

| Tecnologia | Finalidade |
|---|---|
| Java 17 | Linguagem de programação |
| Spring Boot | Desenvolvimento da aplicação |
| Spring MVC | API REST |
| Spring Security | Autenticação e autorização |
| Spring Data JPA | Persistência de entidades |
| Hibernate | Mapeamento objeto-relacional |
| JdbcTemplate | Consultas SQL e indicadores |
| Jakarta Validation | Validação de dados |
| BCrypt | Proteção das senhas |
| Maven | Gerenciamento de dependências e build |

### Banco de dados

| Tecnologia | Finalidade |
|---|---|
| PostgreSQL 18 | Banco de dados relacional |
| Flyway | Versionamento do banco |
| SQL | Consultas e operações de persistência |

### Testes e desenvolvimento

| Tecnologia | Finalidade |
|---|---|
| JUnit | Testes automatizados do backend |
| Mockito | Simulação de dependências |
| Vitest | Testes automatizados do frontend |
| Git | Controle de versão |
| GitHub | Repositório remoto |
| PowerShell | Automação do ambiente local |
| npm | Gerenciamento de dependências frontend |

---

## Arquitetura do sistema

O CyberUF utiliza uma arquitetura Full Stack organizada em camadas, separando a interface, as regras de negócio, os mecanismos de segurança e a persistência dos dados.

```mermaid
flowchart TD
    A[Usuário] --> B[Frontend Angular]
    B --> C[API REST]
    C --> D[Spring Security]
    D --> E[Controllers]
    E --> F[Services]
    F --> G[Repositories]
    G --> H[(PostgreSQL)]
    I[Flyway] --> H
```

### Camada de apresentação

Responsável pela interface, navegação, formulários, apresentação dos treinamentos e visualização dos indicadores.

### Camada de segurança

Responsável pela autenticação, autorização, proteção CSRF, gerenciamento de sessões e limitação de requisições de autenticação.

### Camada de controle

Responsável pelo recebimento das requisições HTTP, validação dos dados e retorno das respostas da API.

### Camada de serviço

Responsável pelas regras de negócio, cálculo de pontuação, gerenciamento de usuários, histórico e indicadores institucionais.

### Camada de persistência

Responsável pelas operações de consulta e armazenamento dos dados no PostgreSQL.

---

## Estrutura do projeto

```text
cyberuf/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── br/ufpr/tads/cyberuf/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── model/
│   │   │   │       ├── repository/
│   │   │   │       ├── service/
│   │   │   │       └── CyberufApplication.java
│   │   │   └── resources/
│   │   │       ├── db/
│   │   │       │   └── migration/
│   │   │       ├── application.properties
│   │   │       └── application-production.properties
│   │   └── test/
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── data/
│   │       ├── layout/
│   │       ├── models/
│   │       ├── pages/
│   │       ├── services/
│   │       └── shared/
│   ├── angular.json
│   ├── package.json
│   ├── package-lock.json
│   └── proxy.conf.json
│
├── scripts/
│   ├── start-backend.ps1
│   ├── build-release.ps1
│   └── start-release.ps1
│
└── README.md
```

## Modelagem do banco de dados

```mermaid
erDiagram
    INSTITUICOES ||--o{ USUARIOS : possui
    USUARIOS ||--o{ RESULTADOS_TREINAMENTO : realiza
    INSTITUICOES ||--o{ RESULTADOS_TREINAMENTO : associa

    INSTITUICOES {
        bigint id PK
        int codigo_emec
        varchar nome
        varchar sigla
        varchar categoria
        char uf
        boolean ativa
        timestamptz criada_em
    }

    USUARIOS {
        uuid id PK
        varchar email
        varchar senha_hash
        bigint id_instituicao FK
        timestamptz criado_em
    }

    RESULTADOS_TREINAMENTO {
        uuid id PK
        uuid tentativa_id
        uuid usuario_id FK
        bigint instituicao_id FK
        varchar versao
        int total_questoes
        int acertos
        timestamptz concluido_em
    }
```

A quantidade de erros e o percentual de aproveitamento são calculados a partir dos resultados armazenados, evitando redundância no banco de dados.

O identificador da tentativa permite evitar registros duplicados quando uma mesma solicitação é reenviada.

## Migrations

O versionamento da estrutura do banco é realizado pelo Flyway.

| Migration | Descrição |
|---|---|
| V1 | Criação da tabela de instituições |
| V2 | Inserção do catálogo inicial de instituições |
| V3 | Criação da tabela de usuários |
| V4 | Criação da tabela de resultados dos treinamentos |

O catálogo inicial de instituições não é exaustivo e não representa uma integração oficial com o sistema e-MEC.

## API REST

### Autenticação e usuários

| Método | Endpoint | Autenticação |
|---|---|---|
| GET | `/api/health` | Não |
| GET | `/api/auth/csrf` | Não |
| POST | `/api/auth/register` | Não |
| POST | `/api/auth/login` | Não |
| POST | `/api/auth/logout` | Sessão |
| GET | `/api/usuarios/me` | Sim |

### Instituições

| Método | Endpoint | Autenticação |
|---|---|---|
| GET | `/api/instituicoes` | Não |
| GET | `/api/instituicoes/{id}` | Não |

### Treinamentos

| Método | Endpoint | Autenticação |
|---|---|---|
| POST | `/api/treinamentos` | Sim |
| GET | `/api/treinamentos/historico` | Sim |

### Dashboard

| Método | Endpoint | Autenticação |
|---|---|---|
| GET | `/api/dashboard/treinamentos` | Sim |

As operações de alteração de dados utilizam proteção CSRF.

O login recebe dados no formato `application/x-www-form-urlencoded`. O cadastro e o registro de treinamentos utilizam JSON.

As operações de registro e histórico de treinamentos também exigem o cabeçalho `X-CyberUF-User`, utilizado para verificar a correspondência entre a conta esperada pelo frontend e a identidade autenticada no servidor.

## Fluxo de autenticação

```mermaid
sequenceDiagram
    participant U as Usuario
    participant A as Angular
    participant S as Spring Security
    participant P as PostgreSQL

    U->>A: Informa credenciais
    A->>S: Solicita token CSRF
    S-->>A: Retorna token
    A->>S: Envia credenciais e token
    S->>P: Consulta usuario
    P-->>S: Retorna dados da conta
    S->>S: Verifica senha com BCrypt
    S-->>A: Estabelece sessao
    A->>S: Consulta perfil autenticado
    S-->>A: Retorna perfil
    A-->>U: Exibe area da conta
```

## Fluxo do treinamento

```mermaid
flowchart TD
    A[Iniciar simulador] --> B[Apresentar cenario]
    B --> C[Classificar situacao]
    C --> D[Exibir feedback educativo]
    D --> E{Treinamento concluido?}
    E -->|Nao| B
    E -->|Sim| F[Apresentar resultado]
    F --> G{Usuario autenticado?}
    G -->|Nao| H[Resultado temporario]
    G -->|Sim| I[Enviar respostas ao backend]
    I --> J[Validar sessao e respostas]
    J --> K[Calcular pontuacao]
    K --> L[(Registrar no PostgreSQL)]
    L --> M[Disponibilizar historico e indicadores]
```

## Segurança da informação

A plataforma utiliza mecanismos de proteção em diferentes camadas:

- Armazenamento de senhas utilizando BCrypt.
- Autenticação baseada em sessões.
- Cookies HttpOnly.
- Configuração SameSite para cookies.
- Renovação do identificador da sessão após autenticação.
- Proteção contra CSRF.
- Consultas SQL parametrizadas.
- Validação de dados no frontend e backend.
- Autorização de acesso aos endpoints protegidos.
- Isolamento do histórico individual.
- Validação da identidade associada ao treinamento.
- Prevenção de duplicidade de resultados.
- Limitação de requisições de autenticação.
- Bloqueio de credenciais enviadas pela URL de login.
- Separação dos bancos de desenvolvimento e testes.
- Credenciais do banco configuradas por variáveis de ambiente.
- Supressão de indicadores estatísticos de grupos pequenos.

Esses mecanismos reduzem riscos de segurança, mas não representam uma auditoria independente ou garantia de ausência de vulnerabilidades.

## Metodologia dos indicadores

Os indicadores institucionais consideram a primeira tentativa concluída de cada participante na versão analisada do treinamento.

Essa abordagem evita que usuários com diversas tentativas recebam um peso desproporcional no cálculo das médias.

O percentual individual é calculado da seguinte forma:

```text
Aproveitamento = (Acertos / Total de questões) × 100
```

A média institucional corresponde à média dos percentuais individuais dos participantes elegíveis.

A divulgação utiliza um limite inicial de dez participantes, além de regras complementares de supressão de grupos pequenos.

Quando os critérios não são atendidos, os indicadores são apresentados como indisponíveis, em vez de receberem valores artificiais.

A instituição de ensino é autodeclarada pelo usuário, não constituindo comprovação de vínculo acadêmico.

Os resultados possuem finalidade educativa e não representam uma certificação formal ou evidência científica validada.

---

## Executando o projeto

### Pré-requisitos

- Java JDK 17.
- Maven.
- Node.js compatível com a versão do Angular.
- npm.
- PostgreSQL 18.
- Git.
- PowerShell.

Os scripts locais foram preparados para o Windows, utilizando uma instância dedicada do PostgreSQL na porta 5434.

### Clonar o repositório

```bash
git clone https://github.com/fernandoaugustobueno10-wq/cyberuf.git
cd cyberuf
```

### Configuração do banco de dados

A aplicação utiliza dois bancos separados:

| Banco | Finalidade |
|---|---|
| cyberuf | Desenvolvimento e demonstração |
| cyberuf_test | Testes automatizados |

O usuário PostgreSQL utilizado pelos scripts locais é `cyberuf_app`.

Antes da execução, é necessário configurar a instância local, o usuário do banco e os dois bancos de dados.

O Flyway aplica automaticamente as migrations na inicialização do backend.

### Ambiente de desenvolvimento

Em um terminal PowerShell, execute:

```powershell
.\scripts\start-backend.ps1
```

Informe a senha do banco quando solicitado.

Em outro terminal:

```powershell
cd frontend
npm ci
npm start -- --proxy-config proxy.conf.json
```

O frontend estará disponível em:

```text
http://localhost:4200
```

O backend estará disponível em:

```text
http://localhost:8080
```

### Versão compilada

Para gerar o pacote completo, interrompa os servidores de desenvolvimento e execute na raiz do projeto:

```powershell
.\scripts\build-release.ps1
```

O Angular será compilado e incorporado ao arquivo JAR executável do Spring Boot.

Após a compilação, execute:

```powershell
.\scripts\start-release.ps1
```

A aplicação completa estará disponível em:

```text
http://localhost:8080
```

Nesse modo, não é necessário executar o Angular separadamente.

### Endereços da aplicação compilada

| Página | Endereço |
|---|---|
| Início | http://localhost:8080 |
| Cadastro | http://localhost:8080/#/cadastro |
| Login e perfil | http://localhost:8080/#/login |
| Simulador | http://localhost:8080/#/simulador |
| Dashboard | http://localhost:8080/#/dashboard |
| Aprendizado | http://localhost:8080/#/aprendizado |
| Health Check | http://localhost:8080/api/health |

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| DB_URL | Endereço JDBC do PostgreSQL |
| DB_USERNAME | Usuário do banco |
| DB_PASSWORD | Senha do banco |
| SERVER_PORT | Porta do servidor |
| SERVER_ADDRESS | Endereço de escuta do servidor |
| SESSION_COOKIE_SECURE | Exigência de HTTPS para o cookie de sessão |

As credenciais reais não devem ser armazenadas no código-fonte.

O ambiente de produção deverá utilizar HTTPS, credenciais próprias e uma infraestrutura devidamente configurada.

## Testes automatizados

### Backend

Na raiz do projeto:

```powershell
.\scripts\start-backend.ps1 -Test
```

Os testes utilizam o banco separado `cyberuf_test` quando executados pelo script configurado.

A cobertura funcional dos testes inclui:

- Cadastro.
- Autenticação.
- Logout.
- Gerenciamento de sessões.
- Proteção CSRF.
- Consulta de instituições.
- Validação de requisições.
- Cálculo de pontuação.
- Persistência de treinamentos.
- Prevenção de registros duplicados.
- Isolamento de resultados individuais.
- Paginação do histórico.
- Cálculo de indicadores.
- Supressão de amostras pequenas.
- Limitação de requisições de autenticação.

### Frontend

```powershell
cd frontend
npm ci
npm test -- --watch=false
npm run build
npm audit
```

Os testes abrangem componentes, serviços, comunicação HTTP, gerenciamento de estado e regras de negócio do simulador.

### Empacotamento

A geração do pacote utiliza um perfil Maven denominado `release`, responsável por incorporar os arquivos estáticos compilados do Angular ao Spring Boot.

Os testes devem ser executados separadamente antes da geração do pacote.

---

## Privacidade e limitações

O CyberUF foi desenvolvido como um protótipo acadêmico de finalidade educativa.

As situações apresentadas no simulador são fictícias e não devem utilizar links maliciosos reais ou solicitar credenciais institucionais.

A plataforma não possui integração com sistemas internos das universidades.

Os resultados de treinamento são associados às contas cadastradas, enquanto os indicadores institucionais são apresentados de forma agregada.

Antes da utilização com participantes reais, deverão ser definidos e revisados os procedimentos relacionados a:

- Consentimento dos participantes.
- Política de privacidade.
- Tratamento e retenção de dados pessoais.
- Separação de dados fictícios e dados de pesquisa.
- Segurança da infraestrutura de produção.
- Critérios metodológicos e éticos aplicáveis à pesquisa.

A supressão de grupos pequenos reduz riscos de exposição, mas não garante anonimização completa.

## Status do projeto

- [x] Interface responsiva.
- [x] Simulador de phishing.
- [x] Feedback educativo.
- [x] Central de aprendizado.
- [x] Backend Spring Boot.
- [x] Banco de dados PostgreSQL.
- [x] Cadastro e autenticação.
- [x] Gerenciamento de sessões.
- [x] Persistência dos treinamentos.
- [x] Dashboard institucional.
- [x] Histórico individual.
- [x] Testes automatizados.
- [x] Proteções de segurança locais.
- [x] Banco separado para testes.
- [x] Empacotamento integrado.
- [ ] Hospedagem pública.
- [ ] Revisão final de privacidade e consentimento.
- [ ] Validação com participantes reais.

## Contexto acadêmico

**Universidade Federal do Paraná — UFPR**

Setor de Educação Profissional e Tecnológica — SEPT.

Curso de Tecnologia em Análise e Desenvolvimento de Sistemas — TADS.

Projeto acadêmico relacionado à conscientização sobre phishing,
segurança da informação e aplicação de práticas de gerenciamento
e desenvolvimento de software.

## Equipe

- Paulo Roberto Rocha Wojciski
- Fernando Augusto Bueno Canquerini
- Ana Clara Martins Batista
- Matheus Gabriel Lino e Silva
- João Guilherme Terlecki Pereira
- Rafael Demeterko

## Orientação acadêmica

Professora Danielle Forbeci Suzuki.

---

<div align="center">

**CyberUF**

Educação, conscientização e segurança da informação.

Universidade Federal do Paraná — 2026

</div>