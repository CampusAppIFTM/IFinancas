/**
 * src/components/Campo.js
 * ---------------------------------------------------------------------------
 * Campo de formulário com label, mensagem de erro e opção de mostrar senha.
 *
 * O erro fica DENTRO do campo (borda vermelha + texto abaixo), e não num
 * alerta no topo: assim o usuário vê exatamente qual campo corrigir.
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { CORES, ESPACO, RAIO } from "../tema";

const Campo = ({
  rotulo,
  valor,
  aoMudar,
  erro = null,
  dica = null,
  placeholder = null,
  teclado = "default",
  seguro = false,
  autoCapitalize = "sentences",
  maxLength = null,
  multiline = false,
  desabilitado = false,
}) => {
  const [visivel, setVisivel] = useState(false);

  return (
    <View style={estilos.grupo}>
      {!!rotulo && <Text style={estilos.rotulo}>{rotulo}</Text>}

      <View
        style={[
          estilos.moldura,
          !!erro && estilos.molduraErro,
          desabilitado && estilos.molduraDesabilitado,
        ]}
      >
        <TextInput
          style={[estilos.input, multiline && estilos.inputMultiline]}
          value={valor}
          onChangeText={aoMudar}
          placeholder={placeholder}
          placeholderTextColor={CORES.textoFraco}
          keyboardType={teclado}
          secureTextEntry={seguro && !visivel}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          maxLength={maxLength}
          multiline={multiline}
          editable={!desabilitado}
        />

        {seguro && (
          <TouchableOpacity
            onPress={() => setVisivel((v) => !v)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={estilos.olho}>{visivel ? "Ocultar" : "Mostrar"}</Text>
          </TouchableOpacity>
        )}
      </View>

      {erro ? (
        <Text style={estilos.erro}>{erro}</Text>
      ) : dica ? (
        <Text style={estilos.dica}>{dica}</Text>
      ) : null}
    </View>
  );
};

export default Campo;

const estilos = StyleSheet.create({
  grupo: {
    marginBottom: ESPACO.md,
    // Obrigatório: nem todo pai estica os filhos (o Login usa
    // `alignItems: "center"` no ScrollView). Sem esta linha o campo encolhe
    // para a largura do label e vira uma caixinha minúscula.
    alignSelf: "stretch",
  },
  rotulo: {
    fontSize: 15,
    fontWeight: "700",
    color: CORES.verdeEscuro,
    marginBottom: 8,
  },
  moldura: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.cinzaClaro,
    borderRadius: RAIO.md,
    borderWidth: 1.5,
    borderColor: "transparent",
    paddingHorizontal: ESPACO.md,
    minHeight: 56,
  },
  molduraErro: {
    borderColor: CORES.vermelho,
    backgroundColor: CORES.vermelhoClaro,
  },
  molduraDesabilitado: {
    opacity: 0.6,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: CORES.texto,
    paddingVertical: 14,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  olho: {
    color: CORES.verde,
    fontWeight: "700",
    fontSize: 13,
    marginLeft: 10,
  },
  erro: {
    color: CORES.vermelho,
    fontSize: 13,
    marginTop: 6,
    fontWeight: "600",
  },
  dica: {
    color: CORES.textoSuave,
    fontSize: 12.5,
    marginTop: 6,
  },
});
