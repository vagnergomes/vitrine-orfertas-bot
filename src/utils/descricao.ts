/**
 * Interpreta o texto da oferta (vindo do Telegram, com markdown e emojis)
 * e separa as partes úteis para exibir no card.
 */
export interface OfertaInterpretada {
  titulo: string;
  precoAtual: number | null;
  precoAntigo: number | null;
  parcelamento: string | null;
  cupom: string | null;
}

// Aceita "3.824,10", "3039,05", "34,70" e também sem centavos: "3.999", "109"
const NUMERO_PRECO = String.raw`(\d{1,3}(?:\.\d{3})+(?:,\d{2})?|\d+(?:,\d{1,2})?)`;
const RE_PRECO_DE = new RegExp(String.raw`\bde:?\s*(?:R\$\s*)?${NUMERO_PRECO}`, 'i');
const RE_PRECO_POR = new RegExp(String.raw`\bpor:?\s*(?:R\$\s*)?${NUMERO_PRECO}`, 'i');
const RE_PRECO_A_PARTIR = new RegExp(String.raw`partir de:?\s*(?:R\$\s*)?${NUMERO_PRECO}`, 'i');
const RE_PRECO_SOLTO = new RegExp(String.raw`R\$\s*${NUMERO_PRECO}`, 'i');
// Linha de preço: tem "R$" ou começa com "de", "por" ou "a partir de"
const RE_LINHA_PRECO = /R\$|^(?:de|por|[àa] partir de)\b/i;
// "10x de R$ 319,90", "4x sem juros", "em até 6x" (não confunde com "38 Xícaras")
const RE_PARCELAMENTO = /\b\d{1,2}\s*x\s+(?:de|sem)\b|\bem até \d{1,2}\s*x\b/i;
// "CUPOM: AMD10", "use o cupom PROMOMELI" (código em maiúsculas/números)
const RE_CUPOM = /(?:cupom|CUPOM|Cupom):?\s+([A-Z0-9][A-Z0-9_-]{2,})\b/;

// Linhas que são chamada para clicar, avisos ou links: não interessam no card
const RE_RUIDO =
  /https?:\/\/|compre aqui|clique|confira aqui|ver a oferta|sujeit[oa]s? a|ofertas? válidas|oferta exclusiva|oferta regional|estoques? promociona/i;

function paraNumero(texto: string) {
  return Number(texto.replace(/\./g, '').replace(',', '.'));
}

function limparLinha(linha: string) {
  return linha
    .replace(/[*_~`]+/g, '') // markdown: negrito, itálico, riscado
    .replace(/^[^\p{L}\p{N}R$]+/u, '') // emojis/símbolos no começo da linha
    .replace(/\s+/g, ' ')
    .trim();
}

// Frase toda em maiúsculas, como "UM ANO DE CREME DENTAL" (chamada, não o produto)
function eChamadaEmMaiusculas(linha: string) {
  const letras = linha.replace(/[^\p{L}]/gu, '');
  return letras.length >= 4 && letras === letras.toUpperCase();
}

export function interpretarDescricao(texto?: string | null): OfertaInterpretada {
  const resultado: OfertaInterpretada = {
    titulo: '',
    precoAtual: null,
    precoAntigo: null,
    parcelamento: null,
    cupom: null,
  };
  if (!texto) return resultado;

  // Agrupa as linhas em parágrafos (separados por linha em branco)
  const candidatosTitulo: { linha: string; paragrafo: number }[] = [];
  const paragrafosDeChamada = new Set<number>();
  let paragrafo = 0;
  let linhaAnteriorVazia = true;

  for (const original of texto.split(/\r?\n/)) {
    if (!original.trim()) {
      if (!linhaAnteriorVazia) paragrafo += 1;
      linhaAnteriorVazia = true;
      continue;
    }
    const inicioDeParagrafo = linhaAnteriorVazia;
    linhaAnteriorVazia = false;

    const ehItemDeLista = /^\s*[-•]/.test(original);
    const linha = limparLinha(original);
    if (!linha) continue;

    const cupom = linha.match(RE_CUPOM);
    if (cupom) {
      resultado.cupom ??= cupom[1];
      continue;
    }

    // Itens de lista são instruções ("resgate o cupom...", "selecione Programe e Poupe")
    if (ehItemDeLista || RE_RUIDO.test(linha)) continue;

    if (RE_PARCELAMENTO.test(linha)) {
      resultado.parcelamento ??= linha;
      continue;
    }

    if (RE_LINHA_PRECO.test(linha)) {
      const aPartir = linha.match(RE_PRECO_A_PARTIR);
      const de = aPartir ? null : linha.match(RE_PRECO_DE);
      const por = linha.match(RE_PRECO_POR);
      const solto = linha.match(RE_PRECO_SOLTO);
      if (aPartir) resultado.precoAtual ??= paraNumero(aPartir[1]);
      if (de) resultado.precoAntigo ??= paraNumero(de[1]);
      if (por) resultado.precoAtual ??= paraNumero(por[1]);
      else if (!de && !aPartir && solto) resultado.precoAtual ??= paraNumero(solto[1]);
      if (aPartir || de || por || solto) continue;
    }

    // Parágrafo que começa com frase em CAIXA ALTA é chamada ("NÃO COMAM", "PARE DE...")
    if (inicioDeParagrafo && eChamadaEmMaiusculas(linha)) paragrafosDeChamada.add(paragrafo);
    candidatosTitulo.push({ linha, paragrafo });
  }

  const foraDaChamada = candidatosTitulo.filter((c) => !paragrafosDeChamada.has(c.paragrafo));
  resultado.titulo = (foraDaChamada[0] ?? candidatosTitulo[0])?.linha ?? '';

  // Preço antigo só faz sentido se for maior que o atual
  if (
    resultado.precoAntigo !== null &&
    resultado.precoAtual !== null &&
    resultado.precoAntigo <= resultado.precoAtual
  ) {
    resultado.precoAntigo = null;
  }

  return resultado;
}

const formatadorMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarPreco(valor: number) {
  return formatadorMoeda.format(valor);
}
