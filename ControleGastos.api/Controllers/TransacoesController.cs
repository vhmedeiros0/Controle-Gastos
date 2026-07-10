using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ControleGastos.Api.Data;
using ControleGastos.Api.Models;

namespace ControleGastos.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TransacoesController : ControllerBase
    {
        private readonly AppDbContext _contexto;

        public TransacoesController(AppDbContext contexto)
        {
            _contexto = contexto;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Transacao>>> ListarTransacoes()
        {
            return await _contexto.Transacoes.Include(t => t.Pessoa).ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Transacao>> CriarTransacao(Transacao transacao)
        {
            var pessoa = await _contexto.Pessoas.FindAsync(transacao.PessoaId);
            if (pessoa == null)
            {
                return BadRequest("A pessoa informada não existe no cadastro.");
            }

            // Regra de Negócio: Menores de 18 anos só podem ter despesas
            if (pessoa.Idade < 18 && transacao.Tipo == TipoTransacao.Receita)
            {
                return BadRequest("Menores de idade (menor de 18 anos) só podem registrar despesas.");
            }

            transacao.Id = Guid.NewGuid();
            _contexto.Transacoes.Add(transacao);
            await _contexto.SaveChangesAsync();

            return CreatedAtAction(nameof(ListarTransacoes), new { id = transacao.Id }, transacao);
        }

        [HttpGet("totais")]
        public async Task<ActionResult<TotaisGeraisDto>> ObterTotais()
        {
            var pessoas = await _contexto.Pessoas.ToListAsync();
            var transacoes = await _contexto.Transacoes.ToListAsync();

            var resultado = new TotaisGeraisDto();

            foreach (var pessoa in pessoas)
            {
                var transacoesDaPessoa = transacoes.Where(t => t.PessoaId == pessoa.Id).ToList();
                var receitas = transacoesDaPessoa.Where(t => t.Tipo == TipoTransacao.Receita).Sum(t => t.Valor);
                var despesas = transacoesDaPessoa.Where(t => t.Tipo == TipoTransacao.Despesa).Sum(t => t.Valor);

                resultado.TotaisPessoas.Add(new TotalPessoaDto
                {
                    PessoaId = pessoa.Id,
                    Nome = pessoa.Nome,
                    TotalReceitas = receitas,
                    TotalDespesas = despesas
                });
            }

            resultado.ReceitaGeral = transacoes.Where(t => t.Tipo == TipoTransacao.Receita).Sum(t => t.Valor);
            resultado.DespesaGeral = transacoes.Where(t => t.Tipo == TipoTransacao.Despesa).Sum(t => t.Valor);

            return Ok(resultado);
        }
    }
}