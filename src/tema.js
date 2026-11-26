/**
 * src/tema.js
 * ---------------------------------------------------------------------------
 * Paleta e constantes visuais do IFinanças.
 *
 * TODA tela e TODO componente novo importam as cores daqui. Isso garante que
 * o verde-escuro, o verde e o vermelho sejam SEMPRE os mesmos valores -- se
 * cada tela definir seu próprio "#2FA044", uma hora alguém digita "#2FA44"
 * e a identidade visual se perde silenciosamente.
 *
 * As cores abaixo são as definidas no briefing do projeto (identidade original
 * do aplicativo). Não altere os valores sem conversar com o time de design.
 * ---------------------------------------------------------------------------
 */

export const CORES = {
  // Identidade
  verdeEscuro: "#194936",
  verdeEscuroSuave: "#245C43",
  verde: "#2FA044",
  verdePressionado: "#268A39",
  verdeClaro: "#E8F3EB",
  vermelho: "#F04444",
  vermelhoClaro: "#FDECEC",

  // Neutros
  fundo: "#FFFFFF",
  cinza: "#D9D9D9",
  cinzaClaro: "#F2F3F4",
  cinzaBorda: "#E4E7E6",
  texto: "#16211C",
  textoSuave: "#6B7770",
  textoFraco: "#98A29D",
  branco: "#FFFFFF",
};

/** Espaçamentos (mesma unidade em todas as telas). */
export const ESPACO = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};

/** Raios de borda. */
export const RAIO = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

/**
 * Sombra discreta e padronizada.
 * No Android ela vira `elevation`; no iOS usa os três campos de shadow.
 */
export const SOMBRA = {
  shadowColor: "#0F2A1F",
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

export const SOMBRA_FORTA = {
  shadowColor: "#0F2A1F",
  shadowOpacity: 0.16,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
};
