/**
 * Comportamento dos formulários: validação na tela, estado de carregamento,
 * envio ao Firestore e mensagens de sucesso ou erro.
 */
import { validar, formatarTelefone } from "./validacao.js";

const MENSAGENS_ERRO = {
  "config/nao-configurado":
    "O envio ainda não está disponível: o banco de dados do site não foi configurado. Fale conosco pelo WhatsApp.",
  "rede/offline": "Você parece estar sem internet. Verifique a conexão e tente novamente.",
  "rede/tempo-esgotado": "A conexão demorou demais para responder. Tente novamente em instantes.",
  "permission-denied":
    "Não foi possível registrar seus dados. Revise os campos e tente novamente.",
  unavailable: "O serviço está indisponível no momento. Tente novamente em instantes.",
  "resource-exhausted": "Muitas solicitações em pouco tempo. Aguarde um momento e tente novamente.",
};

const MENSAGEM_ERRO_PADRAO =
  "Não foi possível enviar agora. Tente novamente ou fale conosco pelo WhatsApp.";

function mensagemDeErro(erro) {
  const codigo = String(erro?.code ?? "").replace(/^firestore\//, "");
  if (MENSAGENS_ERRO[codigo]) return MENSAGENS_ERRO[codigo];
  // Falha ao baixar o SDK do Firebase (sem rede ou bloqueado)
  if (erro instanceof TypeError) return MENSAGENS_ERRO["rede/offline"];
  return MENSAGEM_ERRO_PADRAO;
}

function mostrarErroCampo(form, campo, mensagem) {
  const entrada = form.elements[campo];
  if (!entrada) return;
  const aviso = form.querySelector(`#${entrada.id}-erro`);
  entrada.classList.toggle("is-invalid", Boolean(mensagem));
  if (mensagem) entrada.setAttribute("aria-invalid", "true");
  else entrada.removeAttribute("aria-invalid");
  if (aviso) aviso.textContent = mensagem || "";
}

function mostrarStatus(form, tipo, mensagem) {
  const caixa = form.querySelector(".form__status");
  if (!caixa) return;
  if (!mensagem) {
    caixa.hidden = true;
    caixa.textContent = "";
    return;
  }
  caixa.className = `form__status form__status--${tipo}`;
  caixa.textContent = mensagem;
  caixa.hidden = false;
}

function definirCarregando(form, carregando, rotuloOriginal) {
  const botao = form.querySelector('button[type="submit"]');
  const rotulo = botao.querySelector(".btn__label");
  botao.disabled = carregando;
  botao.classList.toggle("is-loading", carregando);
  botao.setAttribute("aria-busy", String(carregando));
  rotulo.textContent = carregando ? "Enviando..." : rotuloOriginal;
}

function lerValores(form, regras) {
  const valores = {};
  for (const campo of Object.keys(regras)) valores[campo] = form.elements[campo]?.value ?? "";
  return valores;
}

/**
 * Liga um formulário às regras de validação e à função que grava no banco.
 * @param {Object} opcoes
 * @param {string} opcoes.seletor         Seletor do <form>.
 * @param {Object} opcoes.regras          Regras de validação por campo.
 * @param {"salvarOrcamento"|"salvarContato"} opcoes.acao  Função de js/firebase.js.
 * @param {string} opcoes.mensagemSucesso Texto exibido após gravar.
 */
export function configurarFormulario({ seletor, regras, acao, mensagemSucesso }) {
  const form = document.querySelector(seletor);
  if (!form) return;

  const rotuloOriginal = form.querySelector(".btn__label").textContent;
  let enviando = false;

  // Máscara de telefone enquanto a pessoa digita
  form.querySelectorAll('[data-mask="telefone"]').forEach((entrada) => {
    entrada.addEventListener("input", () => {
      entrada.value = formatarTelefone(entrada.value);
    });
  });

  // Validação campo a campo: ao sair do campo e, depois de um erro, a cada alteração
  for (const campo of Object.keys(regras)) {
    const entrada = form.elements[campo];
    if (!entrada) continue;
    const conferir = () => mostrarErroCampo(form, campo, regras[campo](entrada.value.trim()));
    entrada.addEventListener("blur", conferir);
    entrada.addEventListener("input", () => {
      if (entrada.classList.contains("is-invalid")) conferir();
    });
    entrada.addEventListener("change", conferir);
  }

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (enviando) return; // impede envios duplicados

    mostrarStatus(form, "", "");
    const { valido, erros, dados } = validar(lerValores(form, regras), regras);
    for (const campo of Object.keys(regras)) mostrarErroCampo(form, campo, erros[campo]);

    if (!valido) {
      mostrarStatus(form, "erro", "Revise os campos destacados antes de enviar.");
      form.elements[Object.keys(erros)[0]]?.focus();
      return;
    }

    // Campo-isca preenchido indica robô: nada é enviado ao banco.
    if (form.elements.site?.value) return;

    enviando = true;
    definirCarregando(form, true, rotuloOriginal);

    try {
      // O SDK do Firebase só é baixado quando alguém realmente envia um formulário.
      const firebase = await import("./firebase.js");
      await firebase[acao](dados);
      form.reset();
      mostrarStatus(form, "sucesso", mensagemSucesso);
    } catch (erro) {
      console.error("Falha ao enviar o formulário:", erro);
      mostrarStatus(form, "erro", mensagemDeErro(erro));
    } finally {
      enviando = false;
      definirCarregando(form, false, rotuloOriginal);
      form.querySelector(".form__status")?.focus({ preventScroll: false });
    }
  });
}
