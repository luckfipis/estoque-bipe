import { beforeEach, describe, expect, it } from 'vitest'
import { atualizar, carregar, guardar, movimento } from './dados'
import { barrasDoEan13, lerCodigo } from './ean'
import { conferir, resumo, saldo } from './estoque'
import { dadosDeExemplo, naPrateleira } from './exemplo'
import { criarFiltro } from './leitor'

describe('código de barras', () => {
  it('aceita EAN-13, EAN-8 e UPC-A', () => {
    expect(lerCodigo('4006381333931')).toEqual({ ean: '4006381333931' })
    expect(lerCodigo('400-6381 333931')).toEqual({ ean: '4006381333931' })
    expect(lerCodigo('96385074')).toEqual({ ean: '96385074' })
    expect(lerCodigo('036000291452')).toEqual({ ean: '0036000291452' })
  })

  it('explica o que está errado', () => {
    expect(lerCodigo('4006381333932')).toEqual({ erro: expect.stringContaining('último número') })
    expect(lerCodigo('12345')).toEqual({ erro: expect.stringContaining('5 números') })
    expect(lerCodigo('abc')).toEqual({ erro: expect.stringContaining('só tem números') })
    expect(lerCodigo('  ')).toEqual({ erro: expect.stringContaining('Digite') })
  })

  it('desenha as 95 colunas do padrão', () => {
    const barras = barrasDoEan13('4006381333931')
    expect(barras).toBe('10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101')
    expect(barras).toHaveLength(95)
  })
})

describe('filtro da câmera', () => {
  it('conta uma vez enquanto o produto está parado na frente', () => {
    const novo = criarFiltro(700)
    expect(novo('A', 0)).toBe(true)
    expect([200, 800, 1400].map((t) => novo('A', t))).toEqual([false, false, false])
  })
  it('conta de novo quando o produto sai e volta, ou quando muda', () => {
    const novo = criarFiltro(700)
    novo('A', 0)
    expect(novo('A', 701)).toBe(true)
    expect(novo('B', 750)).toBe(true)
    expect(novo('A', 800)).toBe(true)
  })
})

describe('contagem', () => {
  const dados = dadosDeExemplo()
  const bipados = dados.produtos.filter((p) => p.prateleira === 'Papelaria').flatMap((p) => naPrateleira(p, dados.movimentos).map((u) => ({ ean: u.ean })))
  const caneca = dados.produtos.find((p) => p.nome.startsWith('Caneca'))!

  it('mostra o que falta, o que sobra e quanto vale', () => {
    const r = conferir('Papelaria', bipados, dados.produtos, dados.movimentos)
    expect(r.diferentes.map((l) => [l.produto.nome, l.diferenca])).toEqual([['Fita adesiva', -2], ['Caderno 96 folhas', -1], ['Lápis de cor', 1]])
    expect([r.faltam, r.sobram, r.valorFaltando]).toEqual([3, 1, 1490 + 2 * 420])
    expect(resumo(r)).toBe('Faltam 3 itens e sobra 1')
  })

  it('produto de outra prateleira não entra na conta, só no aviso', () => {
    const r = conferir('Papelaria', [...bipados, { ean: caneca.ean }], dados.produtos, dados.movimentos)
    expect(r.foraDoLugar).toEqual([caneca])
    expect(r.faltam).toBe(3)
  })

  it('depois de acertar, o sistema fica igual à prateleira e o histórico continua', () => {
    const { diferentes } = conferir('Papelaria', bipados, dados.produtos, dados.movimentos)
    const ajustes = diferentes.map((l) => movimento(l.produto.ean, 'ajuste', l.diferenca))
    const depois = atualizar(dados, { tipo: 'acertar', prateleira: 'Papelaria', ajustes })
    expect(resumo(conferir('Papelaria', bipados, depois.produtos, depois.movimentos))).toBe('Bateu tudo')
    expect(depois.movimentos).toHaveLength(dados.movimentos.length + 3)
    const caderno = dados.produtos[0]!
    expect(saldo(depois.movimentos, caderno.ean)).toBe(5)
    expect(naPrateleira(caderno, depois.movimentos)).toHaveLength(5)
  })

  it('a mesma unidade tocada duas vezes conta uma', () => {
    const acao = { tipo: 'bipar', prateleira: 'Cozinha', bipado: { ean: caneca.ean, unidade: 'x' } } as const
    expect(atualizar(atualizar(dados, acao), acao).contagens.Cozinha).toHaveLength(1)
  })

  it('fala direito no singular e no plural', () => {
    expect(resumo({ faltam: 1, sobram: 0 })).toBe('Falta 1 item')
    expect(resumo({ faltam: 0, sobram: 2 })).toBe('Sobram 2 itens')
  })
})

describe('armazenamento', () => {
  beforeEach(() => localStorage.clear())
  it('volta de onde parou e aguenta dado estragado', () => {
    const dados = dadosDeExemplo()
    guardar(dados)
    expect(carregar(() => { throw new Error('não devia usar o exemplo') })).toEqual(dados)
    for (const ruim of ['{quebrado', '{"produtos":[]}', '5']) {
      localStorage.setItem('bipe-v1', ruim)
      expect(carregar(() => dados)).toBe(dados)
    }
  })
})
