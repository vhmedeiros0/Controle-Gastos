# Sistema de Controle de Gastos

Projeto desenvolvido como desafio técnico para vaga de estágio em Desenvolvimento.

O sistema permite cadastrar pessoas, registrar receitas e despesas e visualizar um resumo financeiro individual e geral.

---

## Tecnologias utilizadas

### Backend
- ASP.NET Core 8
- Entity Framework Core
- SQLite

### Frontend
- React
- TypeScript
- Vite
- Axios

---

## Funcionalidades

- Cadastro de pessoas
- Cadastro de receitas
- Cadastro de despesas
- Exclusão de pessoas
- Cálculo do saldo individual
- Cálculo do saldo geral
- Validação de regras de negócio

---

## Regra de negócio

Pessoas menores de 18 anos podem registrar apenas despesas.

---

## Como executar

### Backend

```bash
dotnet restore
dotnet run
```

A API será iniciada em:

```
http://localhost:5135
```

### Frontend

```bash
npm install
npm run dev
```

---

## Estrutura

Backend

```
Controllers
Models
Data
```

Frontend

```
App.tsx
App.css
main.tsx
```

---

## Autor

Vitor Hugo dos Santos Medeiros