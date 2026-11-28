import bairrosJson from '../data/bairros.json';
import ocorrenciasJson from '../data/ocorrencias.json';
import areasEscurasJson from '../data/areas-escuras.json';
import usuariosJson from '../data/usuarios-comunidade.json';
import noticiasJson from '../data/noticias.json';
import usuarioJson from '../data/usuario.json';
import rotinaJson from '../data/rotina.json';
import rotasJson from '../data/rotas.json';
import appsJson from '../data/apps-conectaveis.json';
import alertasJson from '../data/alertas.json';
import amigosJson from '../data/amigos.json';
import chatJson from '../data/chat-respostas.json';
export const bairros = bairrosJson;
export const rotina = rotinaJson;
export const usuarioBase = usuarioJson;
const atraso = (min = 300, max = 600) => new Promise((r) => setTimeout(r, min + Math.random() * (max - min)));
const comAtraso = async (dados) => {
    await atraso();
    return dados;
};
// Funções que simulam uma API — depois podem ser trocadas por chamadas reais.
export const getBairros = () => comAtraso(bairros);
export const getBairro = (id) => comAtraso(bairros.find((b) => b.id === id));
export const getOcorrencias = () => comAtraso(ocorrenciasJson);
export const getOcorrenciasAtivas = () => comAtraso(ocorrenciasJson.filter((o) => o.status === 'ativo'));
export const getAreasEscuras = () => comAtraso(areasEscurasJson);
export const getUsuariosComunidade = () => comAtraso(usuariosJson);
export const getNoticias = (bairroId) => comAtraso(bairroId
    ? noticiasJson.filter((n) => n.bairroId === bairroId)
    : noticiasJson);
export const getRotina = () => comAtraso(rotinaJson);
export const getRotas = () => comAtraso(rotasJson);
export const getAppsConectaveis = () => comAtraso(appsJson);
export const getAlertas = () => comAtraso(alertasJson);
export const getAmigos = () => comAtraso(amigosJson);
export const getRespostasChat = () => comAtraso(chatJson);
