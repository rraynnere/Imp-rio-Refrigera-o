/**
 * Ponto de entrada do site: navegação, dados de contato, animações e formulários.
 */
import { siteConfig } from "./site-config.js";
import { regrasOrcamento, regrasContato } from "./validacao.js";
import { configurarFormulario } from "./formularios.js";

/* ---------- Dados de contato (vindos de js/site-config.js) ---------- */
function aplicarDadosDeContato() {
  const textos = {
    telefone: siteConfig.telefoneExibicao,
    whatsapp: siteConfig.whatsappExibicao,
    email: siteConfig.email,
    endereco: siteConfig.endereco,
    horario: siteConfig.horario,
  };
  const links = {
    telefone: `tel:+55${siteConfig.telefoneNumero}`,
    whatsapp: `https://wa.me/${siteConfig.whatsappNumero}?text=${encodeURIComponent(siteConfig.whatsappMensagem)}`,
    email: `mailto:${siteConfig.email}`,
  };

  document.querySelectorAll("[data-config]").forEach((el) => {
    const valor = textos[el.dataset.config];
    if (valor) el.textContent = valor;
  });
  document.querySelectorAll("[data-config-href]").forEach((el) => {
    const valor = links[el.dataset.configHref];
    if (valor) el.setAttribute("href", valor);
  });

  const ano = document.getElementById("ano-atual");
  if (ano) ano.textContent = String(new Date().getFullYear());
}

/* ---------- Menu para celular ---------- */
function configurarMenu() {
  const botao = document.querySelector(".nav-toggle");
  const menu = document.getElementById("menu-principal");
  if (!botao || !menu) return;

  const definirAberto = (aberto) => {
    botao.setAttribute("aria-expanded", String(aberto));
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("is-open", aberto);
    document.body.classList.toggle("menu-aberto", aberto);
  };

  botao.addEventListener("click", () => {
    definirAberto(botao.getAttribute("aria-expanded") !== "true");
  });
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => definirAberto(false)));
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && botao.getAttribute("aria-expanded") === "true") {
      definirAberto(false);
      botao.focus();
    }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", (mq) => {
    if (mq.matches) definirAberto(false);
  });
}

/* ---------- Cabeçalho com sombra ao rolar ---------- */
function configurarCabecalho() {
  const cabecalho = document.querySelector(".header");
  if (!cabecalho) return;
  const atualizar = () => cabecalho.classList.toggle("is-scrolled", window.scrollY > 8);
  atualizar();
  window.addEventListener("scroll", atualizar, { passive: true });
}

/* ---------- Destaque do link da seção visível ---------- */
function configurarLinkAtivo() {
  const links = [...document.querySelectorAll(".nav__link")];
  const secoes = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  if (!secoes.length || !("IntersectionObserver" in window)) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        links.forEach((link) => {
          const ativo = link.getAttribute("href") === `#${entrada.target.id}`;
          link.classList.toggle("is-active", ativo);
          if (ativo) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  secoes.forEach((secao) => observador.observe(secao));
}

/* ---------- Inicialização ---------- */
aplicarDadosDeContato();
configurarMenu();
configurarCabecalho();
configurarLinkAtivo();

configurarFormulario({
  seletor: "#form-orcamento",
  regras: regrasOrcamento,
  acao: "salvarOrcamento",
  mensagemSucesso:
    "Solicitação enviada com sucesso! Agradecemos seu contato. Nossa equipe poderá analisar sua solicitação.",
});

configurarFormulario({
  seletor: "#form-contato",
  regras: regrasContato,
  acao: "salvarContato",
  mensagemSucesso: "Mensagem enviada com sucesso! Agradecemos seu contato.",
});
