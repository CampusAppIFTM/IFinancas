/**
 * src/screens/HomeScreen.js
 * ---------------------------------------------------------------------------
 * Tela inicial (Dashboard) exibida quando existe um usuário autenticado.
 *
 * MANTIDO da versão original: cabeçalho com logo + avatar, identidade
 * verde-escuro e a barra de navegação inferior.
 *
 * INTEGRADO neste trabalho:
 *   - os números vêm do FinanceiroContext (fonte única compartilhada com as
 *     demais telas), e não mais de um estado local;
 *   - o saldo é CALCULADO a partir de receitas - despesas;
 *   - botão de ocultar valor, cards de receitas/despesas e a barra de
 *     abas que abre as demais telas.
 * ---------------------------------------------------------------------------
 */
import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFinanceiro, filtrarTransacoes } from "../contexto/FinanceiroContext";
import { useAbas } from "../navigation/AbasContext";
import { CORES, RAIO, SOMBRA } from "../tema";
import { formatarMoeda, chaveMesDeDate } from "../services/formatos";
import CartaoTransacao from "../components/CartaoTransacao";
import EstadoVazio from "../components/EstadoVazio";

const HomeScreen = ({ usuario }) => {
  const { transacoes, resumo, config, perfil } = useFinanceiro();
  const { irPara } = useAbas();
  const [saldoOculto, setSaldoOculto] = useState(config.ocultarSaldo);

  // Quando a preferência muda em Perfil > Segurança, a Home (que continua
  // montada por baixo das outras abas) precisa refletir a nova opção.
  useEffect(() => {
    setSaldoOculto(Boolean(config.ocultarSaldo));
  }, [config.ocultarSaldo]);

  const mesAtual = chaveMesDeDate(new Date());

  const transacoesMes = filtrarTransacoes(transacoes, { mes: mesAtual });
  const receitasMes = transacoesMes
    .filter((t) => t.tipo === "receita")
    .reduce((total, t) => total + (Number(t.valor) || 0), 0);
  const despesasMes = transacoesMes
    .filter((t) => t.tipo === "despesa")
    .reduce((total, t) => total + (Number(t.valor) || 0), 0);

  // As 5 mais recentes: a Home é um resumo, não um extrato completo.
  const ultimas = filtrarTransacoes(transacoes).slice(0, 5);

  // `perfil.nome` vem primeiro: é o que o usuário edita em Perfil > Editar
  // perfil. Sem isso, o avatar da Home continuaria mostrando a letra do nome
  // original da conta depois da edição (dado incoerente entre telas).
  const nomeExibido = perfil.nome || usuario?.displayName || "U";
  const inicial = nomeExibido.charAt(0).toUpperCase();
  const valorExibido = saldoOculto ? "R$ ••••••" : formatarMoeda(resumo.saldo);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={CORES.verdeEscuro} />

      {/* ---------- Cabeçalho ---------- */}
      <View style={styles.header}>
        <View style={styles.headerLogoRow}>
          <Image
            source={require("../../assets/logo-if.png")}
            style={styles.imagem}
            resizeMode="contain"
          />
          <Text style={styles.headerTitulo}>inanças</Text>
        </View>

        <View>
          {usuario?.photoURL ? (
            <Image style={styles.avatar} source={{ uri: usuario.photoURL }} />
          ) : (
            <View style={[styles.avatar, styles.avatarVazio]}>
              <Text style={styles.avatarInicial}>{inicial}</Text>
            </View>
          )}
        </View>
      </View>

      <FlatList
        style={styles.conteudo}
        contentContainerStyle={styles.conteudoConteudo}
        data={ultimas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CartaoTransacao
            transacao={item}
            aoPressionar={() => irPara("transacoes")}
          />
        )}
        ListHeaderComponent={
          <>
            {/* ---------- Card de saldo ---------- */}
            <View style={styles.cardSaldo}>
              <View style={styles.cardSaldoTopo}>
                <Text style={styles.cardLabel}>Saldo atual</Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setSaldoOculto((v) => !v)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.botaoOlho}
                >
                  <Text style={styles.olho}>{saldoOculto ? "🙈" : "👁️"}</Text>
                </TouchableOpacity>
              </View>

              <Text
                style={[
                  styles.cardValor,
                  resumo.saldo < 0 && { color: CORES.vermelho },
                ]}
              >
                {valorExibido}
              </Text>

              <View style={styles.cardLinha} />

              <Text style={styles.cardRodape}>
                {saldoOculto
                  ? "Toque no ícone para mostrar"
                  : "Atualizado automaticamente"}
              </Text>
            </View>

            {/* ---------- Receitas x despesas (mês atual) ---------- */}
            <View style={styles.resumoLinha}>
              <View style={[styles.resumoCard, styles.resumoReceita]}>
                <Text style={styles.resumoTitulo}>Receitas</Text>
                <Text style={styles.resumoValorReceita}>
                  {saldoOculto ? "R$ ••••" : formatarMoeda(receitasMes)}
                </Text>
                <Text style={styles.resumoPeriodo}>este mês</Text>
              </View>

              <View style={[styles.resumoCard, styles.resumoDespesa]}>
                <Text style={[styles.resumoTitulo, { color: CORES.vermelho }]}>
                  Despesas
                </Text>
                <Text style={styles.resumoValorDespesa}>
                  {saldoOculto ? "R$ ••••" : formatarMoeda(despesasMes)}
                </Text>
                <Text style={styles.resumoPeriodo}>este mês</Text>
              </View>
            </View>

            {/* ---------- Seção "Últimas transações" ---------- */}
            <View style={styles.secaoHeader}>
              <Text style={styles.secaoTitulo}>Últimas transações</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => irPara("transacoes")}
              >
                <Text style={styles.verTodas}>ver todas</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.espacadorLista} />
          </>
        }
        ListEmptyComponent={
          <EstadoVazio
            icone="💸"
            titulo="Nenhum lançamento ainda"
            mensagem="Registre sua primeira receita ou despesa para ver o saldo mudar."
            acaoTitulo="+ Nova transação"
            aoPressionarAcao={() => irPara("transacoes")}
          />
        }
      />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  // Cabeçalho
  header: {
    backgroundColor: CORES.verdeEscuro,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerLogoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  imagem: {
    width: 30,
    height: 30,
    marginRight: 0,
  },
  headerTitulo: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 6,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
  },
  avatarVazio: {
    backgroundColor: CORES.verde,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "transparent",
  },
  avatarInicial: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "bold",
  },

  conteudo: {
    flex: 1,
  },
  conteudoConteudo: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },

  // Card de saldo
  cardSaldo: {
    borderWidth: 1.5,
    borderColor: CORES.verdeEscuro,
    borderRadius: RAIO.lg,
    padding: 18,
    backgroundColor: CORES.verdeClaro,
    ...SOMBRA,
  },
  cardSaldoTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardLabel: {
    fontSize: 16,
    color: CORES.texto,
    fontWeight: "600",
  },
  botaoOlho: {
    width: 40,
    height: 34,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: CORES.verdeEscuro,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: CORES.branco,
  },
  olho: {
    fontSize: 16,
  },
  cardValor: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#111",
    marginTop: 8,
    letterSpacing: -1,
  },
  cardLinha: {
    height: 1.5,
    backgroundColor: CORES.verdeEscuro,
    opacity: 0.45,
    marginVertical: 12,
  },
  cardRodape: {
    fontSize: 13,
    color: CORES.textoSuave,
    textAlign: "center",
  },

  // Receitas / despesas
  resumoLinha: {
    flexDirection: "row",
    gap: 14,
    marginTop: 18,
  },
  resumoCard: {
    flex: 1,
    borderRadius: RAIO.lg,
    borderWidth: 1.5,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: "center",
    ...SOMBRA,
    shadowOpacity: 0.05,
  },
  resumoReceita: {
    backgroundColor: CORES.verdeClaro,
    borderColor: CORES.verdeEscuro,
  },
  resumoDespesa: {
    backgroundColor: CORES.vermelhoClaro,
    borderColor: CORES.vermelho,
  },
  resumoTitulo: {
    fontSize: 16,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  resumoValorReceita: {
    fontSize: 18,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginTop: 6,
  },
  resumoValorDespesa: {
    fontSize: 18,
    fontWeight: "bold",
    color: CORES.vermelho,
    marginTop: 6,
  },
  resumoPeriodo: {
    fontSize: 12,
    color: CORES.textoSuave,
    marginTop: 4,
  },

  // Seção "Últimas transações"
  secaoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 12,
  },
  secaoTitulo: {
    fontSize: 19,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  verTodas: {
    fontSize: 14,
    color: CORES.verde,
    fontWeight: "700",
  },
  espacadorLista: {
    height: 4,
  },
});
