/**
 * src/screens/RelatorioScreen.js
 * ---------------------------------------------------------------------------
 * Relatório: resumo do período, receitas x despesas e distribuição de gastos.
 *
 * Filtros:
 *   - por PERÍODO: mês específico, últimos 3 meses ou tudo;
 *   - por MÊS: setas ‹ › para navegar entre os meses com lançamentos.
 *
 * Os gráficos são feitos com Views (sem biblioteca de charts): duas barras
 * verticais para receitas x despesas e barras horizontais para as categorias.
 * Sem dependência nova, sem risco de incompatibilidade com o Expo do projeto.
 * ---------------------------------------------------------------------------
 */
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Chip from "../components/Chip";
import EstadoVazio from "../components/EstadoVazio";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { categoriasDoTipo } from "../services/categorias";
import {
  chaveMes,
  formatarMoeda,
  hojeISO,
  rotuloMes,
} from "../services/formatos";

const PERIODOS = [
  { id: "mes", nome: "Mês" },
  { id: "tres", nome: "3 meses" },
  { id: "tudo", nome: "Tudo" },
];

/** Empurra uma chave aaaa-mm em `delta` meses (delta negativo = voltar). */
function somarMes(chave, delta) {
  const [ano, mes] = chave.split("-").map(Number);
  const data = new Date(ano, mes - 1 + delta, 1);
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
}

