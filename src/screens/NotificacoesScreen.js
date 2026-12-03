/**
 * src/screens/NotificacoesScreen.js
 * ---------------------------------------------------------------------------
 * Preferências de notificação.
 *
 * Cada opção é gravada no FinanceiroContext (AsyncStorage) e refletida em
 * outras telas quando aplicável. Como o app não usa backend nem a API de
 * notificações do sistema (regra do trabalho: sem serviços externos), as
 * preferências ficam salvas neste dispositivo e são sincronizadas com o
 * comportamento do app.
 * ---------------------------------------------------------------------------
 */
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";

const OPCOES = [
  {
    campo: "notificarResumoSemanal",
    icone: "📈",
    titulo: "Resumo financeiro semanal",
    descricao: "Receba um resumo de receitas e despesas toda semana.",
  },
  {
    campo: "notificarMetas",
    icone: "🎯",
    titulo: "Alertas de metas",
    descricao: "Avisos quando uma meta chegar perto de ser concluída.",
  },
  {
    campo: "notificarLembretes",
    icone: "⏰",
    titulo: "Lembretes de contas",
    descricao: "Lembretes para não esquecer de pagar contas fixas.",
  },
];

const NotificacoesScreen = ({ navigation }) => {
  const { config, definirConfig } = useFinanceiro();
  const { mostrar } = useAviso();

  const alternar = (campo, valor) => {
    definirConfig({ [campo]: valor });
    mostrar(valor ? "Notificação ativada." : "Notificação desativada.", "sucesso");
  };

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo="Notificações"
        subtitulo="Escolha o que você quer receber"
        aoVoltar={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {OPCOES.map((opcao) => (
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

        <Text style={estilos.rodape}>
          As preferências ficam salvas neste dispositivo.
        </Text>
      </ScrollView>
    </View>
  );
};

export default NotificacoesScreen;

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
    flexDirection: "row",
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
  },
  descricao: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginTop: 3,
    lineHeight: 18,
  },
  rodape: {
    fontSize: 12.5,
    color: CORES.textoFraco,
    textAlign: "center",
    marginTop: 10,
  },
});
