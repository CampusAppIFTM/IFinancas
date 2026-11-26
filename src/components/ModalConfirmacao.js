/**
 * src/components/ModalConfirmacao.js
 * ---------------------------------------------------------------------------
 * Diálogo de confirmação para ações irreversíveis (excluir lançamento,
 * excluir meta, sair da conta, apagar dados).
 *
 * Nenhuma ação destructiva acontece em um único toque. O usuário vê o que
 * será perdido e confirma -- e pode cancelar sem consequência.
 * ---------------------------------------------------------------------------
 */
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Botao from "./Botao";
import { CORES, ESPACO, RAIO, SOMBRA_FORTA } from "../tema";

const ModalConfirmacao = ({
  visivel,
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  aoConfirmar,
  aoCancelar,
  carregando = false,
  perigo = true,
}) => (
  <Modal
    visible={visivel}
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={aoCancelar}
  >
    <TouchableOpacity
      style={estilos.fundo}
      activeOpacity={1}
      onPress={carregando ? undefined : aoCancelar}
    >
      <TouchableOpacity activeOpacity={1} style={estilos.cartao}>
        <View
          style={[
            estilos.selo,
            { backgroundColor: perigo ? CORES.vermelhoClaro : CORES.verdeClaro },
          ]}
        >
          <Text style={estilos.seloTexto}>{perigo ? "⚠️" : "✅"}</Text>
        </View>

        <Text style={estilos.titulo}>{titulo}</Text>
        <Text style={estilos.mensagem}>{mensagem}</Text>

        <View style={estilos.acoes}>
          <Botao
            titulo="Cancelar"
            variante="fantasma"
            aoPressionar={aoCancelar}
            desabilitado={carregando}
            estilo={estilos.botao}
            textoEstilo={{ color: CORES.textoSuave }}
          />
          <Botao
            titulo={textoConfirmar}
            variante={perigo ? "perigo" : "primario"}
            aoPressionar={aoConfirmar}
            carregando={carregando}
            estilo={estilos.botao}
          />
        </View>
      </TouchableOpacity>
    </TouchableOpacity>
  </Modal>
);

export default ModalConfirmacao;

const estilos = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(15, 42, 31, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: ESPACO.lg,
  },
  cartao: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: CORES.branco,
    borderRadius: RAIO.lg,
    padding: ESPACO.lg,
    alignItems: "center",
    ...SOMBRA_FORTA,
  },
  selo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: ESPACO.sm,
  },
  seloTexto: {
    fontSize: 28,
  },
  titulo: {
    fontSize: 19,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    textAlign: "center",
  },
  mensagem: {
    fontSize: 14.5,
    color: CORES.textoSuave,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
  acoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: ESPACO.lg,
    alignSelf: "stretch",
  },
  botao: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
  },
});
