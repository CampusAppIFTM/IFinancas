/**
 * src/components/Cabecalho.js
 * ---------------------------------------------------------------------------
 * Cabeçalho padrão das telas internas: faixa verde-escuro com título,
 * subtítulo e borda inferior arredondada (mesmo DNA visual do Dashboard).
 *
 * Todas as telas usam este componente para que o topo seja idêntico --
 * diferença de altura/cor entre telas é o que mais denuncia app amador.
 * ---------------------------------------------------------------------------
 */
import { Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CORES, ESPACO, RAIO } from "../tema";

const Cabecalho = ({ titulo, subtitulo, aoVoltar, direita }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[estilos.cabecalho, { paddingTop: insets.top + ESPACO.md }]}>
      <View style={estilos.linha}>
        {aoVoltar && (
          <TouchableOpacity
            onPress={aoVoltar}
            activeOpacity={0.7}
            style={estilos.botaoVoltar}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={estilos.setaVoltar}>‹</Text>
          </TouchableOpacity>
        )}

        <View style={estilos.textos}>
          <Text style={estilos.titulo}>{titulo}</Text>
          {!!subtitulo && <Text style={estilos.subtitulo}>{subtitulo}</Text>}
        </View>

        {direita}
      </View>
    </View>
  );
};

export default Cabecalho;

const estilos = StyleSheet.create({
  cabecalho: {
    backgroundColor: CORES.verdeEscuro,
    paddingHorizontal: ESPACO.lg,
    paddingBottom: ESPACO.lg,
    borderBottomLeftRadius: RAIO.xl,
    borderBottomRightRadius: RAIO.xl,
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
  },
  textos: {
    flex: 1,
  },
  botaoVoltar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  setaVoltar: {
    color: CORES.branco,
    fontSize: 30,
    lineHeight: 32,
    marginTop: -4,
    fontWeight: "600",
  },
  titulo: {
    color: CORES.branco,
    fontSize: 26,
    fontWeight: "bold",
    letterSpacing: -0.4,
  },
  subtitulo: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 15,
    marginTop: 4,
  },
});
