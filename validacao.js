/**
 * Regras de validação dos formulários (funções puras, sem acesso à página).
 * Os mesmos limites são conferidos novamente nas regras do Firestore.
 */
export const EQUIPAMENTOS = ["Ar-condicionado", "Geladeira", "Freezer", "Câmara fria", "Outro"];

export const SERVICOS = [
  "Instalação de ar-condicionado",
  "Manutenção preventiva",
  "Manutenção corretiva",
  "Higienização de equipamentos",
  "Assistência técnica em refrigeração",
  "Diagnóstico de problemas",
  "Outro",
];

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const somenteDigitos = (valor) => String(valor ?? "").replace(/\D/g, "");

/** Formata os dígitos digitados como (00) 0000-0000 ou (00) 00000-0000. */
export function formatarTelefone(valor) {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const emailValido = (valor) => valor.length <= 160 && REGEX_EMAIL.test(valor);

export const telefoneValido = (valor) => {
  const tamanho = somenteDigitos(valor).length;
  return tamanho === 10 || tamanho === 11;
};

const texto = (min, max, vazio, curto) => (valor) => {
  if (!valor) return vazio;
  if (valor.length < min) return curto;
  if (valor.length > max) return `Use no máximo ${max} caracteres.`;
  return "";
};

const email = (valor) => {
  if (!valor) return "Informe seu e-mail.";
  return emailValido(valor) ? "" : "Digite um e-mail válido, como nome@exemplo.com.";
};

const telefoneObrigatorio = (valor) => {
  if (!valor) return "Informe um telefone com DDD.";
  return telefoneValido(valor) ? "" : "Digite o telefone com DDD, por exemplo (11) 91234-5678.";
};

const telefoneOpcional = (valor) =>
  !valor || telefoneValido(valor) ? "" : "Digite o telefone com DDD ou deixe em branco.";

const opcao = (lista, mensagem) => (valor) => (lista.includes(valor) ? "" : mensagem);

/** Cada função recebe o valor já sem espaços nas pontas e devolve "" quando está correto. */
export const regrasOrcamento = {
  nome: texto(3, 120, "Informe seu nome completo.", "O nome precisa ter pelo menos 3 letras."),
  telefone: telefoneObrigatorio,
  email,
  equipamento: opcao(EQUIPAMENTOS, "Selecione o tipo de equipamento."),
  servico: opcao(SERVICOS, "Selecione o serviço desejado."),
  cidade: texto(2, 80, "Informe a sua cidade.", "Digite o nome da cidade."),
  descricao: texto(10, 2000, "Descreva o problema ou o serviço.", "Escreva pelo menos 10 caracteres."),
};

export const regrasContato = {
  nome: texto(3, 120, "Informe seu nome.", "O nome precisa ter pelo menos 3 letras."),
  email,
  telefone: telefoneOpcional,
  assunto: texto(3, 120, "Informe o assunto.", "O assunto precisa ter pelo menos 3 letras."),
  mensagem: texto(10, 2000, "Escreva a sua mensagem.", "Escreva pelo menos 10 caracteres."),
};

/**
 * Valida um conjunto de valores.
 * @returns {{ valido: boolean, erros: Record<string, string>, dados: Record<string, string> }}
 */
export function validar(valores, regras) {
  const erros = {};
  const dados = {};
  for (const campo of Object.keys(regras)) {
    const valor = String(valores[campo] ?? "").trim();
    dados[campo] = valor;
    const erro = regras[campo](valor);
    if (erro) erros[campo] = erro;
  }
  return { valido: Object.keys(erros).length === 0, erros, dados };
}
