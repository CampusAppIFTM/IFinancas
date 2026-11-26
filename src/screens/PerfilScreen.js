/**
 * src/screens/PerfilScreen.js
 * ---------------------------------------------------------------------------
 * Perfil do usuário: identificação, atalhos de configuração e saída.
 *
 * O nome/e-mail exibidos vêm do FinanceiroContext (editável) e, quando
 * vazios, caem nos dados da sessão -- assim funciona igual para quem entrou
 * com Google e para quem criou a conta local.
 * ---------------------------------------------------------------------------
 */
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Botao from "../components/Botao";
import ModalConfirmacao from "../components/ModalConfirmacao";
import { CORES, ESPACO, RAIO } from "../tema";
import { useFinanceiro } from "../contexto/FinanceiroContext";
import { useAviso } from "../contexto/AvisoContext";
import { encerrarSessao } from "../services/sessao";
import { formatarMoeda } from "../services/formatos";

const ItemMenu = ({ icone, titulo, descricao, aoPressionar }) => (
  <Cartao
    variante="verde"
    aoPressionar={aoPressionar}
    estilo={estilos.itemMenu}
    conteudoEstilo={estilos.itemMenuConteudo}
  >
    <View style={estilos.itemSelo}>
      <Text style={estilos.itemIcone}>{icone}</Text>
    </View>

    <View style={estilos.itemTextos}>
      <Text style={estilos.itemTitulo}>{titulo}</Text>
      <Text style={estilos.itemDescricao}>{descricao}</Text>
    </View>

    <Text style={estilos.seta}>›</Text>
  </Cartao>
);

const PerfilScreen = ({ usuario, navigation }) => {
  const { perfil, resumo, metas } = useFinanceiro();
  const { mostrar } = useAviso();
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const nome = perfil.nome || usuario?.displayName || "Usuário";
  const email = perfil.email || usuario?.email || "—";
  const inicial = nome.charAt(0).toUpperCase();

  const sair = async () => {
    setSaindo(true);
    try {
      await encerrarSessao();
      // Não desligamos o estado no sucesso: o observador de sessão desmonta
      // esta tela. Desligar aqui causaria "setState em componente desmontado".
    } catch (erro) {
      console.log("Falha ao sair:", erro);
      setSaindo(false);
      setConfirmandoSaida(false);
      mostrar("Não foi possível sair da conta.", "erro");
    }
  };

  return (
    <View style={estilos.tela}>
      <Cabecalho titulo="Perfil" subtitulo="Sua conta e preferências" />

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* ---------- Cartão de identificação ---------- */}
        <Cartao
          variante="verde"
          estilo={estilos.identificacao}
          conteudoEstilo={estilos.identificacaoConteudo}
        >
          <View style={estilos.avatar}>
            <Text style={estilos.avatarTexto}>{inicial}</Text>
          </View>

          <Text style={estilos.nome}>{nome}</Text>
          <Text style={estilos.email}>{email}</Text>

          <View style={estilos.estatisticas}>
            <View style={estilos.estatistica}>
              <Text style={estilos.estatisticaValor}>{formatarMoeda(resumo.saldo)}</Text>
              <Text style={estilos.estatisticaRotulo}>saldo atual</Text>
            </View>

            <View style={estilos.estatisticaDivisor} />

            <View style={estilos.estatistica}>
              <Text style={estilos.estatisticaValor}>{metas.length}</Text>
              <Text style={estilos.estatisticaRotulo}>
                {metas.length === 1 ? "meta" : "metas"}
              </Text>
            </View>

            <View style={estilos.estatisticaDivisor} />

            <View style={estilos.estatistica}>
              <Text style={estilos.estatisticaValor}>{resumo.total}</Text>
              <Text style={estilos.estatisticaRotulo}>lançamentos</Text>
            </View>
          </View>
        </Cartao>

        {/* ---------- Menu ---------- */}
        <Text style={estilos.secao}>Configurações</Text>

        <ItemMenu
          icone="✏️"
          titulo="Editar perfil"
          descricao="Nome e e-mail da conta"
          aoPressionar={() =>
            navigation.navigate("EditarPerfil", {
              // Objeto simples: o User do Firebase não é serializável e o
              // React Navigation avisa se tentarmos passá-lo por params.
              usuario: {
                displayName: usuario?.displayName ?? null,
                email: usuario?.email ?? null,
              },
            })
          }
        />

        <ItemMenu
          icone="🔔"
          titulo="Notificações"
          descricao="Resumo semanal, metas e lembretes"
          aoPressionar={() => navigation.navigate("Notificacoes")}
        />

        <ItemMenu
          icone="🔒"
          titulo="Segurança"
          descricao="Ocultar saldo, confirmações e dados"
          aoPressionar={() => navigation.navigate("Seguranca")}
        />

        {/* ---------- Sair ---------- */}
        <Botao
          titulo="Sair da conta"
          variante="perigoContorno"
          aoPressionar={() => setConfirmandoSaida(true)}
          desabilitado={saindo}
          estilo={estilos.sair}
        />

        <Text style={estilos.rodape}>IFinanças • versão 1.0.0</Text>
      </ScrollView>

      <ModalConfirmacao
        visivel={confirmandoSaida}
        titulo="Sair da conta?"
        mensagem="Você precisará entrar novamente para ver seus dados financeiros."
        textoConfirmar="Sair"
        aoConfirmar={sair}
        aoCancelar={() => setConfirmandoSaida(false)}
        carregando={saindo}
      />
    </View>
  );
};

