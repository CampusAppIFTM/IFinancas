/**
 * src/components/BarraProgresso.js
 * ---------------------------------------------------------------------------
 * Barra de progresso com animação de largura.
 *
 * A animação é medida em tempo REAL: medimos a largura do trilho com
 * onLayout e animamos até a fração desejada. Assim a barra fica correta em
 * qualquer largura de tela (320px ou 430px) e o preenchimento "cresce"
 * suavemente quando o valor muda -- exatamente o efeito esperado de um app
 * financeiro moderno.
 *
 * `useNativeDriver: false` é obrigatório aqui: animamos `width`, que não é
 * propriedade suportada pelo driver nativo (são apenas transform/opacity).
 * ---------------------------------------------------------------------------
 */
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import { CORES } from "../tema";

const BarraProgresso = ({
  percentual = 0,
  cor = CORES.verde,
  altura = 18,
  trilho = CORES.cinza,
}) => {
  const largura = useRef(new Animated.Value(0)).current;
  const [larguraTrilho, setLarguraTrilho] = useState(0);

  const alvo = Math.max(0, Math.min(100, percentual));

  useEffect(() => {
    if (larguraTrilho <= 0) return;

    const destino = (alvo / 100) * larguraTrilho;

    Animated.timing(largura, {
      toValue: destino,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [alvo, larguraTrilho, largura]);

  return (
    <View
      style={[estilos.trilho, { height: altura, backgroundColor: trilho }]}
      onLayout={(evento) =>
        setLarguraTrilho(evento.nativeEvent.layout.width)
      }
    >
      <Animated.View
        style={[
          estilos.preenchimento,
          { width: largura, backgroundColor: cor, borderRadius: altura / 2 },
        ]}
      />
    </View>
  );
};

export default BarraProgresso;

const estilos = StyleSheet.create({
  trilho: {
    width: "100%",
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: CORES.cinza,
  },
  preenchimento: {
    height: "100%",
    borderRadius: 999,
  },
});
