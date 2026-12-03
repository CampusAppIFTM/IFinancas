/**
 * src/components/Botao.js
 * ---------------------------------------------------------------------------
 * Botão reutilizável com estados de interação.
 *
 * `variantes`:
 *   primario        fundo verde, texto branco   (ações principais)
 *   secundario      fundo verde-claro           (ações de apoio)
 *   perigo          fundo vermelho              (ações destructivas)
 *   perigoContorno  fundo rosa + borda vermelha (Sair da conta, Cancelar)
 *   fantasma        sem fundo, texto verde      (links de ação)
 *
 * `carregando` bloqueia o toque e mostra um indicador: sem isso, um duplo
 * toque dispara duas gravações seguidas (o clássico item duplicado).
 * ---------------------------------------------------------------------------
 */
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { CORES, ESPACO, RAIO, SOMBRA } from "../tema";

const Botao = ({
  titulo,
  aoPressionar,
  variante = "primario",
  carregando = false,
  desabilitado = false,
  icone = null,
  estilo = {},
  textoEstilo = {},
}) => {
  const bloqueado = desabilitado || carregando;
  const corTexto = CORES_TIPO_TEXTO[variante] ?? CORES.branco;
  const corIndicador = CORES_TIPO_INDICADOR[variante] ?? CORES.branco;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={aoPressionar}
      disabled={bloqueado}
      style={[
        estilos.base,
        estilos[variante],
        bloqueado && estilos.bloqueado,
        estilo,
      ]}
    >
      <View style={estilos.conteudo}>
        {carregando ? (
          <ActivityIndicator color={corIndicador} size="small" />
        ) : (
          <>
            {!!icone && <Text style={estilos.icone}>{icone}</Text>}
            <Text
              style={[estilos.texto, { color: corTexto }, textoEstilo]}
              numberOfLines={1}
            >
              {titulo}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default Botao;

const CORES_TIPO_TEXTO = {
  primario: CORES.branco,
  secundario: CORES.verdeEscuro,
  perigo: CORES.branco,
  perigoContorno: CORES.vermelho,
  fantasma: CORES.verde,
};

const CORES_TIPO_INDICADOR = {
  primario: CORES.branco,
  secundario: CORES.verdeEscuro,
  perigo: CORES.branco,
  perigoContorno: CORES.vermelho,
  fantasma: CORES.verde,
};

const estilos = StyleSheet.create({
  base: {
    borderRadius: RAIO.pill,
    paddingVertical: 16,
    paddingHorizontal: ESPACO.lg,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
  },
  conteudo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  icone: {
    fontSize: 18,
    marginRight: 8,
  },
  texto: {
    fontSize: 17,
    fontWeight: "bold",
    letterSpacing: -0.2,
  },
  primario: {
    backgroundColor: CORES.verde,
    ...SOMBRA,
  },
  secundario: {
    backgroundColor: CORES.verdeClaro,
  },
  perigo: {
    backgroundColor: CORES.vermelho,
    ...SOMBRA,
  },
  perigoContorno: {
    backgroundColor: CORES.vermelhoClaro,
    borderWidth: 1.5,
    borderColor: CORES.vermelho,
  },
  fantasma: {
    backgroundColor: "transparent",
    minHeight: 44,
    paddingVertical: 10,
  },
  bloqueado: {
    opacity: 0.55,
  },
});
