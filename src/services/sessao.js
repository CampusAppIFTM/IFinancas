/**
 * src/services/sessao.js
 * ---------------------------------------------------------------------------
 * Encerramento de sessão único, usado pela Home e pela tela de Perfil.
 *
 * São DUAS sessões no app e as duas precisam morrer:
 *   1. local  (criada em src/services/contas.js);
 *   2. Google/Firebase (src/services/autenticacao.js -- já existente).
 *
 * Se esquecermos a segunda, quem entrou com o Google continuaria logado ao
 * reabrir o app; se esquecermos a primeira, quem criou conta local não
 * conseguiria mais sair de verdade.
 * ---------------------------------------------------------------------------
 */
import { sair } from "./autenticacao";
import { limparSessaoLocal } from "./contas";

export async function encerrarSessao() {
  // A local primeiro: ela é rápida e sempre dá certo. Se a do Google
  // falhar (aparelho sem Play Services, por exemplo), o usuário AINDA sai
  // do ponto de vista da interface.
  await limparSessaoLocal();

  try {
    await sair();
  } catch (erro) {
    // Sem sessão Google/Firebase ativa -- nada a fazer.
    console.log("Logout Google/Firebase ignorado:", erro?.message ?? erro);
  }
}
