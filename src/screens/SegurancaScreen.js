/**
 * src/screens/SegurancaScreen.js
 * ---------------------------------------------------------------------------
 * Configurações de segurança e de dados locais.
 *
 * As opções são REAIS e afetam o comportamento do app:
 *   - ocultar saldo      -> a Home já nasce com o valor escondido;
 *   - confirmar exclusão -> mostra (ou não) o diálogo antes de apagar;
 *   - apagar dados       -> volta o app para a semente de demonstração.
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Botao from "../components/Botao";
import ModalConfirmacao from "../components/ModalConfirmacao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";

const SegurancaScreen = ({ navigation }) => {
  const { config, definirConfig, apagarDados } = useFinanceiro();
  const { mostrar } = useAviso();
  const [confirmandoLimpeza, setConfirmandoLimpeza] = useState(false);
  const [apagando, setApagando] = useState(false);

  const alternar = (campo, valor) => {
    definirConfig({ [campo]: valor });
    mostrar("Preferência salva.", "sucesso");
  };

  const apagar = () => {
    setApagando(true);
    try {
      apagarDados();
      setConfirmandoLimpeza(false);
      mostrar("Dados locais restaurados.", "aviso");
      navigation.goBack();
    } finally {
      setApagando(false);
    }
  };

  const opcoes = [
    {
      campo: "ocultarSaldo",
      icone: "🙈",
      titulo: "Ocultar saldo ao abrir",
      descricao: "A tela inicial começa com o valor escondido.",
    },
    {
      campo: "confirmarExclusao",
      icone: "🗑️",
      titulo: "Confirmar antes de excluir",
      descricao: "Pede confirmação ao apagar transações e metas.",
    },
  ];

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo="Segurança"
        subtitulo="Proteção e dados do aplicativo"
        aoVoltar={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {opcoes.map((opcao) => (
          <Cartao
            key={opcao.campo}
            variante="branco"
            estilo={estilos.cartao}
            conteudoEstilo={estilos.cartaoConteudo}
          >
            <View style={estilos.selo}>
              <Text style={estilos.icone}>{opcao.icone}</Text>
            </View>

            <View style={estilos.textos}>
              <Text style={estilos.titulo}>{opcao.titulo}</Text>
              <Text style={estilos.descricao}>{opcao.descricao}</Text>
            </View>

            <Switch
              value={Boolean(config[opcao.campo])}
              onValueChange={(valor) => alternar(opcao.campo, valor)}
              trackColor={{ false: CORES.cinza, true: CORES.verde }}
              thumbColor={CORES.branco}
            />
          </Cartao>
        ))}

        {/* ---------- Zona de risco ---------- */}
        <Text style={estilos.secao}>Dados</Text>

        <Cartao variante="rosa" estilo={estilos.cartao}>
          <Text style={estilos.titulo}>Apagar todos os dados</Text>
          <Text style={estilos.descricao}>
            Remove transações, metas e preferências deste aparelho e restaura
            os dados de demonstração. Não há como desfazer.
          </Text>

          <Botao
            titulo="Apagar dados locais"
            variante="perigo"
            aoPressionar={() => setConfirmandoLimpeza(true)}
            estilo={estilos.botaoApagar}
          />
        </Cartao>

        <Text style={estilos.rodape}>
          Seus dados permanecem apenas neste dispositivo.
        </Text>
      </ScrollView>

      <ModalConfirmacao
        visivel={confirmandoLimpeza}
        titulo="Apagar todos os dados?"
        mensagem="Transações, metas e preferências serão substituídos pelos dados de demonstração. Essa ação não pode ser desfeita."
        textoConfirmar="Apagar"
        aoConfirmar={apagar}
        aoCancelar={() => setConfirmandoLimpeza(false)}
        carregando={apagando}
      />
    </View>
  );
};

export default SegurancaScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: ESPACO.lg,
    paddingBottom: ESPACO.xl * 2,
  },

  cartao: {
    marginBottom: 14,
  },
  cartaoConteudo: {
    alignItems: "center",
    padding: 16,
  },
  selo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CORES.verdeClaro,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
  },
  icone: {
    fontSize: 20,
  },
  textos: {
    flex: 1,
    marginRight: 10,
  },
  titulo: {
    fontSize: 15.5,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    marginBottom: 3,
  },
  descricao: {
    fontSize: 13,
    color: CORES.textoSuave,
    lineHeight: 18,
  },

  secao: {
    fontSize: 14,
    fontWeight: "bold",
    color: CORES.textoSuave,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginTop: 12,
    marginBottom: 12,
    marginLeft: 4,
  },
  botaoApagar: {
    marginTop: 14,
    borderRadius: RAIO.md,
  },
  rodape: {
    fontSize: 12.5,
    color: CORES.textoFraco,
    textAlign: "center",
    marginTop: 10,
  },
});