const RelatorioScreen = () => {
  const { transacoes } = useFinanceiro();
  const [periodo, setPeriodo] = useState("mes");
  // Guardamos a CHAVE do mês (e não o índice): quando uma transação antiga
  // é excluída a lista encurta e um índice acabaria apontando para outro mês.
  const [mesEscolhido, setMesEscolhido] = useState(null);

  /** Todos os meses com lançamento, do mais antigo para o mais recente. */
  const mesesOrdenados = useMemo(() => {
    const conjunto = new Set(transacoes.map((t) => chaveMes(t.data)));
    // Garante que o mês atual sempre apareça (mesmo sem lançamentos nele).
    conjunto.add(chaveMes(hojeISO()));
    return Array.from(conjunto).sort();
  }, [transacoes]);

  // Padrão: mês mais recente. Se o mês escolhido sumir da lista (dados
  // apagados), voltamos ao mais recente automaticamente.
  const mesSelecionado = useMemo(() => {
    if (mesEscolhido && mesesOrdenados.includes(mesEscolhido)) return mesEscolhido;
    return mesesOrdenados[mesesOrdenados.length - 1];
  }, [mesEscolhido, mesesOrdenados]);

  const indiceMes = mesesOrdenados.indexOf(mesSelecionado);
  const podeVoltar = indiceMes > 0;
  const podeAvancar = indiceMes < mesesOrdenados.length - 1;

  const irParaMesAnterior = () => {
    if (podeVoltar) setMesEscolhido(mesesOrdenados[indiceMes - 1]);
  };
  const irParaProximoMes = () => {
    if (podeAvancar) setMesEscolhido(mesesOrdenados[indiceMes + 1]);
  };

  const chavesDoPeriodo = useMemo(() => {
    if (periodo === "tudo") return mesesOrdenados;
    if (periodo === "tres") {
      const inicio = Math.max(0, indiceMes - 2);
      return mesesOrdenados.slice(inicio, indiceMes + 1);
    }
    return [mesSelecionado];
  }, [periodo, mesesOrdenados, indiceMes, mesSelecionado]);

  const conjuntoPeriodo = useMemo(
    () => new Set(chavesDoPeriodo),
    [chavesDoPeriodo]
  );

  const doPeriodo = useMemo(
    () => transacoes.filter((t) => conjuntoPeriodo.has(chaveMes(t.data))),
    [transacoes, conjuntoPeriodo]
  );

  const receitas = doPeriodo
    .filter((t) => t.tipo === "receita")
    .reduce((s, t) => s + (Number(t.valor) || 0), 0);

  const despesas = doPeriodo
    .filter((t) => t.tipo === "despesa")
    .reduce((s, t) => s + (Number(t.valor) || 0), 0);

  const saldo = receitas - despesas;

  /** Gastos agrupados por categoria (apenas despesas), do maior para o menor. */
  const porCategoria = useMemo(() => {
    const mapa = new Map();

    doPeriodo
      .filter((t) => t.tipo === "despesa")
      .forEach((t) => {
        const chave = t.categoria ?? "outras-despesas";
        mapa.set(chave, (mapa.get(chave) ?? 0) + (Number(t.valor) || 0));
      });

    return Array.from(mapa.entries())
      .map(([id, valor]) => ({ id, valor }))
      .sort((a, b) => b.valor - a.valor);
  }, [doPeriodo]);

  const maiorGasto = porCategoria[0] ?? null;
  const maiorDespesa = useMemo(
    () =>
      doPeriodo
        .filter((t) => t.tipo === "despesa")
        .sort((a, b) => (Number(b.valor) || 0) - (Number(a.valor) || 0))[0] ?? null,
    [doPeriodo]
  );

  const semDados = doPeriodo.length === 0;
  const maxBarra = Math.max(receitas, despesas, 1);
  const totalCategorias = porCategoria.reduce((s, c) => s + c.valor, 0) || 1;

  const rotuloPeriodo =
    periodo === "mes"
      ? rotuloMes(mesSelecionado)
      : periodo === "tres"
      ? `últimos ${chavesDoPeriodo.length} meses`
      : "todo o período";

  return (
    <View style={estilos.tela}>
      <Cabecalho titulo="Relatório" subtitulo="Entenda para onde vai seu dinheiro" />

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* ---------- Filtros ---------- */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.filtros}
          style={estilos.filtrosArea}
        >
          {PERIODOS.map((p) => (
            <Chip
              key={p.id}
              rotulo={p.nome}
              ativo={periodo === p.id}
              aoPressionar={() => setPeriodo(p.id)}
            />
          ))}
        </ScrollView>

        {/* Navegação de mês (apenas quando o período é "Mês") */}
        {periodo === "mes" && (
          <View style={estilos.navegadorMes}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={irParaMesAnterior}
              disabled={!podeVoltar}
              style={[estilos.seta, !podeVoltar && estilos.setaDesabilitada]}
            >
              <Text style={estilos.setaTexto}>‹</Text>
            </TouchableOpacity>

            <Text style={estilos.mesTexto}>{rotuloMes(mesSelecionado)}</Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={irParaProximoMes}
              disabled={!podeAvancar}
              style={[estilos.seta, !podeAvancar && estilos.setaDesabilitada]}
            >
              <Text style={estilos.setaTexto}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={estilos.periodoRotulo}>Exibindo: {rotuloPeriodo}</Text>

        {semDados ? (
          <EstadoVazio
            icone="📊"
            titulo="Sem dados neste período"
            mensagem="Escolha outro período ou registre novas transações."
          />
        ) : (
          <>
            {/* ---------- Resumo ---------- */}
            <View style={estilos.resumoLinha}>
              <View style={[estilos.resumoCard, estilos.cardReceita]}>
                <Text style={estilos.resumoRotulo}>Receitas</Text>
                <Text style={estilos.resumoReceita}>{formatarMoeda(receitas)}</Text>
              </View>

              <View style={[estilos.resumoCard, estilos.cardDespesa]}>
                <Text style={estilos.resumoRotulo}>Despesas</Text>
                <Text style={estilos.resumoDespesa}>{formatarMoeda(despesas)}</Text>
              </View>
            </View>

            <Cartao
              variante="verde"
              estilo={estilos.cartaoSaldo}
              conteudoEstilo={estilos.cartaoSaldoConteudo}
            >
              <Text style={estilos.saldoRotulo}>Saldo do período</Text>
              <Text
                style={[
                  estilos.saldoValor,
                  { color: saldo < 0 ? CORES.vermelho : CORES.verdeEscuro },
                ]}
              >
                {formatarMoeda(saldo)}
              </Text>
              <Text style={estilos.saldoDica}>
                {saldo >= 0
                  ? "Você gastou menos do que recebeu 👏"
                  : "Atenção: os gastos superaram as receitas."}
              </Text>
            </Cartao>

            {/* ---------- Gráfico: receitas x despesas ---------- */}
            <Cartao
              variante="branco"
              estilo={estilos.cartao}
              conteudoEstilo={estilos.cartaoConteudo}
            >
              <Text style={estilos.cartaoTitulo}>Receitas x despesas</Text>

              <View style={estilos.graficoBarras}>
                <View style={estilos.grupoBarra}>
                  <Text style={estilos.valorBarra}>{formatarMoeda(receitas)}</Text>
                  <View style={estilos.areaBarra}>
                    <View
                      style={[
                        estilos.barra,
                        {
                          height: Math.max(
                            8,
                            Math.round((receitas / maxBarra) * 130)
                          ),
                          backgroundColor: CORES.verde,
                        },
                      ]}
                    />
                  </View>
                  <Text style={estilos.rotuloBarra}>Receitas</Text>
                </View>

                <View style={estilos.grupoBarra}>
                  <Text style={estilos.valorBarra}>{formatarMoeda(despesas)}</Text>
                  <View style={estilos.areaBarra}>
                    <View
                      style={[
                        estilos.barra,
                        {
                          height: Math.max(
                            8,
                            Math.round((despesas / maxBarra) * 130)
                          ),
                          backgroundColor: CORES.vermelho,
                        },
                      ]}
                    />
                  </View>
                  <Text style={estilos.rotuloBarra}>Despesas</Text>
                </View>
              </View>
            </Cartao>

            {/* ---------- Distribuição por categoria ---------- */}
            <Cartao
              variante="branco"
              estilo={estilos.cartao}
              conteudoEstilo={estilos.cartaoConteudo}
            >
              <Text style={estilos.cartaoTitulo}>Gastos por categoria</Text>

              {porCategoria.length === 0 ? (
                <Text style={estilos.semCategorias}>
                  Nenhuma despesa no período selecionado.
                </Text>
              ) : (
                porCategoria.map((item) => {
                  const categoria = categoriasDoTipo("despesa").find(
                    (c) => c.id === item.id
                  );
                  const percentual = (item.valor / totalCategorias) * 100;
                  const info = categoria ?? {
                    nome: "Outros",
                    icone: "📦",
                    cor: CORES.textoSuave,
                  };

                  return (
                    <View key={item.id} style={estilos.categoriaLinha}>
                      <View style={estilos.categoriaTopo}>
                        <View style={estilos.categoriaEsquerda}>
                          <View
                            style={[
                              estilos.categoriaSelo,
                              { backgroundColor: `${info.cor}22` },
                            ]}
                          >
                            <Text style={estilos.categoriaIcone}>{info.icone}</Text>
                          </View>
                          <View>
                            <Text style={estilos.categoriaNome}>{info.nome}</Text>
                            <Text style={estilos.categoriaValor}>
                              {formatarMoeda(item.valor)}
                            </Text>
                          </View>
                        </View>

                        <Text style={estilos.categoriaPercentual}>
                          {percentual.toFixed(0)}%
                        </Text>
                      </View>

                      <View style={estilos.categoriaTrilho}>
                        <View
                          style={[
                            estilos.categoriaPreenchimento,
                            {
                              width: `${percentual}%`,
                              backgroundColor: info.cor,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })
              )}
            </Cartao>

            {/* ---------- Indicadores ---------- */}
            <View style={estilos.indicadoresLinha}>
              <Cartao
                variante="cinza"
                estilo={estilos.indicador}
                conteudoEstilo={estilos.indicadorConteudo}
              >
                <Text style={estilos.indicadorValor}>{doPeriodo.length}</Text>
                <Text style={estilos.indicadorRotulo}>lançamentos</Text>
              </Cartao>

              <Cartao
                variante="cinza"
                estilo={estilos.indicador}
                conteudoEstilo={estilos.indicadorConteudo}
              >
                <Text style={estilos.indicadorValor}>
                  {maiorGasto
                    ? `${(
                        (maiorGasto.valor / totalCategorias) *
                        100
                      ).toFixed(0)}%`
                    : "—"}
                </Text>
                <Text style={estilos.indicadorRotulo}>maior categoria</Text>
              </Cartao>

              <Cartao
                variante="cinza"
                estilo={estilos.indicador}
                conteudoEstilo={estilos.indicadorConteudo}
              >
                <Text style={estilos.indicadorValor} numberOfLines={1}>
                  {maiorDespesa ? formatarMoeda(maiorDespesa.valor) : "—"}
                </Text>
                <Text style={estilos.indicadorRotulo}>maior gasto</Text>
              </Cartao>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default RelatorioScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: ESPACO.lg,
    paddingBottom: ESPACO.xl * 2,
  },

  filtrosArea: {
    maxHeight: 52,
    marginHorizontal: -ESPACO.lg,
  },
  filtros: {
    paddingHorizontal: ESPACO.lg,
  },

  navegadorMes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    backgroundColor: CORES.cinzaClaro,
    borderRadius: RAIO.md,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  seta: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: CORES.branco,
  },
  setaDesabilitada: {
    opacity: 0.35,
  },
  setaTexto: {
    fontSize: 26,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginTop: -4,
  },
  mesTexto: {
    fontSize: 16,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    textTransform: "capitalize",
  },

  periodoRotulo: {
    fontSize: 13,
    color: CORES.textoFraco,
    marginTop: 10,
    marginBottom: 14,
  },

  resumoLinha: {
    flexDirection: "row",
    gap: 12,
  },
  resumoCard: {
    flex: 1,
    borderRadius: RAIO.md,
    borderWidth: 1.5,
    padding: 14,
  },
  cardReceita: {
    backgroundColor: CORES.verdeClaro,
    borderColor: CORES.verde,
  },
  cardDespesa: {
    backgroundColor: CORES.vermelhoClaro,
    borderColor: CORES.vermelho,
  },
  resumoRotulo: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginBottom: 5,
    fontWeight: "600",
  },
  resumoReceita: {
    fontSize: 16.5,
    fontWeight: "bold",
    color: CORES.verde,
  },
  resumoDespesa: {
    fontSize: 16.5,
    fontWeight: "bold",
    color: CORES.vermelho,
  },

  cartaoSaldo: {
    marginTop: 14,
  },
  cartaoSaldoConteudo: {
    padding: 18,
    alignItems: "center",
  },
  saldoRotulo: {
    fontSize: 14,
    color: CORES.textoSuave,
    fontWeight: "600",
  },
  saldoValor: {
    fontSize: 30,
    fontWeight: "bold",
    letterSpacing: -0.8,
    marginTop: 4,
  },
  saldoDica: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginTop: 6,
    textAlign: "center",
  },

  cartao: {
    marginTop: 14,
  },
  cartaoConteudo: {
    padding: 18,
  },
  cartaoTitulo: {
    fontSize: 16.5,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginBottom: 16,
  },

  graficoBarras: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    paddingBottom: 4,
  },
  grupoBarra: {
    alignItems: "center",
    width: "42%",
  },
  valorBarra: {
    fontSize: 13.5,
    fontWeight: "bold",
    color: CORES.texto,
    marginBottom: 8,
  },
  areaBarra: {
    height: 130,
    justifyContent: "flex-end",
    width: "100%",
    alignItems: "center",
  },
  barra: {
    width: 56,
    borderRadius: 12,
  },
  rotuloBarra: {
    fontSize: 13.5,
    color: CORES.textoSuave,
    marginTop: 8,
    fontWeight: "700",
  },

  semCategorias: {
    fontSize: 14,
    color: CORES.textoSuave,
    textAlign: "center",
    paddingVertical: 12,
  },

  categoriaLinha: {
    marginBottom: 16,
  },
  categoriaTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  categoriaEsquerda: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  categoriaSelo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
  },
  categoriaIcone: {
    fontSize: 18,
  },
  categoriaNome: {
    fontSize: 14.5,
    fontWeight: "700",
    color: CORES.texto,
  },
  categoriaValor: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginTop: 1,
  },
  categoriaPercentual: {
    fontSize: 14.5,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  categoriaTrilho: {
    height: 10,
    borderRadius: 999,
    backgroundColor: CORES.cinzaClaro,
    overflow: "hidden",
  },
  categoriaPreenchimento: {
    height: "100%",
    borderRadius: 999,
  },

  indicadoresLinha: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  indicador: {
    flex: 1,
  },
  indicadorConteudo: {
    padding: 14,
    alignItems: "center",
  },
  indicadorValor: {
    fontSize: 17,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  indicadorRotulo: {
    fontSize: 11.5,
    color: CORES.textoSuave,
    marginTop: 4,
    textAlign: "center",
  },
});
