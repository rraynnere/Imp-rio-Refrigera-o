/**
 * Camada de acesso ao Firebase (SDK modular, carregado pela CDN oficial).
 * Responsabilidade única: inicializar o Firebase e gravar documentos no Firestore.
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, appCheckSiteKey } from "./firebase-config.js";

export const COLECAO_ORCAMENTOS = "solicitacoes_orcamento";
export const COLECAO_CONTATOS = "mensagens_contato";

const TEMPO_LIMITE_MS = 15000;

/** Erro com um código próprio, usado para escolher a mensagem exibida ao visitante. */
export class ErroEnvio extends Error {
  constructor(codigo, mensagem) {
    super(mensagem);
    this.name = "ErroEnvio";
    this.code = codigo;
  }
}

/** Verifica se o arquivo firebase-config.js ainda está com os valores de exemplo. */
function configuracaoValida(config) {
  return Boolean(
    config &&
      config.apiKey &&
      config.projectId &&
      !config.apiKey.startsWith("SUA_") &&
      !config.projectId.startsWith("SEU_")
  );
}

let db = null;

/** Inicializa o Firebase uma única vez e devolve a instância do Firestore. */
async function obterBanco() {
  if (db) return db;

  if (!configuracaoValida(firebaseConfig)) {
    throw new ErroEnvio(
      "config/nao-configurado",
      "Firebase não configurado: preencha firebase-config.js."
    );
  }

  const app = initializeApp(firebaseConfig);

  // App Check (opcional): só é ativado quando a chave do reCAPTCHA v3 for informada.
  if (appCheckSiteKey) {
    try {
      const { initializeAppCheck, ReCaptchaV3Provider } = await import(
        "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check.js"
      );
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(appCheckSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch (erro) {
      console.warn("Não foi possível iniciar o App Check:", erro);
    }
  }

  db = getFirestore(app);
  return db;
}

/** Grava um documento e interrompe a espera caso a conexão não responda. */
async function gravar(nomeColecao, dados) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ErroEnvio("rede/offline", "Sem conexão com a internet.");
  }

  const banco = await obterBanco();
  let temporizador;

  const limite = new Promise((_, rejeitar) => {
    temporizador = setTimeout(
      () => rejeitar(new ErroEnvio("rede/tempo-esgotado", "Tempo de envio esgotado.")),
      TEMPO_LIMITE_MS
    );
  });

  try {
    const envio = addDoc(collection(banco, nomeColecao), {
      ...dados,
      dataCriacao: serverTimestamp(),
    });
    const referencia = await Promise.race([envio, limite]);
    return referencia.id;
  } finally {
    clearTimeout(temporizador);
  }
}

/** Salva uma solicitação de orçamento na coleção "solicitacoes_orcamento". */
export function salvarOrcamento({ nome, telefone, email, equipamento, servico, cidade, descricao }) {
  return gravar(COLECAO_ORCAMENTOS, { nome, telefone, email, equipamento, servico, cidade, descricao });
}

/** Salva uma mensagem de contato na coleção "mensagens_contato". */
export function salvarContato({ nome, email, telefone, assunto, mensagem }) {
  return gravar(COLECAO_CONTATOS, { nome, email, telefone, assunto, mensagem });
}
