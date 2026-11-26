/**
 * src/navigation/NavVisitante.js
 * ---------------------------------------------------------------------------
 * Navegação da área NÃO autenticada: Login <-> Cadastro.
 *
 * O Login continua sendo a porta de entrada (mantido da versão original,
 * com login Google); o Cadastro cria uma conta local e devolve o usuário
 * para o Login, pronto para entrar.
 * ---------------------------------------------------------------------------
 */
import { createStackNavigator } from "@react-navigation/stack";

import LoginScreen from "../screens/LoginScreen";
import CadastroScreen from "../screens/CadastroScreen";
import { CORES } from "../tema";

const Stack = createStackNavigator();

const NavVisitante = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: CORES.fundo },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Cadastro" component={CadastroScreen} />
  </Stack.Navigator>
);

export default NavVisitante;
