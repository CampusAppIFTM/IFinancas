/**
 * src/components/BarraAbas.js
 * ---------------------------------------------------------------------------
 * Barra de navegação inferior: Início, Transações, Metas, Relatório, Perfil.
 *
 * A barra é própria (e não @react-navigation/bottom-tabs) porque o projeto
 * não possui essa dependência instalada -- instalar uma biblioteca nova por
 * causa de 5 botões não compensa, e a versão manual mantém o visual idêntico
 * ao layout de referência.
 *
 * A aba ativa ganha fundo verde-claro e texto verde-escuro: contraste claro
 * sem depender só de cor (acessibilidade).
 * ---------------------------------------------------------------------------
 */
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CORES, RAIO } from "../tema";

export const ABAS = [
  { id: "inicio", nome: "Início", icone: "🏠" },
  { id: "transacoes", nome: "Transações", icone: "🔁" },
  { id: "metas", nome: "Metas", icone: "🎯" },
  { id: "relatorio", nome: "Relatório", icone: "📊" },
  { id: "perfil", nome: "Perfil", icone: "👤" },
];

const BarraAbas = ({ aba, aoTrocar }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[estilos.barra, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {ABAS.map((item) => {
        const ativa = item.id === aba;

        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.75}
            onPress={() => aoTrocar(item.id)}
            style={[estilos.item, ativa && estilos.itemAtivo]}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={item.nome}
          >
            <Text style={[estilos.icone, !ativa && estilos.iconeInativo]}>
              {item.icone}
            </Text>
            <Text
              style={[estilos.nome, ativa && estilos.nomeAtivo]}
              numberOfLines={1}
            >
              {item.nome}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default BarraAbas;

const estilos = StyleSheet.create({
  barra: {
    flexDirection: "row",
    backgroundColor: CORES.branco,
    borderTopWidth: 1,
    borderTopColor: CORES.cinzaBorda,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    borderRadius: RAIO.sm,
    marginHorizontal: 2,
  },
  itemAtivo: {
    backgroundColor: CORES.verdeClaro,
  },
  icone: {
    fontSize: 17,
    marginBottom: 2,
  },
  iconeInativo: {
    opacity: 0.55,
  },
  nome: {
    fontSize: 11.5,
    color: CORES.textoSuave,
    fontWeight: "600",
  },
  nomeAtivo: {
    color: CORES.verdeEscuro,
    fontWeight: "bold",
  },
});
