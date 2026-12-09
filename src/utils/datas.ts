/** Data curta no formato "09/12, 14:32". */
export function formatarData(dataIso: string) {
  if (!dataIso) return '';
  return new Date(dataIso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function minutosDesde(dataIso: string) {
  return Math.floor((Date.now() - new Date(dataIso).getTime()) / 60000);
}

/** Tempo relativo: "agora", "há 5 min", "há 2 h", "há 3 dias" ou a data, se tiver mais de uma semana. */
export function tempoRelativo(dataIso: string) {
  if (!dataIso) return '';
  const minutos = minutosDesde(dataIso);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias < 7) return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
  return formatarData(dataIso);
}
