/**
 * src/navigation/AbasContext.js
 * ---------------------------------------------------------------------------
 * Permite que qualquer tela dentro da área logada troque de aba.
 *
 * Exemplos reais de uso:
 *   - Home: "ver todas" as transações -> irPara("transacoes");
 *   - Transações: botão de voltar sem empilhar a Home por baixo.
 *
 * Sem este contexto, a Home teria que receber um callback prop-drilling por
 * três níveis só para trocar de aba.
 * ---------------------------------------------------------------------------
 */
import { createContext, useContext } from "react";

export const AbasContext = createContext({
  aba: "inicio",
  irPara: () => {},
});

export function useAbas() {
  return useContext(AbasContext);
}
