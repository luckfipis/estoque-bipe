import { useEffect, useReducer, useState } from 'react'
import { Contar } from './componentes/Contar'
import { Cadastro, Estoque } from './componentes/Estoque'
import { atualizar, carregar, guardar, movimento } from './dominio/dados'
import type { Prateleira } from './dominio/estoque'
import { dadosDeExemplo } from './dominio/exemplo'

export function App() {
  const [dados, despachar] = useReducer(atualizar, undefined, () => carregar(dadosDeExemplo))
  const [tela, setTela] = useState<'contar' | 'estoque'>('contar')
  const [novo, setNovo] = useState<{ ean: string; prateleira: Prateleira }>()
  useEffect(() => guardar(dados), [dados])

  const abrir = (qual: typeof tela) => {
    setTela(qual)
    setNovo(undefined)
  }
  const aoCadastrar = (ean: string, prateleira: Prateleira) => setNovo({ ean, prateleira })

  return (
    <>
      <header>
        <nav className="largura" aria-label="Telas">
          <span className="marca">Bipe</span>
          <button aria-current={tela === 'contar' ? 'page' : undefined} onClick={() => abrir('contar')}>Contar</button>
          <button aria-current={tela === 'estoque' ? 'page' : undefined} onClick={() => abrir('estoque')}>Estoque</button>
        </nav>
      </header>
      {novo ? (
        <Cadastro
          {...novo}
          aoFechar={() => setNovo(undefined)}
          aoSalvar={(produto, quantidade) => {
            despachar({ tipo: 'cadastrar', produto, entrada: quantidade ? movimento(produto.ean, 'entrada', quantidade) : undefined })
            setNovo(undefined)
          }}
        />
      ) : tela === 'contar' ? (
        <Contar dados={dados} despachar={despachar} aoCadastrar={aoCadastrar} />
      ) : (
        <Estoque dados={dados} despachar={despachar} aoCadastrar={aoCadastrar} />
      )}
      <footer className="largura">
        <p>Loja e produtos inventados. Tudo fica só neste navegador, e a imagem da câmera não sai do aparelho.</p>
        <p>
          <button className="simples" onClick={() => { if (confirm('Apagar o que você fez e voltar ao exemplo?')) { despachar({ tipo: 'recomecar', dados: dadosDeExemplo() }); abrir('contar') } }}>Voltar ao exemplo</button>
          <a href="https://github.com/luckfipis/estoque-bipe">Código no GitHub</a>
        </p>
      </footer>
    </>
  )
}
