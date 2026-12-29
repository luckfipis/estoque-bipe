import { useState, type ReactNode } from 'react'
import { movimento, type Acao, type Dados } from '../dominio/dados'
import { conferir, PRATELEIRAS, reais, resumo, type Prateleira } from '../dominio/estoque'
import { apitar } from '../som'
import { Entrada } from './Entrada'
import { Gondola } from './Gondola'

interface Props {
  dados: Dados
  despachar: (acao: Acao) => void
  aoCadastrar: (ean: string, prateleira: Prateleira) => void
}

export function Contar({ dados, despachar, aoCadastrar }: Props) {
  const [prateleira, setPrateleira] = useState<Prateleira>('Papelaria')
  const [visor, setVisor] = useState<{ texto: ReactNode; ruim?: boolean }>()
  const [vendoResultado, setVendoResultado] = useState(false)
  const { produtos, movimentos } = dados
  const bipados = dados.contagens[prateleira]
  const doLugar = bipados.filter((b) => produtos.find((p) => p.ean === b.ean)?.prateleira === prateleira)

  function avisar(texto: ReactNode, ruim = false) {
    apitar(!ruim)
    setVisor({ texto, ruim })
  }

  function bipar(ean: string, unidade?: string) {
    const produto = produtos.find((p) => p.ean === ean)
    if (!produto) return avisar(<>Não conheço o código {ean}. <button onClick={() => aoCadastrar(ean, prateleira)}>Cadastrar</button></>, true)
    if (unidade && bipados.some((b) => b.unidade === unidade)) return setVisor({ texto: 'Esse você já bipou.' })
    despachar({ tipo: 'bipar', prateleira, bipado: { ean, unidade } })
    if (produto.prateleira !== prateleira) return avisar(`${produto.nome} não é daqui, é da ${produto.prateleira}. Não contei.`, true)
    avisar(`${produto.nome}, ${bipados.filter((b) => b.ean === ean).length + 1}`)
  }

  function trocar(nova: Prateleira) {
    setPrateleira(nova)
    setVendoResultado(false)
    setVisor(undefined)
  }

  const escolha = (
    <div className="prateleiras" role="group" aria-label="Prateleira">
      {PRATELEIRAS.map((p) => (
        <button key={p} aria-pressed={p === prateleira} onClick={() => trocar(p)}>{p}</button>
      ))}
    </div>
  )

  if (vendoResultado) {
    const r = conferir(prateleira, bipados, produtos, movimentos)
    return (
      <main className="largura resultado">
        <h1 tabIndex={-1} ref={(e) => e?.focus()}>{resumo(r)} na {prateleira}</h1>
        {r.valorFaltando > 0 && <p className="valor">{reais(r.valorFaltando)} em mercadoria que o sistema acha que você tem.</p>}
        {r.diferentes.length > 0 && (
          <table>
            <thead><tr><th scope="col">Produto</th><th scope="col">Sistema</th><th scope="col">Contado</th><th scope="col">Diferença</th><td /></tr></thead>
            <tbody>
              {r.diferentes.map((l) => (
                <tr key={l.produto.ean}>
                  <th scope="row">{l.produto.nome}</th>
                  <td data-rotulo="Sistema">{l.sistema}</td>
                  <td data-rotulo="Contado">{l.contado || 'não bipado'}</td>
                  <td className="diferenca" data-falta={l.diferenca < 0}>{l.diferenca < 0 ? `falta ${-l.diferenca}` : `sobra ${l.diferenca}`}</td>
                  <td><button className="simples" onClick={() => { despachar({ tipo: 'recontar', prateleira, ean: l.produto.ean }); setVendoResultado(false); setVisor({ texto: `Bipe de novo: ${l.produto.nome}.` }) }}>Contar de novo</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {r.foraDoLugar.map((p) => <p key={p.ean} className="perdido"><b>{p.nome}</b> estava aqui, mas é da {p.prateleira}. Leve de volta antes de contar lá.</p>)}
        {r.certos.length > 0 && <p>{r.certos.length === 1 ? 'Bateu' : 'Bateram'}: {r.certos.map((l) => l.produto.nome).join(', ')}.</p>}
        <div className="acoes">
          <button className="botao vermelho" onClick={() => {
            despachar({ tipo: 'acertar', prateleira, ajustes: r.diferentes.map((l) => movimento(l.produto.ean, 'ajuste', l.diferenca)) })
            setVendoResultado(false)
            setVisor({ texto: `Pronto. A ${prateleira} está certa no sistema.` })
          }}>{r.diferentes.length ? 'Acertar o sistema' : 'Fechar a contagem'}</button>
          <button className="botao" onClick={() => setVendoResultado(false)}>Voltar a contar</button>
        </div>
      </main>
    )
  }

  return (
    <main className="contar">
      <div className="largura palco">
        <div className="loja">
          <h1>Conte a prateleira e veja se bate com o sistema</h1>
          <p>Bipe um produto de cada vez. No fim eu mostro o que falta e o que sobra.</p>
          {escolha}
          <Gondola prateleira={prateleira} produtos={produtos} movimentos={movimentos} bipados={bipados} aoTocar={(u) => bipar(u.ean, u.id)} />
        </div>
        <aside className="coletor" aria-label="Coletor">
          <div className="visor" data-ruim={visor?.ruim}>
            <p className="total" key={doLugar.length}>{doLugar.length}</p>
            <p>{doLugar.length === 1 ? 'item contado' : 'itens contados'}</p>
            <p className="ultimo" role="status">{visor?.texto ?? 'Toque em um produto da prateleira ou leia um código.'}</p>
          </div>
          <Entrada aoLer={bipar} aoErrar={(motivo) => avisar(motivo, true)} />
          <div className="fim">
            <button className="simples" disabled={!bipados.length} onClick={() => { despachar({ tipo: 'desfazer', prateleira }); setVisor({ texto: 'Tirei o último.' }) }}>Desfazer</button>
            <button className="botao amarelo" disabled={!bipados.length} onClick={() => { setVendoResultado(true); window.scrollTo(0, 0) }}>Terminei de contar</button>
          </div>
        </aside>
      </div>
    </main>
  )
}
