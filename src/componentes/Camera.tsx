import { useEffect, useRef, useState } from 'react'
import { criarFiltro } from '../dominio/leitor'

const FALHAS: Record<string, string> = {
  NotAllowedError: 'O navegador bloqueou a câmera. Libere no cadeado ao lado do endereço e tente de novo.',
  NotFoundError: 'Não achei uma câmera neste aparelho.',
  NotReadableError: 'A câmera está sendo usada por outro programa.',
}

/** O leitor (cerca de 1 MB) só é baixado quando a pessoa liga a câmera. A imagem não sai do aparelho. */
async function criarDetector() {
  const [{ BarcodeDetector, prepareZXingModule }, { default: arquivo }] = await Promise.all([
    import('barcode-detector/ponyfill'),
    import('zxing-wasm/reader/zxing_reader.wasm?url'),
  ])
  prepareZXingModule({ overrides: { locateFile: (nome: string, pasta: string) => (nome.endsWith('.wasm') ? arquivo : pasta + nome) } })
  return new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] })
}

export function Camera({ aoLer }: { aoLer: (codigo: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const ler = useRef(aoLer)
  const [aviso, setAviso] = useState('Ligando a câmera...')
  useEffect(() => {
    ler.current = aoLer
  })

  useEffect(() => {
    let ligada = true
    let espera: ReturnType<typeof setTimeout>
    let imagem: MediaStream | undefined
    const novo = criarFiltro()

    async function ligar() {
      if (!navigator.mediaDevices) return setAviso('Este navegador não libera a câmera aqui. Digite o código ou use um leitor.')
      try {
        const [stream, detector] = await Promise.all([
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }).then((s) => {
            imagem = s
            // A pessoa pode ter desligado enquanto o navegador pedia permissão.
            if (!ligada) s.getTracks().forEach((t) => t.stop())
            return s
          }),
          criarDetector(),
        ])
        if (!ligada) return
        video.current!.srcObject = stream
        await video.current!.play()
        setAviso('')
        const olhar = async () => {
          const [lido] = await detector.detect(video.current!).catch(() => [])
          if (!ligada) return
          if (lido && novo(lido.rawValue, performance.now())) ler.current(lido.rawValue)
          espera = setTimeout(olhar, 90)
        }
        void olhar()
      } catch (erro) {
        imagem?.getTracks().forEach((t) => t.stop())
        if (ligada) setAviso(FALHAS[(erro as Error).name] ?? 'Não consegui ligar o leitor. Confira a internet e tente de novo.')
      }
    }
    void ligar()
    return () => {
      ligada = false
      clearTimeout(espera)
      imagem?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div className="camera">
      <video ref={video} muted playsInline aria-label="Imagem da câmera" />
      {aviso ? <p role="status">{aviso}</p> : <span className="laser" />}
    </div>
  )
}
