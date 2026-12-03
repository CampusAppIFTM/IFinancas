/**
 * src/services/dadosExemplo.js
 * ---------------------------------------------------------------------------
 * Dados fictícios usados na PRIMEIRA execução do aplicativo.
 *
 * O projeto não usa backend (regra do trabalho): os lançamentos vivem no
 * AsyncStorage do aparelho. Sem uma semente, o usuário abriria o app com
 * telas vazias e não conseguiria avaliar os gráficos, os filtros nem as
 * metas.
 *
 * As datas são geradas RELATIVAS ao dia de hoje, e não fixas, por dois
 * motivos práticos:
 *   - o filtro "Este mês" sempre encontra lançamentos;
 *   - o relatório sempre tem alguns meses para comparar.
 * ---------------------------------------------------------------------------
 */

let contador = 0;
const id = (prefixo) => `${prefixo}-exemplo-${++contador}`;

/** Data relativa: diasAtras = 0 é hoje. */
function dataAtras(diasAtras) {
  const d = new Date();
  d.setDate(d.getDate() - diasAtras);
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/** Transações de diasAtras até diasAtras + 30 (para cair em meses anteriores). */
function transacao(diasAtras, hora, tipo, descricao, categoria, valor) {
  return {
    id: id("tx"),
    tipo,
    descricao,
    categoria,
    valor,
    data: dataAtras(diasAtras),
    hora,
  };
}

export function gerarTransacoesExemplo() {
  contador = 0;

  return [
    // ----- mês atual -----
    transacao(1, "12:30", "despesa", "Almoço na cantina", "alimentacao", 35),
    transacao(2, "07:15", "despesa", "Ônibus para o campus", "transporte", 15),
    transacao(4, "18:40", "despesa", "Compra do mês", "alimentacao", 232.7),
    transacao(6, "19:00", "receita", "Site para a padaria", "freelance", 450),
    transacao(7, "09:10", "despesa", "Material da disciplina", "educacao", 120),
    transacao(10, "21:00", "despesa", "Assinatura de streaming", "lazer", 39.9),
    transacao(12, "16:20", "despesa", "Farmácia", "saude", 58.4),
    transacao(15, "08:00", "despesa", "Aluguel do quarto", "moradia", 450),
    transacao(16, "07:10", "despesa", "Recarga do bilhete único", "transporte", 60),
    transacao(17, "14:00", "receita", "Venda de livros usados", "vendas", 180),
    transacao(19, "10:00", "receita", "Bolsa de estudos IFTM", "bolsa", 800),
    transacao(21, "19:30", "despesa", "Jantar com os amigos", "alimentacao", 88.5),

    // ----- mês anterior -----
    transacao(31, "10:00", "receita", "Bolsa de estudos IFTM", "bolsa", 800),
    transacao(33, "08:00", "despesa", "Aluguel do quarto", "moradia", 450),
    transacao(35, "17:00", "despesa", "Supermercado", "alimentacao", 298.9),
    transacao(38, "20:00", "despesa", "Curso de Excel", "educacao", 89.9),
    transacao(40, "19:45", "despesa", "Cinema", "lazer", 46),
    transacao(43, "11:20", "despesa", "Consulta no dentista", "saude", 150),
    transacao(46, "15:00", "receita", "Freelance - panfletos", "freelance", 220),

    // ----- dois meses atrás -----
    transacao(62, "10:00", "receita", "Bolsa de estudos IFTM", "bolsa", 800),
    transacao(64, "08:00", "despesa", "Aluguel do quarto", "moradia", 450),
    transacao(67, "07:20", "despesa", "Mensalidade do ônibus", "transporte", 190),
    transacao(70, "11:00", "despesa", "Feira de rua", "alimentacao", 141.2),
    transacao(73, "21:30", "despesa", "Show do festival", "lazer", 120),
  ];
}

export function gerarMetasExemplo() {
  contador = 1000;

  return [
    {
      id: id("meta"),
      nome: "Fundo de emergência",
      valorAtual: 1200,
      valorDesejado: 3000,
    },
    {
      id: id("meta"),
      nome: "Notebook novo",
      valorAtual: 800,
      valorDesejado: 4000,
    },
    {
      id: id("meta"),
      nome: "Viagem de férias",
      valorAtual: 450,
      valorDesejado: 2500,
    },
  ];
}

/** Configurações padrão (todas lidas/gravadas pela tela de Perfil). */
export function gerarConfigExemplo() {
  return {
    ocultarSaldo: false,
    confirmarExclusao: true,
    notificarResumoSemanal: true,
    notificarMetas: true,
    notificarLembretes: false,
  };
}
