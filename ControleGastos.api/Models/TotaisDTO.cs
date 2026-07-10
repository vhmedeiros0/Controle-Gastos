namespace ControleGastos.Api.Models
{
    // DTO utilizado para enviar ao frontend o resumo financeiro de cada pessoa cadastrada.

    public class TotalPessoaDto
    {
        public Guid PessoaId { get; set; }
        public string Nome { get; set; } = string.Empty;
        public decimal TotalReceitas { get; set; }
        public decimal TotalDespesas { get; set; }
        public decimal Saldo => TotalReceitas - TotalDespesas;
    }

    // DTO responsável por consolidar os totais do sistema,
    // incluindo os valores individuais e o resumo geral.
    public class TotaisGeraisDto
    {
        public List<TotalPessoaDto> TotaisPessoas { get; set; } = new();
        public decimal ReceitaGeral { get; set; }
        public decimal DespesaGeral { get; set; }
        public decimal SaldoLiquido => ReceitaGeral - DespesaGeral;
    }
}