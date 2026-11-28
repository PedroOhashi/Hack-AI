import L from 'leaflet'
import { corCategoria, iconesTipo } from '../../utils'
import type { Ocorrencia } from '../../services'

// Pino estilo Waze: círculo branco com ícone colorido e sombra leve.
export function iconeAlerta(o: Ocorrencia) {
  const cor = o.tipo === 'assalto_em_andamento' ? '#C8553D' : corCategoria[o.categoria]
  const pulse = o.tipo === 'assalto_em_andamento' ? 'pin-pulse' : ''
  return L.divIcon({
    className: '',
    html: `<div class="pin-alerta ${pulse}" style="background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25);width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2.5px solid ${cor};font-size:15px">${iconesTipo[o.tipo] ?? '📍'}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  })
}

export function iconeCluster(n: number, cor = '#3A8E8C') {
  return L.divIcon({
    className: '',
    html: `<div style="background:${cor};color:#fff;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;box-shadow:0 1px 4px rgba(0,0,0,.3);border:3px solid #fff">${n}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  })
}

export function iconeUsuario() {
  return L.divIcon({
    className: '',
    html: `<div class="usuario-dot"><div class="usuario-dot-nucleo"></div><div class="usuario-dot-pulso"></div></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

export function iconeAmigo(iniciais: string, cor: string, selo: string) {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:38px;height:38px"><div style="width:38px;height:38px;border-radius:50%;background:${cor};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;border:3px solid ${cor === '#9AA0A4' ? '#fff' : '#fff'};box-shadow:0 1px 4px rgba(0,0,0,.3)">${iniciais}</div>${selo ? `<div style="position:absolute;bottom:-3px;right:-3px;background:#fff;border-radius:50%;width:16px;height:16px;display:flex;align-items:center;justify-content:center;font-size:10px;box-shadow:0 1px 2px rgba(0,0,0,.2)">${selo}</div>` : ''}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  })
}
