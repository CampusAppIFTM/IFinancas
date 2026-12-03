/**
 * src/components/Chip.js
 * ---------------------------------------------------------------------------
 * "Pílula" usada nos filtros (Todas / Receitas / Despesas / Este mês) e na
 * seleção de categoria.
 *
 * O estado ativo usa verde sólido; o inativo usa cinza claro -- contraste
 * suficiente para o usuário perceber o filtro aplicado sem precisar ler.
 * ---------------------------------------------------------------------------
 */
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { CORES, RAIO, SOMBRA } from "../tema";

const Chip = ({ rotulo, ativo = false, aoPressionar, icone = null }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={aoPressionar}
    style={[estilos.chip, ativo && estilos.chipAtivo]}
  >
    {!!icone && (
      <Text style={[estilos.icone, ativo && estilos.textoAtivo]}>{icone}</Text>
    )}
    <Text style={[estilos.texto, ativo && estilos.textoAtivo]}>{rotulo}</Text>
  </TouchableOpacity>
);

export default Chip;

const estilos = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.cinzaClaro,
    borderRadius: RAIO.sm,
    paddingVertical: 11,
    paddingHorizontal: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
  },
  chipAtivo: {
    backgroundColor: CORES.verde,
    borderColor: CORES.verde,
    ...SOMBRA,
  },
  icone: {
    fontSize: 14,
    marginRight: 6,
    color: CORES.textoSuave,
  },
  texto: {
    fontSize: 14.5,
    fontWeight: "700",
    color: CORES.textoSuave,
  },
  textoAtivo: {
    color: CORES.branco,
  },
});
