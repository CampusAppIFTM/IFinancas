/**
 * src/screens/CadastroScreen.js
 * ---------------------------------------------------------------------------
 * Criação de conta LOCAL (AsyncStorage) -- sem backend, sem Firebase, sem
 * API externa, conforme a regra do trabalho.
 *
 * Campos: nome completo, e-mail, senha e confirmação de senha, com
 * validação individual, visualização da senha e retorno para o Login.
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

import Campo from "../components/Campo";
import Botao from "../components/Botao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useAviso } from "../contexto/AvisoContext";
import { criarConta, emailValido } from "../services/contas";

const CadastroScreen = ({ navigation }) => {
  const { mostrar } = useAviso();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erros, setErros] = useState({});
  const [criando, setCriando] = useState(false);

  const limparErro = (campo) =>
    setErros((anterior) => ({ ...anterior, [campo]: undefined }));

  const validar = () => {
    const novos = {};

    if (nome.trim().length < 2) {
      novos.nome = "Informe seu nome completo.";
    }
    if (!emailValido(email)) {
      novos.email = "Informe um e-mail válido.";
    }
    if (senha.length < 6) {
      novos.senha = "A senha precisa ter pelo menos 6 caracteres.";
    }
    if (confirmacao !== senha) {
      novos.confirmacao = "As senhas não coincidem.";
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  };

  const criar = async () => {
    if (!validar()) return;

    setCriando(true);
    try {
      await criarConta({ nome, email, senha });
      mostrar("Conta criada com sucesso!", "sucesso");

      // Voltar para o Login com uma confirmação visível: o usuário cria a
      // conta e, em seguida, entra com o mesmo e-mail e senha.
      navigation.navigate("Login", { contaCriada: true });
    } catch (erro) {
      mostrar(erro.message || "Não foi possível criar a conta.", "erro");
    } finally {
      setCriando(false);
    }
  };

  return (
    <View style={estilos.tela}>
      <KeyboardAvoidingView
        style={estilos.areaTeclado}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}
            style={estilos.voltar}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={estilos.voltarTexto}>‹ Voltar</Text>
          </TouchableOpacity>

          <Text style={estilos.titulo}>Criar conta</Text>
          <Text style={estilos.subtitulo}>
            Comece a controlar suas finanças hoje
          </Text>

          <Campo
            rotulo="Nome completo"
            valor={nome}
            aoMudar={(t) => {
              setNome(t);
              limparErro("nome");
            }}
            erro={erros.nome}
            placeholder="Ex.: Maria da Silva"
            maxLength={60}
          />

          <Campo
            rotulo="E-mail"
            valor={email}
            aoMudar={(t) => {
              setEmail(t);
              limparErro("email");
            }}
            erro={erros.email}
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
              limparErro("senha");
            }}
            erro={erros.senha}
            placeholder="Mínimo de 6 caracteres"
            seguro
            autoCapitalize="none"
            maxLength={40}
            dica={!erros.senha ? "Use pelo menos 6 caracteres." : null}
          />

          <Campo
            rotulo="Confirmar senha"
            valor={confirmacao}
            aoMudar={(t) => {
              setConfirmacao(t);
              limparErro("confirmacao");
            }}
            erro={erros.confirmacao}
            placeholder="Digite a senha novamente"
            seguro
            autoCapitalize="none"
            maxLength={40}
          />

          <Botao
            titulo="Criar conta"
            aoPressionar={criar}
            carregando={criando}
            desabilitado={criando}
            estilo={estilos.criar}
          />

          <View style={estilos.rodape}>
            <Text style={estilos.rodapeTexto}>Já tem conta? </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.goBack()}
            >
              <Text style={estilos.rodapeLink}>Faça Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default CadastroScreen;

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
    paddingTop: ESPACO.xl,
    paddingBottom: ESPACO.xl * 2,
  },

  voltar: {
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  voltarTexto: {
    fontSize: 17,
    fontWeight: "700",
    color: CORES.verde,
  },

  titulo: {
    fontSize: 32,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    letterSpacing: -0.8,
  },
  subtitulo: {
    fontSize: 17,
    fontWeight: "600",
    color: CORES.verde,
    marginTop: 10,
    marginBottom: 26,
  },

  criar: {
    marginTop: 6,
    borderRadius: RAIO.md,
  },

  rodape: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  rodapeTexto: {
    fontSize: 15.5,
    color: CORES.textoSuave,
    fontWeight: "600",
  },
  rodapeLink: {
    fontSize: 15.5,
    color: CORES.verdeEscuro,
    fontWeight: "bold",
  },
});
