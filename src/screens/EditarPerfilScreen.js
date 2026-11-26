/**
 * src/screens/EditarPerfilScreen.js
 * ---------------------------------------------------------------------------
 * Edição do nome e do e-mail exibidos no perfil.
 *
 * Alterações ficam LOCAIS (FinanceiroContext): o cadastro original da conta
 * (Google ou local) não é sobrescrito -- aqui apenas ajustamos como o
 * usuário aparece dentro do app.
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import Cabecalho from "../components/Cabecalho";
import Campo from "../components/Campo";
import Botao from "../components/Botao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";
import { emailValido } from "../services/contas";

const EditarPerfilScreen = ({ route, navigation }) => {
  const { perfil, definirPerfil } = useFinanceiro();
  const { mostrar } = useAviso();
  const usuario = route?.params?.usuario ?? null;

  const [nome, setNome] = useState(
    perfil.nome || usuario?.displayName || ""
  );
  const [email, setEmail] = useState(perfil.email || usuario?.email || "");
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  const salvar = () => {
    const novos = {};

    if (nome.trim().length < 2) {
      novos.nome = "Informe seu nome completo.";
    }
    if (!emailValido(email)) {
      novos.email = "Informe um e-mail válido.";
    }

    setErros(novos);
    if (Object.keys(novos).length > 0) return;

    setSalvando(true);
    try {
      definirPerfil({ nome: nome.trim(), email: email.trim().toLowerCase() });
      mostrar("Perfil atualizado com sucesso!", "sucesso");
      navigation.goBack();
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={estilos.tela}>
      <Cabecalho
        titulo="Editar perfil"
        subtitulo="Como você aparece no aplicativo"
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
          <Campo
            rotulo="Nome completo"
            valor={nome}
            aoMudar={(t) => {
              setNome(t);
              if (erros.nome) setErros((e) => ({ ...e, nome: undefined }));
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
              if (erros.email) setErros((e) => ({ ...e, email: undefined }));
            }}
            erro={erros.email}
            placeholder="exemplo@email.com"
            teclado="email-address"
            autoCapitalize="none"
            maxLength={80}
          />

          <Botao
            titulo="Salvar alterações"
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

export default EditarPerfilScreen;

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
  salvar: {
    marginTop: ESPACO.sm,
    borderRadius: RAIO.md,
  },
  cancelar: {
    marginTop: 12,
    borderRadius: RAIO.md,
  },
});
