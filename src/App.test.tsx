import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { App } from './App'

window.scrollTo = () => {}
Element.prototype.scrollIntoView = () => {}
const produto = (nome: RegExp) => screen.getAllByRole('button', { name: nome })
const visor = () => screen.getByRole('status').textContent

async function biparTudo() {
  for (const u of screen.getAllByRole('button', { name: /^Bipar/ })) await userEvent.click(u)
}

it('conta a prateleira, mostra as diferenças e acerta o sistema', async () => {
  render(<App />)
  await biparTudo()
  await userEvent.click(screen.getByRole('button', { name: 'Terminei de contar' }))
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Faltam 3 itens e sobra 1 na Papelaria')
  expect(within(screen.getByRole('row', { name: /Fita adesiva/ })).getByText('falta 2')).toBeInTheDocument()
  expect(screen.getByText(/estava aqui, mas é da Cozinha/)).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Acertar o sistema' }))
  await biparTudo()
  await userEvent.click(screen.getByRole('button', { name: 'Terminei de contar' }))
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bateu tudo na Papelaria')
})

it('recontar zera só aquele produto', async () => {
  render(<App />)
  await biparTudo()
  await userEvent.click(screen.getByRole('button', { name: 'Terminei de contar' }))
  await userEvent.click(within(screen.getByRole('row', { name: /Caderno/ })).getByRole('button', { name: 'Contar de novo' }))
  expect(produto(/^Bipar Caderno/).every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true)
  expect(produto(/^Bipar Cola/).every((b) => b.getAttribute('aria-pressed') === 'true')).toBe(true)
})

it('a contagem continua depois de recarregar', async () => {
  const { unmount } = render(<App />)
  await userEvent.click(produto(/^Bipar Caderno/)[0]!)
  unmount()
  render(<App />)
  expect(produto(/^Bipar Caderno/)[0]).toHaveAttribute('aria-pressed', 'true')
})

it('avisa quando o código digitado está errado', async () => {
  render(<App />)
  await userEvent.type(screen.getByLabelText('Código de barras'), '4006381333932{Enter}')
  expect(visor()).toContain('O último número não confere')
})

it('leitor USB funciona sem clicar em campo nenhum e não aperta o botão em foco', async () => {
  render(<App />)
  screen.getByRole('button', { name: 'Estoque' }).focus()
  for (const key of [...'4006381333931', 'Enter']) fireEvent.keyDown(document.activeElement!, { key })
  expect(visor()).toContain('Não conheço o código 4006381333931')
})

it('cadastra um código novo e já deixa contar', async () => {
  render(<App />)
  await userEvent.type(screen.getByLabelText('Código de barras'), '4006381333931{Enter}')
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Faltou o nome')
  await userEvent.type(screen.getByLabelText('Nome'), 'Marca-texto')
  await userEvent.clear(screen.getByLabelText('Preço'))
  await userEvent.type(screen.getByLabelText('Preço'), '4,50')
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  await userEvent.type(screen.getByLabelText('Código de barras'), '4006381333931{Enter}')
  expect(visor()).toBe('Marca-texto, 1')
})

it('não deixa sair mais do que tem', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: 'Estoque' }))
  const quantidade = screen.getByLabelText('Quantidade')
  await userEvent.clear(quantidade)
  await userEvent.type(quantidade, '7')
  await userEvent.click(screen.getByRole('button', { name: 'Saiu' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Só tem 6')
  await userEvent.click(screen.getByRole('button', { name: 'Entrou' }))
  expect(screen.getByRole('region', { name: 'Caderno 96 folhas' })).toHaveTextContent('13 no sistema')
})
