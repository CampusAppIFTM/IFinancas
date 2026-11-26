/**
 * src/components/Cartao.js
 * ---------------------------------------------------------------------------
 * Superfície padrão do app: cantos arredondados, sombra discreta e fundo
 * configurável. Evita repetir a mesma "caixa" em 15 lugares.
 *
 * variantes de fundo:
 *   branco    (padrão, com sombra)
 *   cinza     (cartões de transação/metas, como no layout de referência)
 *   verde     (fundo verde-claro com borda verde -- identificação/Perfil)
 *   rosa      (fundo rosa com borda vermelha -- avisos destrutivos)
 * ---------------------------------------------------------------------------
 */
import { StyleSheet, TouchableOpacity, View } from "react-native";

import { CORES, ESPACO, RAIO, SOMBRA } from "../tema";

const Cartao = ({
  children,
  variante = "branco",
  aoPressionar = null,
  estilo = {},
  conteudoEstilo = {},
}) => {
  // Regra do componente:
  //   - `estilo`        -> margens, bordas e cor da superfície (SEM padding);
  //   - `conteudoEstilo`-> layout e padding de dentro.
  // Assim o mesmo componente serve para um card clicável e um estático,
  // sem a tela precisar duplicar o padding nos dois caminhos.
  const base = [estilos.base, estilos[variante], estilo];
  const conteudo = (
    <View style={[estilos.conteudo, conteudoEstilo]}>{children}</View>
  );

  if (aoPressionar) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={aoPressionar}
        style={base}
      >
        {conteudo}
      </TouchableOpacity>
    );
  }

  return <View style={base}>{conteudo}</View>;
};

export default Cartao;

const estilos = StyleSheet.create({
  base: {
    borderRadius: RAIO.lg,
    borderWidth: 1,
    borderColor: "transparent",
    ...SOMBRA,
  },
  conteudo: {
    padding: ESPACO.md,
  },
  branco: {
    backgroundColor: CORES.branco,
    borderColor: CORES.cinzaBorda,
  },
  cinza: {
    backgroundColor: CORES.cinzaClaro,
    borderColor: CORES.cinzaBorda,
    shadowOpacity: 0.05,
  },
  verde: {
    backgroundColor: CORES.verdeClaro,
    borderColor: CORES.verdeEscuro,
    shadowOpacity: 0.04,
  },
  rosa: {
    backgroundColor: CORES.vermelhoClaro,
    borderColor: CORES.vermelho,
    shadowOpacity: 0.04,
  },
});
