import { Home, Map, MessageCircle, Users, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const abas = [
  { para: '/inicio', rotulo: 'Início', icone: Home },
  { para: '/rede', rotulo: 'Mapa', icone: Map },
  { para: '/chat', rotulo: 'Chat', icone: MessageCircle, central: true },
  { para: '/amigos', rotulo: 'Amigos', icone: Users },
  { para: '/perfil', rotulo: 'Perfil', icone: User },
]

export function BottomNav() {
  return (
    <nav className="sticky bottom-0 z-40 bg-surface border-t border-surface-muted">
      <div className="flex items-end justify-around px-2 pb-4 pt-1">
        {abas.map(({ para, rotulo, icone: Icone, central }) =>
          central ? (
            <NavLink
              key={para}
              to={para}
              aria-label={rotulo}
              className={({ isActive }) =>
                `-mt-7 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                  isActive ? 'bg-primary-dark text-white' : 'bg-primary text-white'
                }`
              }
            >
              <Icone size={26} />
            </NavLink>
          ) : (
            <NavLink
              key={para}
              to={para}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-2 min-w-[56px] min-h-[44px] rounded-xl transition-colors ${
                  isActive ? 'text-primary' : 'text-text-muted'
                }`
              }
            >
              <Icone size={22} />
              <span className="text-[11px] font-medium">{rotulo}</span>
            </NavLink>
          )
        )}
      </div>
    </nav>
  )
}
