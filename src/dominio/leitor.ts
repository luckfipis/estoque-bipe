/**
 * A câmera vê o mesmo código muitas vezes por segundo, mas aquilo é um produto só.
 * Para contar outro igual, o código precisa sair da frente da câmera por um instante.
 */
export function criarFiltro(ausencia = 700) {
  let ultimo = ''
  let vistoEm = -Infinity
  return (codigo: string, agora: number) => {
    const novo = codigo !== ultimo || agora - vistoEm > ausencia
    ultimo = codigo
    vistoEm = agora
    return novo
  }
}
