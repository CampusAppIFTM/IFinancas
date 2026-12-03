/**
 * src/components/EstadoVazio.js
 * ---------------------------------------------------------------------------
 * Estado exibido quando não há nada para mostrar (sem transações, sem metas).
 *
 * Um app sem estado vazio parece QUEBRADO. Aqui o usuário recebe: um símbolo,
 * uma explicação do porquê e um botão para resolver o problema.
 * ---------------------------------------------------------------------------
 */
import { StyleSheet, Text, View } from "react-native";

import Botao from "./Botao";
import { CORES, ESPACO, RAIO } from "../tema";

const EstadoVazio = ({
  icone = "📭",
  titulo,
  mensagem,
  acaoTitulo = null,
  aoPressionarAcao = null,
}) => (
  <View style={estilos.container}>
    <View style={estilos.circulo}>
      <Text style={estilos.icone}>{icone}</Text>
    </View>

    <Text style={estilos.titulo}>{titulo}</Text>
    <Text style={estilos.mensagem}>{mensagem}</Text>

    {acaoTitulo && (
      <Botao
        titulo={acaoTitulo}
        aoPressionar={aoPressionarAcao}
        estilo={estilos.botao}
      />
    )}
  </View>
);

export default EstadoVazio;

const estilos = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: ESPACO.xl,
    paddingHorizontal: ESPACO.lg,
  },
  circulo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: CORES.verdeClaro,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: ESPACO.md,
  },
  icone: {
    fontSize: 44,
  },
  titulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginBottom: 6,
    textAlign: "center",
  },
  mensagem: {
    fontSize: 14.5,
    color: CORES.textoSuave,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: ESPACO.md,
  },
  botao: {
    alignSelf: "stretch",
    borderRadius: RAIO.md,
  },
});
