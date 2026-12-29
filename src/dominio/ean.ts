/** Regras do código de barras de loja: EAN-13, EAN-8 e UPC-A. */

/** Da direita para a esquerda, os números valem 3, 1, 3, 1... O que falta para a próxima dezena é o dígito final. */
export function digitoVerificador(semDigito: string) {
  const soma = [...semDigito].reverse().reduce((total, n, i) => total + Number(n) * (i % 2 ? 1 : 3), 0)
  return (10 - (soma % 10)) % 10
}

export type Leitura = { ean: string } | { erro: string }

/** Aceita o que foi lido ou digitado e devolve o código pronto para procurar. */
export function lerCodigo(texto: string): Leitura {
  const codigo = texto.replace(/[\s.-]/g, '')
  if (!codigo) return { erro: 'Digite ou leia um código.' }
  if (!/^\d+$/.test(codigo)) return { erro: 'Código de barras só tem números.' }
  if (![8, 12, 13].includes(codigo.length)) return { erro: `Esse tem ${codigo.length} números. O código da embalagem tem 13, 12 ou 8.` }
  if (digitoVerificador(codigo.slice(0, -1)) !== Number(codigo.at(-1))) {
    return { erro: 'O último número não confere. Veja se não trocou algum.' }
  }
  // O UPC-A americano é um EAN-13 que começa com zero.
  return { ean: codigo.length === 12 ? `0${codigo}` : codigo }
}

const ESQUERDA = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
/** O primeiro número não vira barra: ele muda o desenho dos seis seguintes. */
const PARIDADE = ['000000', '001011', '001101', '001110', '010011', '011001', '011100', '010101', '010110', '011010']

const inverter = (bits: string) => bits.replace(/./g, (b) => (b === '1' ? '0' : '1'))
const espelhar = (bits: string) => [...bits].reverse().join('')

/** As 95 colunas de um EAN-13: 1 é barra preta, 0 é espaço. */
export function barrasDoEan13(ean: string) {
  const n = [...ean].map(Number)
  const paridade = PARIDADE[n[0]!]!
  const direita = (i: number) => inverter(ESQUERDA[i]!)
  const antes = n.slice(1, 7).map((d, i) => (paridade[i] === '1' ? espelhar(direita(d)) : ESQUERDA[d]!))
  return `101${antes.join('')}01010${n.slice(7).map(direita).join('')}101`
}
