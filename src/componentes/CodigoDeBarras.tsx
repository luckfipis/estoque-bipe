import { barrasDoEan13 } from '../dominio/ean'

/** Código de verdade: um leitor consegue ler direto da tela. */
export function CodigoDeBarras({ ean }: { ean: string }) {
  if (ean.length !== 13) return null
  const barras = [...barrasDoEan13(ean).matchAll(/1+/g)]
  return (
    <svg className="barras" viewBox="0 0 113 40" preserveAspectRatio="none" role="img" aria-label={`Código de barras ${ean}`} shapeRendering="crispEdges">
      <rect width="113" height="40" fill="#fff" />
      {barras.map((b) => <rect key={b.index} x={b.index + 11} y="3" width={b[0].length} height="34" />)}
    </svg>
  )
}
