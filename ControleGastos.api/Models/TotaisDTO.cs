namespace ControleGastos.Api.Models
{
    // Estrutura para os totais individuais de cada pessoa
    public class TotalPessoaDto
    {
        public Guid PessoaId { get; set; }
        public string Nome { get; set; } = string.Empty;
        public decimal TotalReceitas { get; set; }
        public decimal TotalDespesas { get; set; }
        public decimal Saldo => TotalReceitas - TotalDespesas;
    }

    // Estrutura para o balanço geral consolidado
    public class TotaisGeraisDto
    {
        public List<TotalPessoaDto> TotaisPessoas { get; set; } = new();
        public decimal ReceitaGeral { get; set; }
        public decimal DespesaGeral { get; set; }
        public decimal SaldoLiquido => ReceitaGeral - DespesaGeral;
    }
}