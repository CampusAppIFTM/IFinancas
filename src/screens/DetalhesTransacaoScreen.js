/**
 * src/screens/DetalhesTransacaoScreen.js
 * ---------------------------------------------------------------------------
 * Detalhe de um lançamento, com edição e exclusão.
 *
 * A exclusão passa por um diálogo de confirmação (configurável em
 * Perfil > Segurança): apagar um lançamento é irreversível e afeta o saldo
 * de todas as telas de imediato.
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Botao from "../components/Botao";
import ModalConfirmacao from "../components/ModalConfirmacao";
import EstadoVazio from "../components/EstadoVazio";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";
import { obterCategoria } from "../services/categorias";
import { formatarData, formatarMoeda } from "../services/formatos";

const Linha = ({ rotulo, valor, cor }) => (
  <View style={estilos.linha}>
    <Text style={estilos.linhaRotulo}>{rotulo}</Text>
    <Text style={[estilos.linhaValor, cor && { color: cor }]}>{valor}</Text>
  </View>
);

const DetalhesTransacaoScreen = ({ route, navigation }) => {
  const { id } = route?.params ?? {};
  const { transacoes, excluirTransacao, config } = useFinanceiro();
  const { mostrar } = useAviso();
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const transacao = transacoes.find((t) => t.id === id);

  if (!transacao) {
    // O lançamento foi excluído em outra tela (ou o id não existe mais).
    return (
      <View style={estilos.tela}>
        <Cabecalho titulo="Detalhes" aoVoltar={() => navigation.goBack()} />
        <EstadoVazio
          icone="🗂️"
          titulo="Lançamento não encontrado"
          mensagem="Este registro não existe mais."
          acaoTitulo="Voltar para transações"
          aoPressionarAcao={() => navigation.goBack()}
        />
      </View>
    );
  }

  const categoria = obterCategoria(transacao.categoria, transacao.tipo);
  const receita = transacao.tipo === "receita";

  const confirmarExclusao = () => {
    // Se o usuário desativou a confirmação em Segurança, exclui direto.
    if (!config.confirmarExclusao) {
      excluirTransacao(transacao.id);
      mostrar("Transação excluída.", "aviso");
      navigation.goBack();
      return;
    }
    setConfirmando(true);
  };

  const excluir = () => {
    setExcluindo(true);
    try {
      excluirTransacao(transacao.id);
      setConfirmando(false);
      mostrar("Transação excluída com sucesso.", "aviso");
      navigation.goBack();
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo="Detalhes"
        subtitulo="Informações do lançamento"
        aoVoltar={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* Valor em destaque */}
        <View
          style={[
            estilos.destaque,
            {
              backgroundColor: receita ? CORES.verdeClaro : CORES.vermelhoClaro,
              borderColor: receita ? CORES.verde : CORES.vermelho,
            },
          ]}
        >
          <View style={[estilos.selo, { backgroundColor: `${categoria.cor}26` }]}>
            <Text style={estilos.seloTexto}>{categoria.icone}</Text>
          </View>

          <Text style={estilos.destaqueCategoria}>{categoria.nome}</Text>

          <Text
            style={[
              estilos.destaqueValor,
              { color: receita ? CORES.verde : CORES.vermelho },
            ]}
          >
            {receita ? "+" : "-"} {formatarMoeda(transacao.valor)}
          </Text>

          <View style={[estilos.badge, { borderColor: receita ? CORES.verde : CORES.vermelho }]}>
            <Text
              style={[
                estilos.badgeTexto,
                { color: receita ? CORES.verde : CORES.vermelho },
              ]}
            >
              {receita ? "Receita" : "Despesa"}
            </Text>
          </View>
        </View>

        {/* Informações */}
        <Cartao variante="branco" estilo={estilos.cartao}>
          <Text style={estilos.descricaoTitulo}>{transacao.descricao}</Text>
          <View style={estilos.separador} />

          <Linha rotulo="Tipo" valor={receita ? "Receita" : "Despesa"} />
          <Linha rotulo="Categoria" valor={categoria.nome} />
          <Linha rotulo="Data" valor={formatarData(transacao.data)} />
          <Linha rotulo="Horário" valor={transacao.hora || "—"} />
          <Linha
            rotulo="Valor"
            valor={formatarMoeda(transacao.valor)}
            cor={receita ? CORES.verde : CORES.vermelho}
          />
        </Cartao>

        {/* Ações */}
        <Botao
          titulo="Editar lançamento"
          variante="secundario"
          aoPressionar={() =>
            navigation.navigate("NovaTransacao", { id: transacao.id })
          }
          estilo={estilos.botao}
        />

        <Botao
          titulo="Excluir lançamento"
          variante="perigoContorno"
          aoPressionar={confirmarExclusao}
          estilo={estilos.botao}
        />
      </ScrollView>

      <ModalConfirmacao
        visivel={confirmando}
        titulo="Excluir lançamento?"
        mensagem={`"${transacao.descricao}" (${formatarMoeda(
          transacao.valor
        )}) será removido e o saldo será recalculado. Essa ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        aoConfirmar={excluir}
        aoCancelar={() => setConfirmando(false)}
        carregando={excluindo}
      />
    </View>
  );
};

export default DetalhesTransacaoScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: ESPACO.lg,
    paddingBottom: ESPACO.xl * 2,
  },

  destaque: {
    borderRadius: RAIO.lg,
    borderWidth: 1.5,
    alignItems: "center",
    paddingVertical: ESPACO.lg,
    paddingHorizontal: ESPACO.md,
  },
  selo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  seloTexto: {
    fontSize: 30,
  },
  destaqueCategoria: {
    fontSize: 15,
    fontWeight: "700",
    color: CORES.textoSuave,
  },
  destaqueValor: {
    fontSize: 34,
    fontWeight: "bold",
    letterSpacing: -1,
    marginTop: 4,
  },
  badge: {
    marginTop: 12,
    borderWidth: 1.5,
    borderRadius: RAIO.pill,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: CORES.branco,
  },
  badgeTexto: {
    fontSize: 13,
    fontWeight: "bold",
  },

  cartao: {
    marginTop: ESPACO.md,
  },
  descricaoTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginBottom: 12,
  },
  separador: {
    height: 1,
    backgroundColor: CORES.cinzaBorda,
    marginBottom: 6,
  },
  linha: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: CORES.cinzaClaro,
  },
  linhaRotulo: {
    fontSize: 14.5,
    color: CORES.textoSuave,
  },
  linhaValor: {
    fontSize: 14.5,
    fontWeight: "700",
    color: CORES.texto,
    maxWidth: "60%",
    textAlign: "right",
  },

  botao: {
    marginTop: 14,
    borderRadius: RAIO.md,
  },
});
