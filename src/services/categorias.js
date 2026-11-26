/**
 * src/services/categorias.js
 * ---------------------------------------------------------------------------
 * Categorias de receitas e despesas, com o símbolo e a cor de cada uma.
 *
 * As duas listas são SEPARADAS de propósito: quando o usuário escolhe
 * "despesa", só aparecem categorias de despesa. Escolher "Aluguel" numa
 * receita faria o relatório mentir sobre a origem do dinheiro.
 *
 * `icone` usa um emoji em vez de uma fonte de ícones: o projeto não possui
 * biblioteca de ícones instalada e emoji renderiza em qualquer Android/iOS
 * sem dependência nativa nova.
 * ---------------------------------------------------------------------------
 */

export const CATEGORIAS_RECEITA = [
  { id: "salario", nome: "Salário", icone: "💼", cor: "#2FA044" },
  { id: "bolsa", nome: "Bolsa", icone: "🎓", cor: "#22A06B" },
  { id: "freelance", nome: "Freelance", icone: "💻", cor: "#3B82F6" },
  { id: "investimentos", nome: "Investimentos", icone: "📈", cor: "#F2C94C" },
  { id: "vendas", nome: "Vendas", icone: "🏷️", cor: "#9B51E0" },
  { id: "presente", nome: "Presente", icone: "🎁", cor: "#EB5757" },
  { id: "outras-receitas", nome: "Outros", icone: "💰", cor: "#6B7770" },
];

export const CATEGORIAS_DESPESA = [
  { id: "alimentacao", nome: "Alimentação", icone: "🍽️", cor: "#F04444" },
  { id: "transporte", nome: "Transporte", icone: "🚌", cor: "#3B82F6" },
  { id: "moradia", nome: "Moradia", icone: "🏠", cor: "#9B51E0" },
  { id: "saude", nome: "Saúde", icone: "💊", cor: "#EB5757" },
  { id: "educacao", nome: "Educação", icone: "📚", cor: "#2D9CDB" },
  { id: "lazer", nome: "Lazer", icone: "🎮", cor: "#F2C94C" },
  { id: "compras", nome: "Compras", icone: "🛍️", cor: "#BB6BD9" },
  { id: "contas", nome: "Contas", icone: "🧾", cor: "#6B7770" },
  { id: "outras-despesas", nome: "Outros", icone: "📦", cor: "#98A29D" },
];

/** Todas as categorias, para procurar por id em qualquer lugar do app. */
const INDICE = {};
[...CATEGORIAS_RECEITA, ...CATEGORIAS_DESPESA].forEach((c) => {
  INDICE[c.id] = c;
});

/**
 * Devolve a categoria pelo id.
 *
 * O fallback evita um `undefined` na tela quando um lançamento antigo tem
 * uma categoria que não existe mais (id removido após atualização do app).
 *
 * @param {string} id
 * @param {'receita'|'despesa'} [tipo]
 */
export function obterCategoria(id, tipo) {
  if (INDICE[id]) return INDICE[id];

  return {
    id: id ?? "desconhecida",
    nome: "Sem categoria",
    icone: tipo === "receita" ? "💰" : "📦",
    cor: "#6B7770",
  };
}

/** Lista correta para o tipo informado. */
export function categoriasDoTipo(tipo) {
  return tipo === "receita" ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;
}
