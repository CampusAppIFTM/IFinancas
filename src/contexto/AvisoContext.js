/**
 * src/contexto/AvisoContext.js
 * ---------------------------------------------------------------------------
 * Mensagens de sucesso/erro/confirmação (toast) compartilhadas por todas as
 * telas.
 *
 * Uso em qualquer tela:
 *   const { mostrar } = useAviso();
 *   mostrar("Transação salva!", "sucesso");   // "erro" | "aviso"
 *
 * Centralizar evita cada tela inventar seu próprio jeito de avisar -- e
 * garante que o aviso apareça ACIMA da navegação, sem ser cortado.
 * ---------------------------------------------------------------------------
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CORES, RAIO, SOMBRA_FORTA } from "../tema";

const AvisoContext = createContext({ mostrar: () => {} });

const CORES_TIPO = {
  sucesso: { fundo: CORES.verdeEscuro, texto: CORES.branco },
  erro: { fundo: CORES.vermelho, texto: CORES.branco },
  aviso: { fundo: "#8A6D1F", texto: CORES.branco },
};

export const AvisoProvider = ({ children }) => {
  const [aviso, setAviso] = useState(null);
  const entrada = useRef(new Animated.Value(0)).current;
  const temporizador = useRef(null);
  const insets = useSafeAreaInsets();

  const esconder = useCallback(() => {
    Animated.timing(entrada, {
      toValue: 0,
      duration: 180,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(() => setAviso(null));
  }, [entrada]);

  const mostrar = useCallback(
    (texto, tipo = "sucesso") => {
      if (temporizador.current) clearTimeout(temporizador.current);

      setAviso({ texto, tipo: CORES_TIPO[tipo] ? tipo : "sucesso" });
      entrada.setValue(0);
      Animated.timing(entrada, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      temporizador.current = setTimeout(() => {
        temporizador.current = null;
        esconder();
      }, 2600);
    },
    [entrada, esconder]
  );

  // Limpa o timer quando o provider desmonta (fast refresh / logout).
  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    []
  );

  const cor = aviso ? CORES_TIPO[aviso.tipo] : CORES_TIPO.sucesso;

  return (
    <AvisoContext.Provider value={{ mostrar }}>
      {children}

      {aviso && (
        <Animated.View
          pointerEvents="none"
          style={[
            estilos.aviso,
            {
              top: insets.top + 12,
              backgroundColor: cor.fundo,
              opacity: entrada,
              transform: [
                {
                  translateY: entrada.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-24, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={estilos.pontinho} />
          <Text style={[estilos.texto, { color: cor.texto }]} numberOfLines={3}>
            {aviso.texto}
          </Text>
        </Animated.View>
      )}
    </AvisoContext.Provider>
  );
};

export function useAviso() {
  return useContext(AvisoContext);
}

const estilos = StyleSheet.create({
  aviso: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 999,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: RAIO.md,
    ...SOMBRA_FORTA,
  },
  pontinho: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.85)",
    marginRight: 10,
  },
  texto: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
});
