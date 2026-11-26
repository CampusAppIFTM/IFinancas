/**
 * src/screens/TransacoesScreen.js
 * ---------------------------------------------------------------------------
 * Lista completa de receitas e despesas, com filtros e agrupamento por data.
 *
 * Estrutura:
 *   - chips de filtro (Todas / Receitas / Despesas / Este mês);
 *   - SectionList agrupada em "Hoje", "Ontem" ou "dd/mm/aaaa";
 *   - cartão com categoria, descrição, data, hora e valor;
 *   - estado vazio com atalho para criar a primeira transação.
 * ---------------------------------------------------------------------------
 */
import { useMemo, useState } from "react";
import { ScrollView, SectionList, StyleSheet, Text, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Chip from "../components/Chip";
import CartaoTransacao from "../components/CartaoTransacao";
import EstadoVazio from "../components/EstadoVazio";
import Botao from "../components/Botao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro, filtrarTransacoes } from "../contexto/FinanceiroContext";
import { agruparPorData, chaveMesDeDate, formatarMoeda } from "../services/formatos";

const FILTROS = [
  { id: "todas", nome: "Todas" },
  { id: "receita", nome: "Receitas" },
  { id: "despesa", nome: "Despesas" },
  { id: "mes", nome: "Este mês" },
];

const TransacoesScreen = ({ navigation }) => {
  const { transacoes } = useFinanceiro();
  const [filtro, setFiltro] = useState("todas");

  const mesAtual = chaveMesDeDate(new Date());

  const filtradas = useMemo(() => {
    const opcoes =
      filtro === "mes"
        ? { tipo: "todas", mes: mesAtual }
        : { tipo: filtro, mes: null };
    return filtrarTransacoes(transacoes, opcoes);
  }, [transacoes, filtro, mesAtual]);

  const secoes = useMemo(() => agruparPorData(filtradas), [filtradas]);

  const totalReceitas = filtradas
    .filter((t) => t.tipo === "receita")
    .reduce((s, t) => s + (Number(t.valor) || 0), 0);
  const totalDespesas = filtradas
    .filter((t) => t.tipo === "despesa")
    .reduce((s, t) => s + (Number(t.valor) || 0), 0);

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo="Transações"
        subtitulo="Gerencie todos os seus lançamentos"
      />

      <View style={estilos.corpo}>
        {/* Resumo do filtro atual */}
        <View style={estilos.resumo}>
          <View style={estilos.resumoItem}>
            <Text style={estilos.resumoRotulo}>Entradas</Text>
            <Text style={[estilos.resumoValor, { color: CORES.verde }]}>
              {formatarMoeda(totalReceitas)}
            </Text>
          </View>

          <View style={estilos.resumoDivisor} />

          <View style={estilos.resumoItem}>
            <Text style={estilos.resumoRotulo}>Saídas</Text>
            <Text style={[estilos.resumoValor, { color: CORES.vermelho }]}>
              {formatarMoeda(totalDespesas)}
            </Text>
          </View>

          <View style={estilos.resumoDivisor} />

          <View style={estilos.resumoItem}>
            <Text style={estilos.resumoRotulo}>Saldo</Text>
            <Text
              style={[
                estilos.resumoValor,
                { color: totalReceitas - totalDespesas < 0 ? CORES.vermelho : CORES.verdeEscuro },
              ]}
            >
              {formatarMoeda(totalReceitas - totalDespesas)}
            </Text>
          </View>
        </View>

        {/* Filtros */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.filtros}
          style={estilos.filtrosArea}
        >
          {FILTROS.map((f) => (
            <Chip
              key={f.id}
              rotulo={f.nome}
              ativo={filtro === f.id}
              aoPressionar={() => setFiltro(f.id)}
            />
          ))}
        </ScrollView>

        <SectionList
          sections={secoes}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={estilos.lista}
          renderItem={({ item }) => (
            <CartaoTransacao
              transacao={item}
              aoPressionar={() =>
                navigation.navigate("DetalhesTransacao", { id: item.id })
              }
            />
          )}
          renderSectionHeader={({ section }) => (
            <Text style={estilos.secao}>{section.titulo}</Text>
          )}
          ListEmptyComponent={
            <EstadoVazio
              icone="🔍"
              titulo="Nenhuma transação encontrada"
              mensagem={
                filtro === "todas"
                  ? "Você ainda não registrou nenhum lançamento."
                  : "Nenhum lançamento corresponde a este filtro."
              }
              acaoTitulo="+ Nova transação"
              aoPressionarAcao={() => navigation.navigate("NovaTransacao")}
            />
          }
          ListFooterComponent={
            filtradas.length > 0 ? (
              <Botao
                titulo="+ Nova transação"
                aoPressionar={() => navigation.navigate("NovaTransacao")}
                estilo={estilos.botaoNova}
              />
            ) : null
          }
        />
      </View>
    </View>
  );
};

export default TransacoesScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  corpo: {
    flex: 1,
    paddingTop: ESPACO.md,
  },

  resumo: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: ESPACO.lg,
    backgroundColor: CORES.verdeClaro,
    borderRadius: RAIO.md,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
    paddingVertical: 12,
  },
  resumoItem: {
    flex: 1,
    alignItems: "center",
  },
  resumoDivisor: {
    width: 1,
    height: 30,
    backgroundColor: CORES.cinzaBorda,
  },
  resumoRotulo: {
    fontSize: 12,
    color: CORES.textoSuave,
    marginBottom: 3,
  },
  resumoValor: {
    fontSize: 14.5,
    fontWeight: "bold",
  },

  filtrosArea: {
    marginTop: ESPACO.md,
    maxHeight: 52,
  },
  filtros: {
    paddingHorizontal: ESPACO.lg,
    paddingVertical: 2,
  },

  lista: {
    paddingHorizontal: ESPACO.lg,
    paddingTop: 6,
    paddingBottom: ESPACO.xl,
  },
  secao: {
    fontSize: 13.5,
    fontWeight: "bold",
    color: CORES.textoSuave,
    marginTop: 12,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  botaoNova: {
    marginTop: 6,
    borderRadius: RAIO.md,
  },
});
