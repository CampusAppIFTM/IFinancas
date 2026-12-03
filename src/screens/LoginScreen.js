/**
 * src/screens/LoginScreen.js
 * ---------------------------------------------------------------------------
 * Tela de login.
 *
 * Mantido da versão original: o botão oficial do Google (GoogleSigninButton),
 * o controle de carregamento e a mensagem de erro -- a identidade e o fluxo
 * de autenticação social continuam intactos.
 *
 * ADICIONADO neste trabalho: acesso por e-mail/senha (conta local criada na
 * tela Cadastro) e o link "Cadastre-se". Sem ele, uma conta criada pelo
 * usuário não teria como ser utilizada -- o cadastro viraria um beco sem
 * saída. Nada aqui usa backend: a conferência é feita no próprio aparelho
 * (src/services/contas.js).
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import {
  View,
  Image,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { GoogleSigninButton } from "@react-native-google-signin/google-signin";

import { entrarComGoogle, descreverErro } from "../services/autenticacao";
import { entrarComEmail, salvarSessaoLocal } from "../services/contas";
import Campo from "../components/Campo";
import Botao from "../components/Botao";
import { CORES, RAIO } from "../tema";

const LoginScreen = ({ navigation, route }) => {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  // Aviso de conta criada (vem da tela de Cadastro). Derivado dos params
  // (e não guardado em useState) porque o Login permanece montado na pilha
  // quando voltamos do Cadastro -- com estado, o banner nunca apareceria.
  const [bannerDescartado, setBannerDescartado] = useState(false);
  const contaCriada = Boolean(route?.params?.contaCriada) && !bannerDescartado;

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const aoPressionar = async () => {
    setErro(null);
    setBannerDescartado(true);
    setCarregando(true);

    try {
      await entrarComGoogle();
      // Se deu certo, não fazemos nada aqui: o onAuthStateChanged assume.
      // Se o usuário cancelou, também não fazemos nada -- ele continua na tela.
    } catch (e) {
      console.log("Falha no login:", e);
      setErro(descreverErro(e));
    } finally {
      // O finally garante que o indicador SEMPRE é desligado, tenha o login
      // dado certo, falhado ou sido cancelado. Esquecer isto é o motivo mais
      // comum de um botão que "trava" carregando para sempre.
      setCarregando(false);
    }
  };

  const aoEntrarComEmail = async () => {
    setErro(null);
    setBannerDescartado(true);

    if (!email.trim() || !senha) {
      setErro("Informe e-mail e senha para entrar.");
      return;
    }

    setCarregando(true);
    try {
      const usuario = await entrarComEmail({ email, senha });
      // Grava a sessão local; o observador em App.js troca a tela sozinho.
      await salvarSessaoLocal(usuario);
    } catch (e) {
      console.log("Falha no login por e-mail:", e);
      setErro(e?.message || "Não foi possível entrar.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={require("../../assets/logo-if.png")}
          style={styles.imagem}
          resizeMode="contain"
        />
        <Text style={styles.titulo}>IFinanças</Text>
        <Text style={styles.subtitulo}>Seu gestor financeiro pessoal</Text>

        {contaCriada && (
          <View style={styles.avisoSucesso}>
            <Text style={styles.avisoSucessoTexto}>
              Conta criada! Faça login para continuar.
            </Text>
          </View>
        )}

        {/*
          GoogleSigninButton é o botão oficial. Além de pronto, ele atende às
          diretrizes de marca do Google, exigidas para publicar na loja.
          O disabled evita o erro IN_PROGRESS por toque duplo.
        */}
        <GoogleSigninButton
          style={styles.botaoGoogle}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Dark}
          onPress={aoPressionar}
          disabled={carregando}
        />

        {/* ---------- ou entre com e-mail ---------- */}
        <View style={styles.divisorLinha}>
          <View style={styles.divisor} />
          <Text style={styles.divisorTexto}>ou entre com e-mail</Text>
          <View style={styles.divisor} />
        </View>

        <Campo
          rotulo="E-mail"
          valor={email}
          aoMudar={(t) => {
            setEmail(t);
            if (erro) setErro(null);
          }}
          placeholder="exemplo@email.com"
          teclado="email-address"
          autoCapitalize="none"
          maxLength={80}
        />

        <Campo
          rotulo="Senha"
          valor={senha}
          aoMudar={(t) => {
            setSenha(t);
            if (erro) setErro(null);
          }}
          placeholder="Sua senha"
          seguro
          autoCapitalize="none"
          maxLength={40}
        />

        <Botao
          titulo="Entrar"
          aoPressionar={aoEntrarComEmail}
          carregando={carregando}
          desabilitado={carregando}
          estilo={styles.botaoEntrar}
        />

        {/* Área reservada com altura fixa: evita a tela "pular" ao aparecer. */}
        <View style={styles.areaAviso}>
          {carregando && <ActivityIndicator />}
          {erro && <Text style={styles.erro}>{erro}</Text>}
        </View>

        {/* ---------- Cadastro ---------- */}
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Não tem uma conta? </Text>
          <Botao
            titulo="Cadastre-se"
            variante="fantasma"
            aoPressionar={() => navigation?.navigate?.("Cadastro")}
            estilo={styles.botaoCadastro}
            textoEstilo={{ fontSize: 16 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#c4e4c8",
    padding: 24,
    paddingVertical: 40,
  },
  imagem: {
    width: 100,
    height: 100,
    marginBottom: 16,
  },

  titulo: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 16,
    color: "#666",
    marginBottom: 24,
  },

  avisoSucesso: {
    alignSelf: "stretch",
    backgroundColor: CORES.verdeClaro,
    borderColor: CORES.verde,
    borderWidth: 1.5,
    borderRadius: RAIO.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  avisoSucessoTexto: {
    color: CORES.verdeEscuro,
    fontWeight: "700",
    textAlign: "center",
    fontSize: 14,
  },

  botaoGoogle: {
    width: 240,
    height: 48,
  },

  divisorLinha: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    marginVertical: 20,
  },
  divisor: {
    flex: 1,
    height: 1.5,
    backgroundColor: "rgba(25,73,54,0.25)",
  },
  divisorTexto: {
    marginHorizontal: 10,
    fontSize: 13,
    color: "#4c6b5b",
    fontWeight: "600",
  },

  botaoEntrar: {
    alignSelf: "stretch",
    borderRadius: RAIO.md,
    marginTop: 4,
  },

  areaAviso: {
    alignSelf: "stretch",
    minHeight: 48,
    justifyContent: "center",
    paddingTop: 8,
  },
  erro: {
    color: "#c62828",
    textAlign: "center",
    fontWeight: "600",
  },

  rodape: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  rodapeTexto: {
    fontSize: 15.5,
    color: "#5c7a6b",
    fontWeight: "600",
  },
  botaoCadastro: {
    minHeight: 40,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
});
