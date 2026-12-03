/**
 * App.js
 * ---------------------------------------------------------------------------
 * Componente raiz. Responsabilidade única: decidir QUAL tela mostrar.
 *
 * São três estados possíveis, e não dois:
 *   verificando === true   -> ainda não sabemos se há sessão  -> CarregandoScreen
 *   usuario !== null       -> há usuário autenticado          -> área logada
 *   usuario === null       -> não há usuário                  -> Login/Cadastro
 *
 * Confundir "ainda não sei" com "não há usuário" é o erro que faz o app
 * piscar a tela de login a cada abertura.
 *
 * O usuário pode vir de DUAS fontes:
 *   1. Google/Firebase (src/services/autenticacao.js -- original);
 *   2. conta local criada na tela Cadastro (src/services/contas.js).
 * Ambas são observadas em paralelo; a sessão local só assume quando não há
 * sessão do Google ativa.
 *
 * Os providers (finanças, avisos, safe area, gesture handler) envolvem a
 * navegação para que qualquer tela possa usar os hooks.
 * ---------------------------------------------------------------------------
 */
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";

import { configurarGoogleSignin, observarUsuario } from "./src/services/autenticacao";
import { observarSessaoLocal } from "./src/services/contas";
import { FinanceiroProvider } from "./src/contexto/FinanceiroContext";
import { AvisoProvider } from "./src/contexto/AvisoContext";

import CarregandoScreen from "./src/screens/CarregandoScreen";
import NavVisitante from "./src/navigation/NavVisitante";
import NavLogado from "./src/navigation/NavLogado";

const App = () => {
  const [usuario, setUsuario] = useState(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    configurarGoogleSignin();

    // As duas fontes precisam responder antes de decidir: se emitirmos só
    // com a resposta do Firebase, o usuário local veria a tela de login
    // piscar antes da sessão local chegar.
    let usuarioFirebase = undefined; // undefined = "ainda não sei"
    let sessaoLocal = undefined;

    const emitir = () => {
      if (usuarioFirebase === undefined || sessaoLocal === undefined) return;
      setUsuario(usuarioFirebase ?? sessaoLocal);
      setVerificando(false);
    };

    // observarUsuario devolve a função de cancelamento. Ao retorná-la no
    // useEffect, o React a executa quando o componente é desmontado,
    // evitando que o listener continue vivo (vazamento de memória).
    const cancelarObservacao = observarUsuario((usuarioAtual) => {
      usuarioFirebase = usuarioAtual;
      emitir();
    });

    const cancelarSessaoLocal = observarSessaoLocal((sessao) => {
      sessaoLocal = sessao;
      emitir();
    });

    return () => {
      cancelarObservacao();
      cancelarSessaoLocal();
    };
  }, []); // array vazio: executa uma única vez, na montagem

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <FinanceiroProvider>
          <AvisoProvider>
            <NavigationContainer>
              <StatusBar style="light" />

              {verificando ? (
                <CarregandoScreen />
              ) : usuario ? (
                <NavLogado usuario={usuario} />
              ) : (
                <NavVisitante />
              )}
            </NavigationContainer>
          </AvisoProvider>
        </FinanceiroProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
