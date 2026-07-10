import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; 

const api = axios.create({
  baseURL: 'http://localhost:5135/api'
});

interface Pessoa {
  id?: string;
  nome: string;
  idade: number;
}

interface TotalPessoa {
  pessoaId: string;
  nome: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

interface TotaisGerais {
  totaisPessoas: TotalPessoa[];
  receitaGeral: number;
  despesaGeral: number;
  saldoLiquido: number;
}

export default function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [totais, setTotais] = useState<TotaisGerais | null>(null);

  const [formularioPessoa, setFormularioPessoa] = useState({ nome: '', idade: 0 });
  const [formularioTransacao, setFormularioTransacao] = useState({
    descricao: '',
    valor: 0,
    tipo: 'Despesa' as 'Receita' | 'Despesa',
    pessoaId: ''
  });

  const [mensagemErro, setMensagemErro] = useState('');

  // Carrega os dados iniciais do sistema
  useEffect(() => {
    carregarDados();
  }, []);

  // Busca as pessoas e os totais financeiros na API
  const carregarDados = async () => {
    try {
      const respostaPessoas = await api.get('/pessoas');
      setPessoas(respostaPessoas.data);
      
      const respostaTotais = await api.get('/transacoes/totais');
      setTotais(respostaTotais.data);
      setMensagemErro('');
    } catch (err: any) {
      setMensagemErro('Erro ao se conectar com o servidor da API.');
    }
  };

  // Cadastra uma nova pessoa no banco
  const salvarPessoa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/pessoas', formularioPessoa);
      setFormularioPessoa({ nome: '', idade: 0 });
      carregarDados();
    } catch (err: any) {
      setMensagemErro(err.response?.data || 'Erro ao cadastrar pessoa.');
    }
  };

  // Remove uma pessoa e suas transações vinculadas
  const deletarPessoa = async (id: string) => {
    if (confirm('Tem certeza? Isso apagará permanentemente todas as transações desta pessoa.')) {
      try {
        await api.delete(`/pessoas/${id}`);
        carregarDados();
      } catch (err: any) {
        setMensagemErro('Erro ao excluir pessoa.');
      }
    }
  };

  // Cadastra uma nova receita ou despesa
  const salvarTransacao = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/transacoes', {
        ...formularioTransacao,
        valor: Number(formularioTransacao.valor)
      });
      setFormularioTransacao({ descricao: '', valor: 0, tipo: 'Despesa', pessoaId: '' });
      carregarDados();
    } catch (err: any) {
      setMensagemErro(err.response?.data || 'Erro ao registrar transação.');
    }
  };

  return (
    <div className="app-container">
      <h1 className="app-title">Sistema de Controle de Gastos Residenciais</h1>
      
      {mensagemErro && (
        <div className="error-banner">
          {mensagemErro}
        </div>
      )}

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="card-title">Cadastrar Pessoa</h2>
          <form onSubmit={salvarPessoa}>
            <div className="form-group">
              <label className="form-label">Nome Completo:</label>
              <input 
                type="text" 
                className="form-input"
                value={formularioPessoa.nome} 
                onChange={e => setFormularioPessoa({...formularioPessoa, nome: e.target.value})} 
                required 
              />
            </div>
            <div className="form-group-large">
              <label className="form-label">Idade:</label>
              <input 
                type="number" 
                className="form-input"
                value={formularioPessoa.idade || ''} 
                onChange={e => setFormularioPessoa({...formularioPessoa, idade: Number(e.target.value)})} 
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary">Salvar Pessoa</button>
          </form>

          <h3 className="section-subtitle">Listagem de Usuários</h3>
          <ul className="user-list">
            {pessoas.map((p, index) => (
              <li key={p.id || index} className="user-item">
                <span><strong>{p.nome}</strong> ({p.idade} anos)</span>
                <button onClick={() => deletarPessoa(p.id || '')} className="btn-delete">Excluir</button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2 className="card-title">Cadastrar Transação</h2>
          <form onSubmit={salvarTransacao}>
            <div className="form-group">
              <label className="form-label">Descrição:</label>
              <input 
                type="text" 
                className="form-input"
                value={formularioTransacao.descricao} 
                onChange={e => setFormularioTransacao({...formularioTransacao, descricao: e.target.value})} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Valor (R$):</label>
              <input 
                type="number" 
                step="0.01" 
                className="form-input"
                value={formularioTransacao.valor || ''} 
                onChange={e => setFormularioTransacao({...formularioTransacao, valor: Number(e.target.value)})} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo:</label>
              <select 
                className="form-select"
                value={formularioTransacao.tipo} 
                onChange={e => setFormularioTransacao({...formularioTransacao, tipo: e.target.value as any})}
              >
                <option value="Despesa" className="select-option">Despesa</option>
                <option value="Receita" className="select-option">Receita</option>
              </select>
            </div>
            <div className="form-group-large">
              <label className="form-label">Pessoa Associada:</label>
              <select 
                className="form-select"
                value={formularioTransacao.pessoaId} 
                onChange={e => setFormularioTransacao({...formularioTransacao, pessoaId: e.target.value})} 
                required
              >
                <option value="" className="select-option">Selecione uma pessoa</option>
                {pessoas.map((p, index) => (
                  <option key={p.id || index} value={p.id || ''} className="select-option">{p.nome}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-success">Salvar Transação</button>
          </form>
        </div>
      </div>

      <div className="card table-card">
        <h2 className="card-title line-bottom">Resumo por Usuário</h2>
        
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Total Receitas</th>
                <th>Total Despesas</th>
                <th>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {totais?.totaisPessoas.map((t, index) => (
                <tr key={t.pessoaId || index}>
                  <td>{t.nome}</td>
                  <td className="text-success font-medium">R$ {t.totalReceitas.toFixed(2)}</td>
                  <td className="text-danger font-medium">R$ {t.totalDespesas.toFixed(2)}</td>
                  <td className={`font-bold ${t.saldo >= 0 ? 'text-success' : 'text-danger'}`}>
                    R$ {t.saldo.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totais && (
          <div className="summary-banner">
            <h3 className="summary-title">Balanço Geral</h3>
            <div className="summary-grid">
              <p><strong>Total Geral de Receitas:</strong> <span className="text-success font-semibold">R$ {totais.receitaGeral.toFixed(2)}</span></p>
              <p><strong>Total Geral de Despesas:</strong> <span className="text-danger font-semibold">R$ {totais.despesaGeral.toFixed(2)}</span></p>
              <p className="text-large"><strong>Saldo Líquido Geral:</strong> <span className={`font-black ${totais.saldoLiquido >= 0 ? 'text-success' : 'text-danger'}`}>R$ {totais.saldoLiquido.toFixed(2)}</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}