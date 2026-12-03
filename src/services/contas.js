/**
 * src/services/contas.js
 * ---------------------------------------------------------------------------
 * Contas e sessão LOCAIS (AsyncStorage) -- sem backend, sem Firebase, sem
 * rede. É o que permite oferecer "Criar conta" e "Entrar com e-mail/senha"
 * mantendo o login com Google já existente intacto.
 *
 * ESCOPO HONESTO DESTA CAMADA: ela guarda o cadastro neste aparelho apenas.
 * A senha é guardada apenas para conferir o login -- NÃO é uma criptografia
 * segura e este módulo não deve ser apresentado como autenticação de
 * produção. Para o trabalho (dados locais e fictícios) é o suficiente.
 *
 * A sessão é publicada por um observador simples (pub/sub) para que o App.js
 * reaja a entrar/sair sem precisar de polling.
 * ---------------------------------------------------------------------------
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAVE_CONTAS = "@ifinancas/contas-v1";
const CHAVE_SESSAO = "@ifinancas/sessao-v1";

/** Observadores da sessão (App.js). */
const observadores = new Set();
let sessaoAtual = undefined; // undefined = ainda não leu o disco

/**
 * Hash trivial de senha.
 *
 * Serve apenas para NÃO gravar a senha em texto puro no AsyncStorage do
 * demonstrativo. Não é criptografia: é um resumo. Para produção use um
 * backend com hash real (bcrypt/argon2) -- aqui não há backend (regra do
 * trabalho).
 */
function resumirSenha(texto) {
  let h = 5381;
  for (let i = 0; i < texto.length; i += 1) {
    h = (h * 33) ^ texto.charCodeAt(i);
  }
  return (h >>> 0).toString(16);
}

function lerJson(chave, padrao) {
  return AsyncStorage.getItem(chave)
    .then((bruto) => (bruto ? JSON.parse(bruto) : padrao))
    .catch(() => padrao);
}

function gravarJson(chave, valor) {
  return AsyncStorage.setItem(chave, JSON.stringify(valor)).catch((erro) => {
    console.log(`Falha ao gravar ${chave}:`, erro);
  });
}

function notificar() {
  observadores.forEach((cb) => {
    try {
      cb(sessaoAtual);
    } catch (erro) {
      console.log("Erro no observador de sessão:", erro);
    }
  });
}

/**
 * Lê a sessão salva e passa a emitir mudanças.
 *
 * @param {(sessao: object|null) => void} callback
 * @returns {() => void} cancela a observação (cleanup do useEffect)
 */
export function observarSessaoLocal(callback) {
  if (sessaoAtual === undefined) {
    lerJson(CHAVE_SESSAO, null).then((sessao) => {
      sessaoAtual = sessao;
      notificar();
    });
  }

  observadores.add(callback);
  // Se a sessão já está conhecida, entrega imediatamente (senão o App
  // ficaria preso na tela de carregando até o próximo evento).
  if (sessaoAtual !== undefined) callback(sessaoAtual);

  return () => observadores.delete(callback);
}

/** Grava a sessão e avisa o App (o login local troca de tela sozinho). */
export async function salvarSessaoLocal(sessao) {
  sessaoAtual = sessao;
  await gravarJson(CHAVE_SESSAO, sessao);
  notificar();
}

/** Encerra a sessão local. */
export async function limparSessaoLocal() {
  sessaoAtual = null;
  await AsyncStorage.removeItem(CHAVE_SESSAO).catch(() => {});
  notificar();
}

/** Validação de e-mail simples e suficiente para o formulário. */
export function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email ?? "").trim());
}

/**
 * Cria uma conta local.
 *
 * @param {{nome: string, email: string, senha: string}} dados
 * @throws {Error} com mensagem em português, pronta para exibir na tela
 * @returns {Promise<object>} a conta criada (sem a senha)
 */
export async function criarConta({ nome, email, senha }) {
  const nomeLimpo = String(nome ?? "").trim();
  const emailLimpo = String(email ?? "").trim().toLowerCase();

  if (nomeLimpo.length < 2) {
    throw new Error("Informe seu nome completo.");
  }
  if (!emailValido(emailLimpo)) {
    throw new Error("Informe um e-mail válido.");
  }
  if (senha.length < 6) {
    throw new Error("A senha precisa ter pelo menos 6 caracteres.");
  }

  const contas = await lerJson(CHAVE_CONTAS, []);
  if (contas.some((c) => c.email === emailLimpo)) {
    throw new Error("Já existe uma conta com este e-mail.");
  }

  const nova = {
    uid: `local-${Date.now()}`,
    nome: nomeLimpo,
    email: emailLimpo,
    senhaResumo: resumirSenha(senha),
    criadaEm: new Date().toISOString(),
  };

  await gravarJson(CHAVE_CONTAS, [...contas, nova]);

  const { senhaResumo, ...semSenha } = nova;
  return semSenha;
}

/**
 * Autentica uma conta local (e-mail + senha).
 *
 * @param {{email: string, senha: string}} dados
 * @returns {Promise<{uid: string, displayName: string, email: string, photoURL: null}>}
 */
export async function entrarComEmail({ email, senha }) {
  const emailLimpo = String(email ?? "").trim().toLowerCase();
  const contas = await lerJson(CHAVE_CONTAS, []);

  const conta = contas.find((c) => c.email === emailLimpo);
  if (!conta || conta.senhaResumo !== resumirSenha(String(senha ?? ""))) {
    throw new Error("E-mail ou senha incorretos.");
  }

  return {
    uid: conta.uid,
    displayName: conta.nome,
    email: conta.email,
    photoURL: null,
    local: true,
  };
}
