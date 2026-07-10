using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ControleGastos.Api.Data;
using ControleGastos.Api.Models;

// Controller responsável pelas operações de cadastro, consulta e remoção de pessoas.

namespace ControleGastos.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PessoasController : ControllerBase
    {
        private readonly AppDbContext _contexto;

        public PessoasController(AppDbContext contexto)
        {
            _contexto = contexto;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Pessoa>>> ListarPessoas()
        {
            return await _contexto.Pessoas.ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Pessoa>> CriarPessoa(Pessoa pessoa)
        {
            pessoa.Id = Guid.NewGuid(); 
            _contexto.Pessoas.Add(pessoa);
            await _contexto.SaveChangesAsync();
            return CreatedAtAction(nameof(ListarPessoas), new { id = pessoa.Id }, pessoa);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletarPessoa(Guid id)
        {
            var pessoa = await _contexto.Pessoas.FindAsync(id);
            if (pessoa == null) return NotFound("Pessoa não encontrada.");

            _contexto.Pessoas.Remove(pessoa);
            await _contexto.SaveChangesAsync();
            return NoContent();
        }
    }
}