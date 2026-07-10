import React, { useState, useEffect } from 'react';
import axios from 'axios';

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

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const respostaPessoas = await api.get('/pessoas');
      setPessoas(respostaPessoas.data);
      
      const respuestaTotais = await api.get('/transacoes/totais');
      setTotais(respuestaTotais.data);
      setMensagemErro('');
    } catch (err: any) {
      setMensagemErro('Erro ao se conectar com o servidor da API.');
    }
  };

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
    <div style={{ padding: '30px', fontFamily: '"Segoe UI", Roboto, sans-serif', maxWidth: '1100px', margin: '0 auto', color: '#333', boxSizing: 'border-box' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#2c3e50' }}>Sistema de Controle de Gastos Residenciais</h1>
      
      {mensagemErro && (
        <div style={{ color: '#721c24', backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', padding: '12px', marginBottom: '25px', borderRadius: '6px', fontWeight: 'bold' }}>
          {mensagemErro}
        </div>
      )}

      <div style={{ display: 'flex', gap: '30px', marginBottom: '40px', flexWrap: 'wrap' }}>
        {/* Painel do Cadastro de Pessoas */}
        <div style={{ flex: '1 1 450px', border: '1px solid #e0e0e0', padding: '25px', borderRadius: '10px', backgroundColor: '#fff', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h2 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #f0f2f5', paddingBottom: '10px' }}>Cadastrar Pessoa</h2>
          <form onSubmit={salvarPessoa}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>Nome Completo: </label>
              <input type="text" value={formularioPessoa.nome} onChange={e => setFormularioPessoa({...formularioPessoa, nome: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box', backgroundColor: '#fff', color: '#333' }} />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>Idade: </label>
              <input type="number" value={formularioPessoa.idade || ''} onChange={e => setFormularioPessoa({...formularioPessoa, idade: Number(e.target.value)})} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box', backgroundColor: '#fff', color: '#333' }} />
            </div>
            <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>Salvar Pessoa</button>
          </form>

          <h3 style={{ marginTop: '30px', color: '#2c3e50' }}>Listagem de Usuários</h3>
          <ul style={{ listStyleType: 'none', padding: 0 }}>
            {pessoas.map((p, index) => (
              <li key={p.id || index} style={{ padding: '12px', borderBottom: '1px solid #f0f2f5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#333' }}>
                <span><strong>{p.nome}</strong> ({p.idade} anos)</span>
                <button onClick={() => deletarPessoa(p.id || '')} style={{ padding: '6px 12px', color: '#e74c3c', backgroundColor: 'transparent', border: '1px solid #e74c3c', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Excluir</button>
              </li>
            ))}
          </ul>
        </div>

        {/* Painel do Cadastro de Transações */}
        <div style={{ flex: '1 1 450px', border: '1px solid #e0e0e0', padding: '25px', borderRadius: '10px', backgroundColor: '#fff', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h2 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #f0f2f5', paddingBottom: '10px' }}>Cadastrar Transação</h2>
          <form onSubmit={salvarTransacao}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>Descrição: </label>
              <input type="text" value={formularioTransacao.descricao} onChange={e => setFormularioTransacao({...formularioTransacao, ...formularioTransacao, descricao: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box', backgroundColor: '#fff', color: '#333' }} />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>Valor (R$): </label>
              <input type="number" step="0.01" value={formularioTransacao.valor || ''} onChange={e => setFormularioTransacao({...formularioTransacao, valor: Number(e.target.value)})} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box', backgroundColor: '#fff', color: '#333' }} />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>Tipo: </label>
              <select value={formularioTransacao.tipo} onChange={e => setFormularioTransacao({...formularioTransacao, tipo: e.target.value as any})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box', backgroundColor: '#fff', color: '#333' }}>
                <option value="Despesa" style={{ color: '#333', backgroundColor: '#fff' }}>Despesa</option>
                <option value="Receita" style={{ color: '#333', backgroundColor: '#fff' }}>Receita</option>
              </select>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>Pessoa Associada: </label>
              <select value={formularioTransacao.pessoaId} onChange={e => setFormularioTransacao({...formularioTransacao, pessoaId: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box', backgroundColor: '#fff', color: '#333' }}>
                <option value="" style={{ color: '#333', backgroundColor: '#fff' }}>Selecione uma pessoa</option>
                {pessoas.map((p, index) => (
                  <option key={p.id || index} value={p.id || ''} style={{ color: '#333', backgroundColor: '#fff' }}>{p.nome}</option>
                ))}
              </select>
            </div>
            <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#2ecc71', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>Salvar Transação</button>
          </form>
        </div>
      </div>

      {/* Consulta de Totais e Saldos */}
      <div style={{ border: '1px solid #e0e0e0', padding: '25px', borderRadius: '10px', backgroundColor: '#fff', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <h2 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #f0f2f5', paddingBottom: '10px', marginBottom: '20px' }}>Consulta de Totais por Pessoa</h2>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px', minWidth: '600px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6', textAlign: 'left' }}>
                <th style={{ padding: '12px', fontWeight: '600', color: '#333' }}>Nome</th>
                <th style={{ padding: '12px', fontWeight: '600', color: '#333' }}>Total Receitas</th>
                <th style={{ padding: '12px', fontWeight: '600', color: '#333' }}>Total Despesas</th>
                <th style={{ padding: '12px', fontWeight: '600', color: '#333' }}>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {totais?.totaisPessoas.map((t, index) => (
                <tr key={t.pessoaId || index} style={{ borderBottom: '1px solid #f0f2f5', color: '#333' }}>
                  <td style={{ padding: '12px' }}>{t.nome}</td>
                  <td style={{ padding: '12px', color: '#27ae60', fontWeight: '500' }}>R$ {t.totalReceitas.toFixed(2)}</td>
                  <td style={{ padding: '12px', color: '#c0392b', fontWeight: '500' }}>R$ {t.totalDespesas.toFixed(2)}</td>
                  <td style={{ padding: '12px', fontWeight: '700', color: t.saldo >= 0 ? '#27ae60' : '#c0392b' }}>R$ {t.saldo.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totais && (
          <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', borderLeft: '6px solid #2c3e50', marginTop: '20px' }}>
            <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>Balanço Geral Consolidado</h3>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <p style={{ margin: '5px 0', color: '#333' }}><strong>Total Geral de Receitas:</strong> <span style={{ color: '#27ae60', fontWeight: '600' }}>R$ {totais.receitaGeral.toFixed(2)}</span></p>
              <p style={{ margin: '5px 0', color: '#333' }}><strong>Total Geral de Despesas:</strong> <span style={{ color: '#c0392b', fontWeight: '600' }}>R$ {totais.despesaGeral.toFixed(2)}</span></p>
              <p style={{ margin: '5px 0', fontSize: '16px', color: '#333' }}><strong>Saldo Líquido Geral:</strong> <span style={{ fontWeight: '800', color: totais.saldoLiquido >= 0 ? '#27ae60' : '#c0392b' }}>R$ {totais.saldoLiquido.toFixed(2)}</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}