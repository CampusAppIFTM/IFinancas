/**
 * src/screens/MetasScreen.js
 * ---------------------------------------------------------------------------
 * Listagem de metas financeiras em cards com barra de progresso animada.
 *
 * Cada card mostra: nome, valor atual / valor desejado, percentual concluído
 * e quanto falta. Tocar no card abre a edição (também é por lá que se
 * exclui a meta).
 * ---------------------------------------------------------------------------
 */
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import BarraProgresso from "../components/BarraProgresso";
import Botao from "../components/Botao";
import EstadoVazio from "../components/EstadoVazio";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { formatarMoeda } from "../services/formatos";

const CartaoMeta = ({ meta, aoPressionar }) => {
  const desejado = Number(meta.valorDesejado) || 0;
  const atual = Number(meta.valorAtual) || 0;
  const restante = Math.max(0, desejado - atual);
  const percentual = desejado > 0 ? Math.min(100, (atual / desejado) * 100) : 0;
  const concluida = desejado > 0 && atual >= desejado;

  return (
    <Cartao
      variante="cinza"
      aoPressionar={aoPressionar}
      estilo={estilos.cartao}
      conteudoEstilo={estilos.cartaoConteudo}
    >
      <View style={estilos.topo}>
        <Text style={estilos.nome} numberOfLines={1}>
          {meta.nome}
        </Text>
        <Text style={estilos.porcentagem}>{Math.round(percentual)}%</Text>
      </View>

      <Text style={estilos.valores}>
        <Text style={estilos.valorAtual}>{formatarMoeda(atual)}</Text>
        <Text style={estilos.valorSeparador}> / </Text>
        <Text style={estilos.valorDesejado}>{formatarMoeda(desejado)}</Text>
      </Text>

      <BarraProgresso percentual={percentual} />

      <View style={estilos.rodape}>
        <Text style={[estilos.concluido, concluida && { color: CORES.verde }]}>
          {concluida ? "Meta concluída! 🎉" : `${Math.round(percentual)}% concluído`}
        </Text>
        <Text style={estilos.faltam}>
          {concluida ? "valor atingido" : `faltam ${formatarMoeda(restante)}`}
        </Text>
      </View>
    </Cartao>
  );
};

const MetasScreen = ({ navigation }) => {
  const { metas } = useFinanceiro();

  return (
    <View style={estilos.tela}>
      <Cabecalho titulo="Metas financeiras" subtitulo="Acompanhe seu progresso" />

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {metas.length === 0 ? (
          <EstadoVazio
            icone="🎯"
            titulo="Nenhuma meta criada"
            mensagem="Defina objetivos como uma viagem, um notebook ou um fundo de emergência."
            acaoTitulo="+ Nova meta"
            aoPressionarAcao={() => navigation.navigate("NovaMeta")}
          />
        ) : (
          <>
            <View style={estilos.resumo}>
              <Text style={estilos.resumoTexto}>
                {metas.length} {metas.length === 1 ? "meta ativa" : "metas ativas"}
              </Text>
              <Text style={estilos.resumoDica}>Toque em uma meta para editar</Text>
            </View>

            {metas.map((meta) => (
              <CartaoMeta
                key={meta.id}
                meta={meta}
                aoPressionar={() => navigation.navigate("NovaMeta", { id: meta.id })}
              />
            ))}
          </>
        )}

        <Botao
          titulo="+ Nova meta"
          aoPressionar={() => navigation.navigate("NovaMeta")}
          estilo={estilos.botaoNova}
        />
      </ScrollView>
    </View>
  );
};

export default MetasScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: ESPACO.lg,
    paddingBottom: ESPACO.xl * 2,
  },

  resumo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  resumoTexto: {
    fontSize: 15,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  resumoDica: {
    fontSize: 12.5,
    color: CORES.textoFraco,
  },

  cartao: {
    marginBottom: 16,
  },
  cartaoConteudo: {
    padding: 18,
  },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  nome: {
    flex: 1,
    fontSize: 19,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginRight: 10,
  },
  porcentagem: {
    fontSize: 17,
    fontWeight: "bold",
    color: CORES.verde,
  },
  valores: {
    fontSize: 15,
    marginBottom: 12,
  },
  valorAtual: {
    fontWeight: "bold",
    color: CORES.verde,
    fontSize: 17,
  },
  valorSeparador: {
    color: CORES.textoSuave,
  },
  valorDesejado: {
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    fontSize: 17,
  },
  rodape: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  concluido: {
    fontSize: 14.5,
    fontWeight: "700",
    color: CORES.verdeEscuro,
  },
  faltam: {
    fontSize: 14,
    color: CORES.textoSuave,
  },

  botaoNova: {
    marginTop: 8,
    borderRadius: RAIO.md,
  },
});
