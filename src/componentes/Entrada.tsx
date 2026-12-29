import { useEffect, useEffectEvent, useState, type FormEvent } from 'react'
import { lerCodigo } from '../dominio/ean'
import { Camera } from './Camera'

/** As três formas de ler: câmera, leitor USB (que digita como um teclado) e o número digitado. */
export function Entrada({ aoLer, aoErrar }: { aoLer: (ean: string) => void; aoErrar: (motivo: string) => void }) {
  const [texto, setTexto] = useState('')
  const [camera, setCamera] = useState(false)

  function receber(codigo: string) {
    const lido = lerCodigo(codigo)
    if ('erro' in lido) return aoErrar(lido.erro)
    aoLer(lido.ean)
  }
  const receberDoLeitor = useEffectEvent(receber)

  useEffect(() => {
    let digitos = ''
    let antes = 0
    function tecla(e: KeyboardEvent) {
      if ((e.target as HTMLElement).closest?.('input, select')) return
      // O leitor digita muito mais rápido que uma pessoa. Uma pausa longa começa outro código.
      if (e.timeStamp - antes > 100) digitos = ''
      antes = e.timeStamp
      if (/^\d$/.test(e.key)) digitos += e.key
      else if (e.key === 'Enter' && digitos.length >= 8) {
        // O Enter do leitor não pode apertar o botão que estava em foco.
        e.preventDefault()
        receberDoLeitor(digitos)
        digitos = ''
      }
    }
    document.addEventListener('keydown', tecla, true)
    return () => document.removeEventListener('keydown', tecla, true)
  }, [])

  function enviar(e: FormEvent) {
    e.preventDefault()
    receber(texto)
    setTexto('')
  }

  return (
    <div className="entrada">
      {camera && <><Camera aoLer={receber} /><p className="dica">Para contar outro igual, tire da frente da câmera e mostre de novo.</p></>}
      <button className="botao vermelho" aria-pressed={camera} onClick={() => setCamera(!camera)}>{camera ? 'Desligar câmera' : 'Ler com a câmera'}</button>
      <form onSubmit={enviar}>
        <input aria-label="Código de barras" placeholder="Digite o código" inputMode="numeric" autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="botao">Ler</button>
      </form>
    </div>
  )
}
