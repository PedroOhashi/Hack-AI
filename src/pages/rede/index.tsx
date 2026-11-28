import { useSearchParams } from 'react-router-dom'
import { Header } from '../../components/Header'
import MapaView from './MapaView'
import ComunidadeView from './ComunidadeView'
import NoticiasView from './NoticiasView'

const visoes = [
  ['mapa', 'Mapa'],
  ['comunidade', 'Comunidade'],
  ['noticias', 'Notícias'],
] as const

export default function Rede() {
  const [params, setParams] = useSearchParams()
  const visao = (params.get('visao') ?? 'mapa') as (typeof visoes)[number][0]

  return (
    <div className="flex flex-col min-h-full">
      <Header titulo="Rede" />
      <div className="px-4 pb-3">
        <div className="bg-surface-muted rounded-full p-1 flex">
          {visoes.map(([v, rotulo]) => (
            <button
              key={v}
              onClick={() => setParams((p) => { p.set('visao', v); return p }, { replace: true })}
              className={`flex-1 py-2 rounded-full text-sm font-medium transition-colors min-h-[40px] ${
                visao === v ? 'bg-surface text-text shadow-card' : 'text-text-muted'
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1">
        {visao === 'mapa' && <MapaView />}
        {visao === 'comunidade' && <ComunidadeView />}
        {visao === 'noticias' && <NoticiasView />}
      </div>
    </div>
  )
}