export default PerfilScreen;

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: ESPACO.lg,
    paddingBottom: ESPACO.xl * 2,
  },

  identificacao: {},
  identificacaoConteudo: {
    alignItems: "center",
    paddingVertical: ESPACO.lg,
    paddingHorizontal: ESPACO.md,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: CORES.verdeEscuro,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: 4,
    borderColor: CORES.branco,
  },
  avatarTexto: {
    fontSize: 40,
    fontWeight: "bold",
    color: CORES.branco,
  },
  nome: {
    fontSize: 22,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
    textAlign: "center",
  },
  email: {
    fontSize: 14,
    color: CORES.textoSuave,
    marginTop: 4,
    textAlign: "center",
  },

  estatisticas: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    alignSelf: "stretch",
    backgroundColor: CORES.branco,
    borderRadius: RAIO.md,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
    paddingVertical: 12,
  },
  estatistica: {
    flex: 1,
    alignItems: "center",
  },
  estatisticaDivisor: {
    width: 1,
    height: 28,
    backgroundColor: CORES.cinzaBorda,
  },
  estatisticaValor: {
    fontSize: 14.5,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  estatisticaRotulo: {
    fontSize: 11.5,
    color: CORES.textoSuave,
    marginTop: 3,
  },

  secao: {
    fontSize: 14,
    fontWeight: "bold",
    color: CORES.textoSuave,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginTop: 24,
    marginBottom: 12,
    marginLeft: 4,
  },

  itemMenu: {
    marginBottom: 12,
  },
  itemMenuConteudo: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  itemSelo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CORES.branco,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: CORES.cinzaBorda,
  },
  itemIcone: {
    fontSize: 20,
  },
  itemTextos: {
    flex: 1,
  },
  itemTitulo: {
    fontSize: 16,
    fontWeight: "bold",
    color: CORES.verdeEscuro,
  },
  itemDescricao: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginTop: 2,
  },
  seta: {
    fontSize: 28,
    color: CORES.verdeEscuro,
    fontWeight: "600",
    marginTop: -6,
  },

  sair: {
    marginTop: 20,
    borderRadius: RAIO.md,
  },
  rodape: {
    textAlign: "center",
    color: CORES.textoFraco,
    fontSize: 12.5,
    marginTop: 20,
  },
});
