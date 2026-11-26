/**
 * src/screens/NovaMetaScreen.js
 * ---------------------------------------------------------------------------
 * Criação e edição de metas (o mesmo componente, como na transação).
 *
 * Validações:
 *   - nome: obrigatório, mínimo 2 caracteres;
 *   - valor desejado: número maior que zero;
 *   - valor atual: número maior ou igual a zero (pode ser 0 no início).
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Cabecalho from "../components/Cabecalho";
import Campo from "../components/Campo";
import Botao from "../components/Botao";
import BarraProgresso from "../components/BarraProgresso";
import ModalConfirmacao from "../components/ModalConfirmacao";
import EstadoVazio from "../components/EstadoVazio";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";
import { formatarMoeda, parseMoeda } from "../services/formatos";

const NovaMetaScreen = ({ route, navigation }) => {
  const idEdicao = route?.params?.id ?? null;
  const { metas, salvarMeta, excluirMeta } = useFinanceiro();
  const { mostrar } = useAviso();

  const original = idEdicao ? metas.find((m) => m.id === idEdicao) : null;

  const [nome, setNome] = useState(original?.nome ?? "");
  const [valorDesejado, setValorDesejado] = useState(
    original ? String(original.valorDesejado).replace(".", ",") : ""
  );
  const [valorAtual, setValorAtual] = useState(
    original ? String(original.valorAtual).replace(".", ",") : "0"
  );
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  // Prévia ao vivo da barra enquanto o usuário digita.
  const previaAtual = parseMoeda(valorAtual);
  const previaDesejado = parseMoeda(valorDesejado);
  const previaPercentual =
    !Number.isNaN(previaAtual) && !Number.isNaN(previaDesejado) && previaDesejado > 0
      ? Math.min(100, (Math.max(0, previaAtual) / previaDesejado) * 100)
      : 0;

  const validar = () => {
    const novos = {};

    if (nome.trim().length < 2) {
      novos.nome = "Informe o nome da meta (mínimo 2 caracteres).";
    }

    const desejado = parseMoeda(valorDesejado);
    if (!valorDesejado.trim()) {
      novos.valorDesejado = "Informe o valor que você deseja alcançar.";
    } else if (Number.isNaN(desejado)) {
      novos.valorDesejado = "Valor inválido. Use algo como 5000,00.";
    } else if (desejado <= 0) {
      novos.valorDesejado = "O valor desejado precisa ser maior que zero.";
    }

    const atual = parseMoeda(valorAtual);
    if (!valorAtual.trim()) {
      novos.valorAtual = "Informe o valor atual (use 0 se ainda não guardou).";
    } else if (Number.isNaN(atual)) {
      novos.valorAtual = "Valor inválido. Use algo como 1200,00.";
    } else if (atual < 0) {
      novos.valorAtual = "O valor atual não pode ser negativo.";
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  };

  const salvar = () => {
    if (!validar()) return;

    setSalvando(true);
    try {
      salvarMeta({
        ...(original ?? {}),
        id: original?.id,
        nome: nome.trim(),
        valorDesejado: parseMoeda(valorDesejado),
        valorAtual: parseMoeda(valorAtual),
      });

      mostrar(original ? "Meta atualizada!" : "Meta criada com sucesso!", "sucesso");
      navigation.goBack();
    } finally {
      setSalvando(false);
    }
  };

  const excluir = () => {
    setExcluindo(true);
    try {
      excluirMeta(original.id);
      setConfirmandoExclusao(false);
      mostrar("Meta excluída.", "aviso");
      navigation.goBack();
    } finally {
      setExcluindo(false);
    }
  };

  if (!original && idEdicao) {
    return (
      <View style={estilos.tela}>
        <Cabecalho titulo="Meta" aoVoltar={() => navigation.goBack()} />
        <EstadoVazio
          icone="🎯"
          titulo="Meta não encontrada"
          mensagem="Esta meta não existe mais."
          acaoTitulo="Voltar"
          aoPressionarAcao={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo={original ? "Editar meta" : "Nova meta"}
        subtitulo={
          original ? "Ajuste o objetivo e o progresso" : "Defina um objetivo financeiro"
        }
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
          {/* Prévia do progresso */}
          <View style={estilos.previa}>
            <View style={estilos.previaTopo}>
              <Text style={estilos.previaRotulo}>Prévia do progresso</Text>
              <Text style={estilos.previaPercentual}>
                {Math.round(previaPercentual)}%
              </Text>
            </View>
            <BarraProgresso percentual={previaPercentual} />
            <Text style={estilos.previaValores}>
              {formatarMoeda(Number.isNaN(previaAtual) ? 0 : previaAtual)} de{" "}
              {formatarMoeda(Number.isNaN(previaDesejado) ? 0 : previaDesejado)}
            </Text>
          </View>

          <Campo
            rotulo="Nome da meta"
            valor={nome}
            aoMudar={(t) => {
              setNome(t);
              if (erros.nome) setErros((e) => ({ ...e, nome: undefined }));
            }}
            erro={erros.nome}
            placeholder="Ex.: Fundo de emergência"
            maxLength={40}
          />

          <Campo
            rotulo="Valor desejado (R$)"
            valor={valorDesejado}
            aoMudar={(t) => {
              setValorDesejado(t);
              if (erros.valorDesejado)
                setErros((e) => ({ ...e, valorDesejado: undefined }));
            }}
            erro={erros.valorDesejado}
            placeholder="5000,00"
            teclado="decimal-pad"
            maxLength={14}
            dica="Quanto você pretende juntar?"
          />

          <Campo
            rotulo="Valor atual (R$)"
            valor={valorAtual}
            aoMudar={(t) => {
              setValorAtual(t);
              if (erros.valorAtual) setErros((e) => ({ ...e, valorAtual: undefined }));
            }}
            erro={erros.valorAtual}
            placeholder="0,00"
            teclado="decimal-pad"
            maxLength={14}
            dica="Quanto você já tem guardado para esta meta?"
          />

          <Botao
            titulo={original ? "Salvar alterações" : "Salvar meta"}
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

          {original && (
            <Botao
              titulo="Excluir meta"
              variante="fantasma"
              aoPressionar={() => setConfirmandoExclusao(true)}
              desabilitado={salvando}
              estilo={estilos.excluir}
              textoEstilo={{ color: CORES.vermelho }}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <ModalConfirmacao
        visivel={confirmandoExclusao}
        titulo="Excluir esta meta?"
        mensagem={`"${original?.nome}" será removida da sua lista. Essa ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        aoConfirmar={excluir}
        aoCancelar={() => setConfirmandoExclusao(false)}
        carregando={excluindo}
      />
    </View>
  );
};

export default NovaMetaScreen;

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

  previa: {
    backgroundColor: CORES.verdeClaro,
    borderRadius: RAIO.md,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
    padding: ESPACO.md,
    marginBottom: ESPACO.lg,
  },
  previaTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  previaRotulo: {
    fontSize: 14,
    fontWeight: "700",
    color: CORES.verdeEscuro,
  },
  previaPercentual: {
    fontSize: 16,
    fontWeight: "bold",
    color: CORES.verde,
  },
  previaValores: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginTop: 8,
  },

  salvar: {
    marginTop: ESPACO.sm,
    borderRadius: RAIO.md,
  },
  cancelar: {
    marginTop: 12,
    borderRadius: RAIO.md,
  },
  excluir: {
    marginTop: 6,
  },
});
