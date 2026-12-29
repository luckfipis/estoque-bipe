import type { Forma } from '../dominio/exemplo'

const claro = '#ffffffcc'
const sombra = '#00000026'

/** Produtos em 60 x 80, todos apoiados na base. */
const FORMAS: Record<Forma, (cor: string) => React.ReactNode> = {
  caderno: (c) => <><rect x="8" y="12" width="44" height="68" rx="3" fill={c} /><rect x="8" y="12" width="8" height="68" rx="3" fill={sombra} /><rect x="22" y="26" width="23" height="14" fill={claro} /></>,
  frasco: (c) => <><path d="M26 10h8v12h-8z" fill={c} /><path d="M20 20h20l6 14v46H14V34z" fill="#fff" /><path d="M14 44h32v24H14z" fill={c} /><path d="M40 20l6 14v46h-7V34z" fill={sombra} /></>,
  caixa: (c) => <><path d="M6 28h48v52H6z" fill={c} /><path d="M6 28l6-8h36l6 8z" fill={c} /><path d="M6 28l6-8h36l6 8z" fill={claro} opacity=".45" /><path d="M13 40h34v18H13z" fill={claro} /><path d="M13 64h22v5H13z" fill={sombra} /></>,
  rolo: (c) => <><circle cx="30" cy="54" r="26" fill={c} /><circle cx="30" cy="54" r="26" fill="none" stroke={sombra} strokeWidth="5" /><circle cx="30" cy="54" r="13" fill="#fff" /><circle cx="30" cy="54" r="9" fill={sombra} /></>,
  caneca: (c) => <><path d="M42 42h6a10 10 0 0 1 0 22h-6" fill="none" stroke={c} strokeWidth="6" /><path d="M8 32h36v40a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill={c} /><path d="M8 32h36v7H8z" fill={claro} opacity=".5" /></>,
  pote: (c) => <><path d="M8 42h44l-4 38H12z" fill="#ffffffd9" /><path d="M10 58h40l-2 22H12z" fill={claro} /><path d="M5 34h50v9H5z" fill={c} /><path d="M12 43l2 37h-2L8 43z" fill={sombra} /></>,
  garrafa: (c) => <><path d="M22 2h16v14H22z" fill="#d8dedc" /><path d="M18 16h24l4 10v50a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V26z" fill={c} /><path d="M14 58h32v7H14z" fill={claro} /><path d="M40 16h2l4 10v50a4 4 0 0 1-4 4h-4z" fill={sombra} /></>,
  spray: (c) => <><path d="M16 8h24l4 7H30v11h-8V15h-6z" fill="#e8483f" /><path d="M20 26h16l10 16v38H12V42z" fill={c} opacity=".8" /><path d="M12 50h34v18H12z" fill={claro} /></>,
  bloco: (c) => <><path d="M4 50h52v30H4z" fill={c} /><path d="M4 50l7-9h42l3 9z" fill={c} /><path d="M4 50l7-9h42l3 9z" fill={claro} opacity=".45" /><path d="M14 59h32v11H14z" fill={claro} /></>,
}

export function Desenho({ forma, cor }: { forma: Forma; cor: string }) {
  return <svg className="desenho" viewBox="0 0 60 80" aria-hidden="true">{FORMAS[forma](cor)}</svg>
}
