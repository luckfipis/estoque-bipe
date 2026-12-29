# Bipe: contagem de estoque com código de barras

Bipe os produtos da prateleira com a câmera do celular e veja **o que falta e o que sobra** em relação ao sistema.

[Abrir o site](https://luckfipis.github.io/estoque-bipe/)

![Prateleira de papelaria com os produtos já contados. Ao lado, um coletor com a câmera ligada lendo um código de barras.](docs/contagem.png)

## O problema

Cuidei do estoque de uma loja de roupas por seis anos. Uma hora o número do sistema para de bater com a prateleira, e aí só contando. No papel, dá para esquecer um item, contar outro duas vezes e ainda errar na hora de passar para o computador.

No Bipe você lê item por item. No fim ele mostra só o que está diferente, quanto vale a mercadoria que falta e o que estava na prateleira errada. Se a diferença parecer estranha, dá para contar de novo só aquele produto.

## Como testar

A página abre com uma prateleira de exemplo. Toque nos produtos, como se estivesse bipando cada um.

Para testar a leitura, abra o site no computador, entre em **Estoque** e aponte a câmera do celular para um código da tela. São códigos de barras de verdade, desenhados pelo próprio site. Também dá para:

- ler a embalagem de qualquer produto que você tenha em casa e cadastrar;
- usar um leitor USB, sem clicar em campo nenhum;
- digitar o número.

## Escolhas

- **O saldo não fica guardado.** Ele é a soma das entradas, saídas e ajustes. Se um número parecer errado, o histórico mostra de onde veio.
- **A câmera conta uma vez só.** Ela vê o mesmo código várias vezes por segundo. Para somar outro igual, o produto precisa sair da frente por 0,7 segundo.
- **O número é conferido antes da busca.** O último dígito do código é calculado a partir dos outros, então um número trocado na digitação quase sempre é pego.
- **O leitor é baixado só quando a câmera é ligada.** São quase 1 MB de ZXing em WebAssembly. Usei a biblioteca porque a leitura nativa do navegador não existe em todos.
- **A imagem não sai do aparelho.** A leitura acontece no próprio navegador.

## Limites

Os dados ficam só neste navegador, então duas pessoas não conseguem contar juntas. Para isso faltaria um servidor. O Bipe lê EAN-13, EAN-8 e UPC-A, que são os códigos de produto de loja, e não lê QR Code.

A loja, os produtos e os preços são inventados.

## Como rodar

```bash
npm install
npm run dev
npm test
```

A câmera só funciona em `localhost` ou em endereço com HTTPS. É uma regra dos navegadores.

Feito com React, TypeScript, Vite, ZXing e Vitest. Desenvolvido com ajuda de IA (Claude Code).
