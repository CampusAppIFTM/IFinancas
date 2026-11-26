/**
 * src/navigation/NavLogado.js
 * ---------------------------------------------------------------------------
 * Navegação da área logada.
 *
 * Estrutura:
 *   Stack
 *    ├── Principal  -> MainTabs (Início | Transações | Metas | Relatório | Perfil)
 *    ├── NovaTransacao      (criar/editar)
 *    ├── DetalhesTransacao
 *    ├── NovaMeta           (criar/editar)
 *    ├── EditarPerfil
 *    ├── Notificacoes
 *    └── Seguranca
 *
 * As abas ficam em um único componente com estado próprio (em vez de um
 * navegador de abas nativo) porque o projeto não possui a dependência
 * de abas instalada -- e montar as cinco telas de forma condicional
 * mantém o código simples e a troca de abas instantânea.
 * ---------------------------------------------------------------------------
 */
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { createStackNavigator } from "@react-navigation/stack";

import BarraAbas from "../components/BarraAbas";
import CarregandoScreen from "../screens/CarregandoScreen";
import HomeScreen from "../screens/HomeScreen";
import TransacoesScreen from "../screens/TransacoesScreen";
import MetasScreen from "../screens/MetasScreen";
import RelatorioScreen from "../screens/RelatorioScreen";
import PerfilScreen from "../screens/PerfilScreen";
import NovaTransacaoScreen from "../screens/NovaTransacaoScreen";
import DetalhesTransacaoScreen from "../screens/DetalhesTransacaoScreen";
import NovaMetaScreen from "../screens/NovaMetaScreen";
import EditarPerfilScreen from "../screens/EditarPerfilScreen";
import NotificacoesScreen from "../screens/NotificacoesScreen";
import SegurancaScreen from "../screens/SegurancaScreen";

import { AbasContext } from "./AbasContext";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { CORES } from "../tema";

const Stack = createStackNavigator();

/**
 * Painel de abas.
 *
 * As telas permanecem MONTADAS (alternando `display`) para não perder o
 * estado ao trocar de aba -- sem isso, quem filtrasse "Despesas" voltaria
 * para "Todas" toda vez que fosse e voltasse para a Home.
 */
const MainTabs = ({ usuario, navigation }) => {
  const [aba, setAba] = useState("inicio");

  const valorAbas = useMemo(() => ({ aba, irPara: setAba }), [aba]);

  const painel = (id, conteudo) => (
    <View
      style={[estilos.painel, { display: aba === id ? "flex" : "none" }]}
      pointerEvents={aba === id ? "auto" : "none"}
      importantForAccessibility={aba === id ? "auto" : "no-hide-descendants"}
    >
      {conteudo}
    </View>
  );

  return (
    <AbasContext.Provider value={valorAbas}>
      <View style={estilos.tela}>
        <View style={estilos.area}>
          {painel(
            "inicio",
            <HomeScreen usuario={usuario} navigation={navigation} />
          )}
          {painel(
            "transacoes",
            <TransacoesScreen navigation={navigation} />
          )}
          {painel("metas", <MetasScreen navigation={navigation} />)}
          {painel("relatorio", <RelatorioScreen navigation={navigation} />)}
          {painel(
            "perfil",
            <PerfilScreen usuario={usuario} navigation={navigation} />
          )}
        </View>

        <BarraAbas aba={aba} aoTrocar={setAba} />
      </View>
    </AbasContext.Provider>
  );
};

const NavLogado = ({ usuario }) => {
  const { pronto } = useFinanceiro();

  // Os dados locais ainda não foram lidos do disco: sem esta guarda, a Home
  // renderizaria "R$ 0,00" por um instante e depois pularia para o valor
  // real (o clássico "piscar").
  if (!pronto) return <CarregandoScreen />;

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: CORES.fundo },
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="Principal">
        {(props) => <MainTabs {...props} usuario={usuario} />}
      </Stack.Screen>

      <Stack.Screen name="NovaTransacao" component={NovaTransacaoScreen} />
      <Stack.Screen
        name="DetalhesTransacao"
        component={DetalhesTransacaoScreen}
      />
      <Stack.Screen name="NovaMeta" component={NovaMetaScreen} />
      <Stack.Screen name="EditarPerfil" component={EditarPerfilScreen} />
      <Stack.Screen name="Notificacoes" component={NotificacoesScreen} />
      <Stack.Screen name="Seguranca" component={SegurancaScreen} />
    </Stack.Navigator>
  );
};

export default NavLogado;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  area: {
    flex: 1,
  },
  painel: {
    ...StyleSheet.absoluteFillObject,
  },
});
