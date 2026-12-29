import type { Bipado, Movimento, Prateleira, Produto } from '../dominio/estoque'
import { aparencia, naPrateleira, PERDIDA, type Unidade } from '../dominio/exemplo'
import { CodigoDeBarras } from './CodigoDeBarras'
import { Desenho } from './Desenho'

interface Props {
  prateleira: Prateleira
  produtos: Produto[]
  movimentos: Movimento[]
  bipados: Bipado[]
  aoTocar: (unidade: Unidade) => void
}

/** A prateleira de exemplo. Cada unidade é um botão, como se fosse o produto na mão. */
export function Gondola({ prateleira, produtos, movimentos, bipados, aoTocar }: Props) {
  const marcadas = new Set(bipados.map((b) => b.unidade))
  const daqui = produtos.filter((p) => p.prateleira === prateleira && aparencia(p.ean))

  const unidade = (u: Unidade, nome: string, i: number) => {
    const { forma, cor } = aparencia(u.ean)!
    const bipada = marcadas.has(u.id)
    return (
      <button key={u.id} className="unidade" data-bipada={bipada} aria-pressed={bipada} aria-label={`Bipar ${nome}, unidade ${i}`} onClick={() => aoTocar(u)}>
        <Desenho forma={forma} cor={cor} />
      </button>
    )
  }

  return (
    <div className="gondola">
      {daqui.map((p, i) => (
        <div className="vao" key={p.ean}>
          <div className="unidades">
            {naPrateleira(p, movimentos).map((u, n) => unidade(u, p.nome, n + 1))}
            {i === 3 && PERDIDA.prateleira === prateleira && unidade(PERDIDA, produtos.find((q) => q.ean === PERDIDA.ean)!.nome, 1)}
          </div>
          <div className="trilho">
            <div className="placa">
              <b>{p.nome}</b>
              <CodigoDeBarras ean={p.ean} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
