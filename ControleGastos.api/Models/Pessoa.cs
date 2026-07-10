// Representa uma pessoa cadastrada no sistema.
// Cada pessoa pode possuir mais de uma transação financeira.

using System.ComponentModel.DataAnnotations;

namespace ControleGastos.Api.Models
{
    public class Pessoa
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required(ErrorMessage = "O nome é obrigatório.")]
        public string Nome { get; set; } = string.Empty;

        [Range(0, 150, ErrorMessage = "Idade inválida.")]
        public int Idade { get; set; }
    }
}