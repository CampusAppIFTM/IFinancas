/**
 * src/components/CartaoTransacao.js
 * ---------------------------------------------------------------------------
 * Item de lançamento usado na Home, na lista de Transações e nos detalhes.
 *
 * Um MESMO componente em todas as listas garante que:
 *   - receita sempre aparece com "+" e verde;
 *   - despesa sempre aparece com "-" e vermelho;
 *   - a data e a hora sigam o mesmo formato.
 * ---------------------------------------------------------------------------
 */
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CORES, ESPACO, RAIO, SOMBRA } from "../tema";
import { formatarData, formatarMoeda } from "../services/formatos";
import { obterCategoria } from "../services/categorias";

const CartaoTransacao = ({ transacao, aoPressionar = null }) => {
  const categoria = obterCategoria(transacao.categoria, transacao.tipo);
  const receita = transacao.tipo === "receita";
  const sinal = receita ? "+" : "-";

  const conteudo = (
    <>
      <View style={[estilos.icone, { backgroundColor: `${categoria.cor}22` }]}>
        <Text style={estilos.iconeTexto}>{categoria.icone}</Text>
      </View>

      <View style={estilos.info}>
        <Text style={estilos.nome} numberOfLines={1}>
          {categoria.nome}
        </Text>
        <Text style={estilos.descricao} numberOfLines={1}>
          {transacao.descricao}
        </Text>
        <Text style={estilos.data}>
          {formatarData(transacao.data)}
          {!!transacao.hora && `  •  ${transacao.hora}`}
        </Text>
      </View>

      <Text
        style={[
          estilos.valor,
          { color: receita ? CORES.verde : CORES.vermelho },
        ]}
      >
        {sinal} {formatarMoeda(transacao.valor)}
      </Text>
    </>
  );

  if (aoPressionar) {
    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={aoPressionar}
        style={estilos.cartao}
      >
        {conteudo}
      </TouchableOpacity>
    );
  }

  return <View style={estilos.cartao}>{conteudo}</View>;
};

export default CartaoTransacao;

const estilos = StyleSheet.create({
  cartao: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.cinzaClaro,
    borderRadius: RAIO.lg,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
    ...SOMBRA,
    shadowOpacity: 0.05,
  },
  icone: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
  },
  iconeTexto: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  nome: {
    fontSize: 15.5,
    fontWeight: "bold",
    color: CORES.verde,
  },
  descricao: {
    fontSize: 13.5,
    color: CORES.texto,
    marginTop: 1,
  },
  data: {
    fontSize: 12.5,
    color: CORES.textoSuave,
    marginTop: 2,
  },
  valor: {
    fontSize: 15.5,
    fontWeight: "bold",
    letterSpacing: -0.3,
    maxWidth: 130,
    textAlign: "right",
  },
});
