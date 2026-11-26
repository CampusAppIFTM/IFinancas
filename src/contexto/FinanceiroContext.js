/**
 * src/contexto/FinanceiroContext.js
 * ---------------------------------------------------------------------------
 * Fonte ÚNICA de verdade das finanças do app.
 *
 * Por que um Context (e não um useState em cada tela)?
 *   - O saldo calculado no Dashboard, na lista de transações e no relatório
 *     precisa ser o MESMO número. Com estado local em cada tela, cada uma
 *     calcula por conta própria e os valores divergem.
 *   - Salvar uma transação na tela "Nova transação" deve atualizar as outras
 *     telas automaticamente -- com Context, todas reconstróizem juntas.
 *
 * Persistência: AsyncStorage (sem backend, sem Firebase, sem rede). O JSON é
 * gravado a cada mutação; a leitura acontece uma única vez na montagem.
 * ---------------------------------------------------------------------------
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  gerarTransacoesExemplo,
  gerarMetasExemplo,
  gerarConfigExemplo,
} from "../services/dadosExemplo";
import { chaveMes } from "../services/formatos";

const CHAVE = "@ifinancas/dados-v1";

const FinanceiroContext = createContext(null);

/** Estrutura completa gravada no aparelho. */
function criarDadosIniciais() {
  return {
    transacoes: gerarTransacoesExemplo(),
    metas: gerarMetasExemplo(),
    perfil: { nome: "", email: "" },
    config: gerarConfigExemplo(),
  };
}

