import { useRef, useState, type FormEvent } from 'react'
import { movimento, type Acao, type Dados } from '../dominio/dados'
import { reais, saldo, type Prateleira, type Produto } from '../dominio/estoque'
import { aparencia } from '../dominio/exemplo'
import { apitar } from '../som'
import { CodigoDeBarras } from './CodigoDeBarras'
import { Desenho } from './Desenho'
import { Entrada } from './Entrada'

const NOMES = { entrada: 'Entrou', saida: 'Saiu', ajuste: 'Ajuste da contagem' }
const quando = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

function Ficha({ produto, dados, despachar }: { produto: Produto; dados: Dados; despachar: (acao: Acao) => void }) {
  const [quantidade, setQuantidade] = useState('1')
  const [erro, setErro] = useState('')
  const tem = saldo(dados.movimentos, produto.ean)
  const figura = aparencia(produto.ean)
  const historico = dados.movimentos.filter((m) => m.ean === produto.ean).sort((a, b) => b.quando.localeCompare(a.quando))

  function mover(tipo: 'entrada' | 'saida') {
    const n = Number(quantidade)
    if (!Number.isInteger(n) || n < 1 || n > 9999) return setErro('Use um número inteiro, de 1 a 9999.')
    if (tipo === 'saida' && n > tem) return setErro(tem ? `Só tem ${tem}. Se saiu mais que isso, conte a prateleira.` : 'O sistema diz que não tem nenhum.')
    setErro('')
    setQuantidade('1')
    despachar({ tipo: 'mover', movimento: movimento(produto.ean, tipo, tipo === 'saida' ? -n : n) })
  }

  return (
    <section className="ficha" aria-label={produto.nome}>
      <div className="topo-da-ficha">
        {figura && <Desenho forma={figura.forma} cor={figura.cor} />}
        <div>
          <h2>{produto.nome}</h2>
          <p>{produto.prateleira}, {reais(produto.precoEmCentavos)}</p>
        </div>
        <p className="saldo"><b>{tem}</b> no sistema</p>
      </div>
      <form onSubmit={(e) => e.preventDefault()}>
        <label>Quantidade <input inputMode="numeric" value={quantidade} aria-invalid={!!erro} onChange={(e) => setQuantidade(e.target.value)} /></label>
        <button type="button" className="botao" onClick={() => mover('entrada')}>Entrou</button>
        <button type="button" className="botao" onClick={() => mover('saida')}>Saiu</button>
      </form>
      <p className="erro" role="alert">{erro}</p>
      <h3>O que aconteceu</h3>
      <ul>
        {historico.slice(0, 8).map((m) => (
          <li key={m.id}><span>{quando.format(new Date(m.quando))}</span><span>{NOMES[m.tipo]}</span><b>{m.quantidade > 0 ? `+${m.quantidade}` : m.quantidade}</b></li>
        ))}
        {!historico.length && <li>Nada ainda.</li>}
      </ul>
    </section>
  )
}

interface Props {
  dados: Dados
  despachar: (acao: Acao) => void
  aoCadastrar: (ean: string, prateleira: Prateleira) => void
}

export function Estoque({ dados, despachar, aoCadastrar }: Props) {
  const [aberto, setAberto] = useState(dados.produtos[0]!.ean)
  const [aviso, setAviso] = useState<{ texto: string; ean?: string }>()
  const produto = dados.produtos.find((p) => p.ean === aberto)!
  const lugar = useRef<HTMLDivElement>(null)

  function mostrar(ean: string) {
    setAberto(ean)
    // No celular a ficha fica acima da lista e podia mudar sem ninguém ver.
    lugar.current?.scrollIntoView({ block: 'nearest' })
  }

  function abrir(ean: string) {
    const achou = dados.produtos.some((p) => p.ean === ean)
    apitar(achou)
    setAviso(achou ? undefined : { texto: `Não conheço o código ${ean}.`, ean })
    if (achou) mostrar(ean)
  }

  return (
    <main className="largura estoque">
      <h1>O que tem no sistema</h1>
      <div className="colunas">
        <div>
          <Entrada aoLer={abrir} aoErrar={(texto) => { apitar(false); setAviso({ texto }) }} />
          <p className="aviso" role="status">
            {aviso?.texto} {aviso?.ean && <button className="simples" onClick={() => aoCadastrar(aviso.ean!, 'Papelaria')}>Cadastrar</button>}
          </p>
          <ul className="lista">
            {dados.produtos.map((p) => (
              <li key={p.ean}>
                <button aria-pressed={p.ean === aberto} onClick={() => mostrar(p.ean)}>
                  <span><b>{p.nome}</b>{p.prateleira}</span>
                  <CodigoDeBarras ean={p.ean} />
                  <strong>{saldo(dados.movimentos, p.ean)}</strong>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="lugar" ref={lugar}>
          <Ficha key={aberto} produto={produto} dados={dados} despachar={despachar} />
        </div>
      </div>
    </main>
  )
}

/** Aparece quando alguém lê um código que ainda não existe. */
export function Cadastro({ ean, prateleira, aoSalvar, aoFechar }: { ean: string; prateleira: Prateleira; aoSalvar: (produto: Produto, quantidade: number) => void; aoFechar: () => void }) {
  const [erro, setErro] = useState('')

  function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const campos = new FormData(e.currentTarget)
    const nome = String(campos.get('nome')).trim()
    const preco = Number(String(campos.get('preco')).replace(/\./g, '').replace(',', '.'))
    const quantidade = Number(campos.get('quantidade'))
    if (!nome) return setErro('Faltou o nome.')
    if (!Number.isFinite(preco) || preco < 0) return setErro('Escreva o preço assim: 12,90.')
    if (!Number.isInteger(quantidade) || quantidade < 0 || quantidade > 9999) return setErro('A quantidade é um número inteiro, de 0 a 9999.')
    aoSalvar({ ean, nome, prateleira: campos.get('prateleira') as Prateleira, precoEmCentavos: Math.round(preco * 100) }, quantidade)
  }

  return (
    <main className="largura cadastro">
      <h1 tabIndex={-1} ref={(e) => { if (e && !e.dataset.visto) { e.dataset.visto = '1'; e.focus() } }}>Esse é novo por aqui</h1>
      <form onSubmit={salvar}>
        <CodigoDeBarras ean={ean} />
        <p>Código {ean}</p>
        <label>Nome <input name="nome" maxLength={40} autoComplete="off" /></label>
        <label>Prateleira <select name="prateleira" defaultValue={prateleira}><option>Papelaria</option><option>Cozinha</option><option>Limpeza</option></select></label>
        <label>Preço <input name="preco" inputMode="decimal" defaultValue="0,00" /></label>
        <label>Quantos tem no sistema <input name="quantidade" inputMode="numeric" defaultValue="0" /></label>
        <p className="erro" role="alert">{erro}</p>
        <div className="acoes"><button className="botao vermelho">Cadastrar</button><button type="button" className="botao" onClick={aoFechar}>Cancelar</button></div>
      </form>
    </main>
  )
}
