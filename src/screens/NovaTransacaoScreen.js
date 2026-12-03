/**
 * src/screens/NovaTransacaoScreen.js
 * ---------------------------------------------------------------------------
 * Formulário de criação E edição de lançamento (o mesmo componente serve
 * para os dois: ao receber `route.params.id`, ele carrega o lançamento e
 * passa a salvar alterações em vez de criar um novo).
 *
 * Validações:
 *   - tipo obrigatório (já vem com "despesa" selecionado);
 *   - descrição: mínima de 2 caracteres;
 *   - valor: precisa ser um número maior que zero;
 *   - categoria: obrigatória e compatível com o tipo;
 *   - data: formato dd/mm/aaaa e data de verdade (recusa 31/02).
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Cabecalho from "../components/Cabecalho";
import Campo from "../components/Campo";
import Chip from "../components/Chip";
import Botao from "../components/Botao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";
import { categoriasDoTipo } from "../services/categorias";
import {
  agoraHora,
  brParaISO,
  formatarMoeda,
  hojeISO,
  isoParaBR,
  parseMoeda,
} from "../services/formatos";

const NovaTransacaoScreen = ({ route, navigation }) => {
  const idEdicao = route?.params?.id ?? null;
  const { transacoes, salvarTransacao } = useFinanceiro();
  const { mostrar } = useAviso();

  const original = idEdicao
    ? transacoes.find((t) => t.id === idEdicao)
    : null;

  const [tipo, setTipo] = useState(original?.tipo ?? "despesa");
  const [descricao, setDescricao] = useState(original?.descricao ?? "");
  const [valor, setValor] = useState(
    original ? String(original.valor).replace(".", ",") : ""
  );
  const [categoria, setCategoria] = useState(original?.categoria ?? "");
  const [data, setData] = useState(
    original ? isoParaBR(original.data) : isoParaBR(hojeISO())
  );
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  const categorias = categoriasDoTipo(tipo);

  /**
   * Trocar o tipo SEMPRE troca a lista de categorias. Por isso limpamos a
   * escolha anterior: manter "Salário" como categoria de despesa faria o
   * relatório contar o valor no lugar errado.
   */
  const trocarTipo = (novoTipo) => {
    if (novoTipo === tipo) return;
    setTipo(novoTipo);
    setCategoria("");
    setErros((e) => ({ ...e, categoria: undefined }));
  };

  const validar = () => {
    const novos = {};

    if (descricao.trim().length < 2) {
      novos.descricao = "Informe uma descrição (mínimo 2 caracteres).";
    }

    const valorNumerico = parseMoeda(valor);
    if (!valor.trim()) {
      novos.valor = "Informe o valor.";
    } else if (Number.isNaN(valorNumerico)) {
      novos.valor = "Valor inválido. Use algo como 1250,00.";
    } else if (valorNumerico <= 0) {
      novos.valor = "O valor precisa ser maior que zero.";
    }

    if (!categoria) {
      novos.categoria = "Escolha uma categoria.";
    }

    if (!data.trim()) {
      novos.data = "Informe a data.";
    } else if (!brParaISO(data)) {
      novos.data = "Data inválida. Use o formato dd/mm/aaaa.";
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  };

  const salvar = async () => {
    if (!validar()) return;

    setSalvando(true);
    try {
      const iso = brParaISO(data);

      salvarTransacao({
        ...(original ?? {}),
        id: original?.id,
        tipo,
        descricao: descricao.trim(),
        valor: parseMoeda(valor),
        categoria,
        data: iso,
        hora: original?.hora ?? agoraHora(),
      });

      mostrar(
        original ? "Transação atualizada com sucesso!" : "Transação salva com sucesso!",
        "sucesso"
      );
      navigation.goBack();
    } catch (erro) {
      console.log("Falha ao salvar transação:", erro);
      mostrar("Não foi possível salvar a transação.", "erro");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo={original ? "Editar transação" : "Nova transação"}
        subtitulo="Registre uma movimentação financeira"
        aoVoltar={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={estilos.areaTeclado}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ---------- Tipo ---------- */}
          <Text style={estilos.rotuloGrupo}>Tipo</Text>
          <View style={estilos.tipos}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => trocarTipo("receita")}
              style={[
                estilos.tipo,
                tipo === "receita" && estilos.tipoReceitaAtivo,
              ]}
            >
              <Text
                style={[
                  estilos.tipoTexto,
                  tipo === "receita" && estilos.tipoTextoAtivo,
                ]}
              >
                ↑ Receitas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => trocarTipo("despesa")}
              style={[
                estilos.tipo,
                tipo === "despesa" && estilos.tipoDespesaAtivo,
              ]}
            >
              <Text
                style={[
                  estilos.tipoTexto,
                  tipo === "despesa" && estilos.tipoTextoAtivo,
                ]}
              >
                ↓ Despesas
              </Text>
            </TouchableOpacity>
          </View>

          {/* ---------- Descrição ---------- */}
          <Campo
            rotulo="Descrição"
            valor={descricao}
            aoMudar={(t) => {
              setDescricao(t);
              if (erros.descricao) setErros((e) => ({ ...e, descricao: undefined }));
            }}
            erro={erros.descricao}
            placeholder={
              tipo === "receita" ? "Ex.: Bolsa de estudos" : "Ex.: Almoço na cantina"
            }
            maxLength={60}
          />

          {/* ---------- Valor ---------- */}
          <Campo
            rotulo="Valor (R$)"
            valor={valor}
            aoMudar={(t) => {
              setValor(t);
              if (erros.valor) setErros((e) => ({ ...e, valor: undefined }));
            }}
            erro={erros.valor}
            dica={
              valor.trim() && !erros.valor
                ? `Equivalente a ${formatarMoeda(parseMoeda(valor) || 0)}`
                : "Ex.: 1250,00"
            }
            placeholder="0,00"
            teclado="decimal-pad"
            maxLength={14}
          />

          {/* ---------- Categoria ---------- */}
          <Text style={estilos.rotuloGrupo}>Categoria</Text>
          <View style={estilos.categorias}>
            {categorias.map((c) => {
              const ativa = categoria === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    setCategoria(c.id);
                    if (erros.categoria)
                      setErros((e) => ({ ...e, categoria: undefined }));
                  }}
                  style={[
                    estilos.categoria,
                    ativa && estilos.categoriaAtiva,
                    ativa && { backgroundColor: `${c.cor}22`, borderColor: c.cor },
                  ]}
                >
                  <Text style={estilos.categoriaIcone}>{c.icone}</Text>
                  <Text
                    style={[
                      estilos.categoriaTexto,
                      ativa && { color: c.cor, fontWeight: "bold" },
                    ]}
                  >
                    {c.nome}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {!!erros.categoria && (
            <Text style={estilos.erroGrupo}>{erros.categoria}</Text>
          )}

          {/* ---------- Data ---------- */}
          <View style={estilos.linhaData}>
            <View style={estilos.campoData}>
              <Campo
                rotulo="Data"
                valor={data}
                aoMudar={(t) => {
                  setData(t);
                  if (erros.data) setErros((e) => ({ ...e, data: undefined }));
                }}
                erro={erros.data}
                placeholder="dd/mm/aaaa"
                teclado="numbers-pad"
                maxLength={10}
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setData(isoParaBR(hojeISO()));
                if (erros.data) setErros((e) => ({ ...e, data: undefined }));
              }}
              style={estilos.botaoHoje}
            >
              <Text style={estilos.botaoHojeTexto}>Hoje</Text>
            </TouchableOpacity>
          </View>

          {/* ---------- Ações ---------- */}
          <Botao
            titulo={original ? "Salvar alterações" : "Salvar"}
            aoPressionar={salvar}
            carregando={salvando}
            desabilitado={salvando}
            estilo={estilos.salvar}
          />

          <Botao
            titulo="Cancelar"
            variante="perigoContorno"
            aoPressionar={() => navigation.goBack()}
            desabilitado={salvando}
            estilo={estilos.cancelar}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default NovaTransacaoScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  areaTeclado: {
    flex: 1,
  },
  conteudo: {
    padding: ESPACO.lg,
    paddingBottom: ESPACO.xl * 2,
  },

  rotuloGrupo: {
    fontSize: 15,
    fontWeight: "700",
    color: CORES.verdeEscuro,
    marginBottom: 10,
  },

  tipos: {
    flexDirection: "row",
    gap: 12,
    marginBottom: ESPACO.md,
  },
  tipo: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: RAIO.md,
    alignItems: "center",
    backgroundColor: CORES.cinzaClaro,
    borderWidth: 1.5,
    borderColor: CORES.cinzaBorda,
  },
  tipoReceitaAtivo: {
    backgroundColor: CORES.verdeClaro,
    borderColor: CORES.verde,
  },
  tipoDespesaAtivo: {
    backgroundColor: CORES.vermelhoClaro,
    borderColor: CORES.vermelho,
  },
  tipoTexto: {
    fontSize: 16,
    fontWeight: "700",
    color: CORES.textoSuave,
  },
  tipoTextoAtivo: {
    color: CORES.texto,
  },

  categorias: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoria: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: RAIO.pill,
    backgroundColor: CORES.cinzaClaro,
    borderWidth: 1.5,
    borderColor: CORES.cinzaBorda,
  },
  categoriaAtiva: {
    backgroundColor: CORES.verdeClaro,
  },
  categoriaIcone: {
    fontSize: 15,
    marginRight: 6,
  },
  categoriaTexto: {
    fontSize: 14,
    color: CORES.textoSuave,
    fontWeight: "600",
  },
  erroGrupo: {
    color: CORES.vermelho,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 8,
  },

  linhaData: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  campoData: {
    flex: 1,
  },
  botaoHoje: {
    height: 56,
    paddingHorizontal: 20,
    borderRadius: RAIO.md,
    backgroundColor: CORES.verdeClaro,
    borderWidth: 1.5,
    borderColor: CORES.verde,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 0,
  },
  botaoHojeTexto: {
    color: CORES.verdeEscuro,
    fontWeight: "bold",
    fontSize: 15,
  },

  salvar: {
    marginTop: ESPACO.md,
    borderRadius: RAIO.md,
  },
  cancelar: {
    marginTop: 12,
    borderRadius: RAIO.md,
  },
});
