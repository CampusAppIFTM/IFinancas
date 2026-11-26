/**
 * src/services/formatos.js
 * ---------------------------------------------------------------------------
 * Formatação e leitura de valores/datas em TODAS as telas.
 *
 * Por que um arquivo só: o saldo precisa ser escrito exatamente igual no
 * Dashboard, na lista de transações e no relatório. Se cada tela fizer
 * `valor.toFixed(2)` do seu jeito, o usuário vê "R$ 1.234,5" numa tela e
 * "R$ 1.234,50" em outra.
 *
 * Nada aqui depende de Firebase, rede ou biblioteca extra: apenas Intl
 * (suportado pelo Hermes, o motor JS do React Native).
 * ---------------------------------------------------------------------------
 */

/**
 * Formata um número como moeda brasileira (R$ 1.234,56).
 *
 * @param {number} valor
 * @returns {string}
 */
export function formatarMoeda(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(valor) || 0);
}

/**
 * Converte o texto digitado em um número.
 *
 * Aceita os dois formatos que os digitadores brasileiros usam:
 *   "1.234,56" -> 1234.56   (vírgula decimal, ponto de milhar)
 *   "1234.56"  -> 1234.56   (padrão internacional)
 *   "1234"     -> 1234
 *
 * @param {string} texto
 * @returns {number} NaN quando não há número reconhecível
 */
export function parseMoeda(texto) {
  const limpo = String(texto ?? "")
    .trim()
    .replace(/\s/g, "");

  if (!limpo) return NaN;

  const temVirgula = limpo.includes(",");
  const normalizado = temVirgula
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;

  return Number(normalizado);
}

/** Formata uma data ISO (aaaa-mm-dd) para exibição (dd/mm/aaaa). */
export function formatarData(iso) {
  if (!iso || typeof iso !== "string") return "";
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  const [ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}

/** Devolve a data de hoje em ISO (aaaa-mm-dd), no fuso do aparelho. */
export function hojeISO() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/** Hora atual em HH:MM. */
export function agoraHora() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

/** Converte ISO (aaaa-mm-dd) em dd/mm/aaaa (entrada do usuário). */
export function isoParaBR(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

/** Converte dd/mm/aaaa em ISO (aaaa-mm-dd). Retorna null se inválida. */
export function brParaISO(texto) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto ?? "").trim());
  if (!match) return null;

  const [, dia, mes, ano] = match;
  const d = Number(dia);
  const m = Number(mes);
  const a = Number(ano);

  if (m < 1 || m > 12 || a < 1900 || a > 2200) return null;

  // new Date valida sozinho datas como 31/02 (vira 02/03) -- por isso
  // conferimos o arredondamento: criamos a data e voltamos para o mesmo dia.
  const data = new Date(a, m - 1, d);
  if (
    data.getFullYear() !== a ||
    data.getMonth() !== m - 1 ||
    data.getDate() !== d
  ) {
    return null;
  }

  return `${ano}-${mes}-${dia}`;
}

/** Rótulo amigável de uma data ISO: "Hoje", "Ontem" ou "dd/mm/aaaa". */
export function rotuloData(iso, hoje = hojeISO()) {
  if (iso === hoje) return "Hoje";

  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  const mes = String(ontem.getMonth() + 1).padStart(2, "0");
  const dia = String(ontem.getDate()).padStart(2, "0");
  const isoOntem = `${ontem.getFullYear()}-${mes}-${dia}`;

  if (iso === isoOntem) return "Ontem";
  return formatarData(iso);
}

/**
 * Agrupa uma lista JÁ ORDENADA por data em seções para a SectionList.
 *
 * @param {Array<{data: string}>} transacoes
 * @returns {Array<{titulo: string, data: Array}>}
 */
export function agruparPorData(transacoes) {
  const secoes = [];
  const indicePorData = new Map();

  transacoes.forEach((t) => {
    if (!indicePorData.has(t.data)) {
      indicePorData.set(t.data, secoes.length);
      secoes.push({ titulo: rotuloData(t.data), data: [] });
    }
    secoes[indicePorData.get(t.data)].data.push(t);
  });

  return secoes;
}

/** Nome curto do mês em português ("novembro"). */
export function nomeMes(numeroMes) {
  const meses = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];
  return meses[numeroMes] ?? "";
}

/** Chave de mês (aaaa-mm) a partir de uma data ISO. */
export function chaveMes(iso) {
  return String(iso ?? "").slice(0, 7);
}

/** Chave de mês de uma data Date. */
export function chaveMesDeDate(data) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
}

/** Exibe "novembro de 2026" a partir de uma chave aaaa-mm. */
export function rotuloMes(chave) {
  const [ano, mes] = chave.split("-");
  return `${nomeMes(Number(mes) - 1)} de ${ano}`;
}