/** Gera um id sem depender de biblioteca externa. */
function novoId() {
  return `tx-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

/**
 * Normaliza o que veio do disco: uma versão antiga do app pode ter gravado
 * menos chaves. Com isso, atualizar o app nunca quebra a tela inicial.
 */
function normalizar(dados) {
  const base = criarDadosIniciais();
  if (!dados || typeof dados !== "object") return base;

  return {
    transacoes: Array.isArray(dados.transacoes)
      ? dados.transacoes.filter((t) => t && t.id)
      : base.transacoes,
    metas: Array.isArray(dados.metas)
      ? dados.metas.filter((m) => m && m.id)
      : base.metas,
    perfil: { ...base.perfil, ...(dados.perfil ?? {}) },
    config: { ...base.config, ...(dados.config ?? {}) },
  };
}

export const FinanceiroProvider = ({ children }) => {
  const [dados, setDados] = useState(null); // null = ainda não leu o disco

  // Leitura única na montagem.
  useEffect(() => {
    let ativo = true;

    (async () => {
      try {
        const bruto = await AsyncStorage.getItem(CHAVE);
        if (ativo) setDados(normalizar(bruto ? JSON.parse(bruto) : null));
      } catch (erro) {
        console.log("Falha ao ler dados locais:", erro);
        // Disco corrompido/não disponível: seguimos com a semente para o
        // app continuar utilizável (melhor do que travar numa tela branca).
        if (ativo) setDados(criarDadosIniciais());
      }
    })();

    return () => {
      ativo = false;
    };
  }, []);

  /**
   * Aplica uma mutação e persiste o resultado.
   *
   * Usamos a forma funcional (recebendo o estado anterior) porque duas
   * gravações seguidas podem ser enfileiradas: com o valor direto, a
   * segunda sobrescreveria a primeira.
   */
  const atualizar = useCallback((mutacao) => {
    setDados((anterior) => {
      const proximo = normalizar(mutacao(anterior ?? criarDadosIniciais()));
      AsyncStorage.setItem(CHAVE, JSON.stringify(proximo)).catch((erro) =>
        console.log("Falha ao gravar dados locais:", erro)
      );
      return proximo;
    });
  }, []);

  // ---------------- transações ----------------

  const salvarTransacao = useCallback(
    (transacao) => {
      const existente = transacao?.id;
      atualizar((d) => {
        if (existente) {
          return {
            ...d,
            transacoes: d.transacoes.map((t) =>
              t.id === existente ? { ...t, ...transacao } : t
            ),
          };
        }
        return {
          ...d,
          transacoes: [{ ...transacao, id: novoId() }, ...d.transacoes],
        };
      });
      return existente;
    },
    [atualizar]
  );

  const excluirTransacao = useCallback(
    (id) => {
      atualizar((d) => ({
        ...d,
        transacoes: d.transacoes.filter((t) => t.id !== id),
      }));
    },
    [atualizar]
  );

  // ---------------- metas ----------------

  const salvarMeta = useCallback(
    (meta) => {
      const existente = meta?.id;
      atualizar((d) => {
        if (existente) {
          return {
            ...d,
            metas: d.metas.map((m) => (m.id === existente ? { ...m, ...meta } : m)),
          };
        }
        return {
          ...d,
          metas: [
            ...d.metas,
            { ...meta, id: `meta-${Date.now()}-${Math.floor(Math.random() * 100000)}` },
          ],
        };
      });
      return existente;
    },
    [atualizar]
  );

  const excluirMeta = useCallback(
    (id) => {
      atualizar((d) => ({ ...d, metas: d.metas.filter((m) => m.id !== id) }));
    },
    [atualizar]
  );

  // ---------------- perfil e configurações ----------------

  const definirPerfil = useCallback(
    (perfil) => {
      atualizar((d) => ({ ...d, perfil: { ...d.perfil, ...perfil } }));
    },
    [atualizar]
  );

  const definirConfig = useCallback(
    (config) => {
      atualizar((d) => ({ ...d, config: { ...d.config, ...config } }));
    },
    [atualizar]
  );

  const apagarDados = useCallback(() => {
    atualizar(() => criarDadosIniciais());
  }, [atualizar]);

  // ---------------- derivados ----------------
  // Calculados UMA vez por mudança de dados; as telas apenas leem.

  const resumo = useMemo(() => {
    const lista = dados?.transacoes ?? [];
    let receitas = 0;
    let despesas = 0;

    lista.forEach((t) => {
      const valor = Number(t.valor) || 0;
      if (t.tipo === "receita") receitas += valor;
      else despesas += valor;
    });

    return {
      receitas,
      despesas,
      saldo: receitas - despesas,
      total: lista.length,
    };
  }, [dados]);

  const valor = useMemo(
    () => ({
      pronto: dados !== null,
      transacoes: dados?.transacoes ?? [],
      metas: dados?.metas ?? [],
      perfil: dados?.perfil ?? { nome: "", email: "" },
      config: dados?.config ?? gerarConfigExemplo(),
      resumo,
      salvarTransacao,
      excluirTransacao,
      salvarMeta,
      excluirMeta,
      definirPerfil,
      definirConfig,
      apagarDados,
    }),
    [
      dados,
      resumo,
      salvarTransacao,
      excluirTransacao,
      salvarMeta,
      excluirMeta,
      definirPerfil,
      definirConfig,
      apagarDados,
    ]
  );

  return (
    <FinanceiroContext.Provider value={valor}>
      {children}
    </FinanceiroContext.Provider>
  );
};

/**
 * Hook de acesso às finanças.
 *
 * Lança erro fora do Provider: é melhor o app falhar COM uma mensagem clara
 * ("useFinanceiro precisa estar dentro de <FinanceiroProvider>") do que
 * devolver um objeto vazio e deixar a tela renderizar "R$ 0,00" sem motivo.
 */
export function useFinanceiro() {
  const contexto = useContext(FinanceiroContext);
  if (!contexto) {
    throw new Error("useFinanceiro precisa estar dentro de <FinanceiroProvider>");
  }
  return contexto;
}

/**
 * Filtra transações por tipo e/ou período.
 *
 * @param {Array} transacoes
 * @param {{tipo?: 'todas'|'receita'|'despesa', mes?: string|null}} opcoes
 *        `mes` é uma chave aaaa-mm; null/undefined ignora o mês.
 * @returns {Array} ordenado da mais recente para a mais antiga
 */
export function filtrarTransacoes(transacoes, { tipo = "todas", mes = null } = {}) {
  return transacoes
    .filter((t) => {
      if (tipo !== "todas" && t.tipo !== tipo) return false;
      if (mes && chaveMes(t.data) !== mes) return false;
      return true;
    })
    .sort((a, b) => {
      // Data decrescente; em empate, a hora mais nova primeiro.
      if (a.data === b.data) return String(b.hora ?? "").localeCompare(String(a.hora ?? ""));
      return String(b.data).localeCompare(String(a.data));
    });
}
