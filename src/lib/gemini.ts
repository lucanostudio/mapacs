import type { AIMetadataResult } from '@/types/ai';

export async function indexarDocumentoComIA(
  nomeArquivo: string,
  conteudoTexto: string
): Promise<AIMetadataResult> {
  try {
    const response = await fetch('/api/indexar-documento', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        nome_arquivo: nomeArquivo,
        conteudo_documento: conteudoTexto,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return normalizarRespostaIA(data);
    }
  } catch (backendError) {
    console.info('Backend /api/indexar-documento indisponível, utilizando classificação heurística local.', backendError);
  }

  return simularIndexacaoHeuristica(nomeArquivo, conteudoTexto);
}

function normalizarRespostaIA(parsed: any): AIMetadataResult {
  const statusRaw = String(parsed?.status_sugerido || '').toLowerCase();
  let statusFinal: 'rascunho' | 'aprovado' | 'arquivado' = 'aprovado';
  if (statusRaw.includes('rascunho')) statusFinal = 'rascunho';
  else if (statusRaw.includes('arquiv')) statusFinal = 'arquivado';

  return {
    resumo: parsed.resumo || 'Documento indexado pelo acervo digital corporativo.',
    departamento_sugerido: parsed.departamento_sugerido || 'Coordenação Geral',
    tags_sugeridas: Array.isArray(parsed.tags_sugeridas) && parsed.tags_sugeridas.length > 0
      ? parsed.tags_sugeridas
      : ['documento', 'institucional'],
    ano_publicacao_estimado: Number(parsed.ano_publicacao_estimado) || new Date().getFullYear(),
    status_sugerido: statusFinal,
    confidencial_provavel: Boolean(parsed.confidencial_provavel),
  };
}

function simularIndexacaoHeuristica(nomeArquivo: string, conteudoTexto: string): AIMetadataResult {
  const nomeLower = (nomeArquivo + ' ' + conteudoTexto).toLowerCase();

  let departamento = 'Coordenação RNSMM';
  let tags: string[] = ['antigravity', 'acervo'];
  let confidencial = false;
  let status: 'aprovado' | 'rascunho' | 'arquivado' = 'aprovado';

  if (nomeLower.includes('ata') || nomeLower.includes('diretoria') || nomeLower.includes('reuniao')) {
    departamento = 'Coordenação RNSMM';
    tags.push('governança', 'atas', 'diretoria');
  } else if (nomeLower.includes('contrato') || nomeLower.includes('lgpd') || nomeLower.includes('juridico')) {
    departamento = 'Jurídico & Compliance';
    tags.push('jurídico', 'compliance', 'termos');
    confidencial = true;
  } else if (nomeLower.includes('financeiro') || nomeLower.includes('balanco') || nomeLower.includes('orcamento')) {
    departamento = 'Financeiro & Prestação de Contas';
    tags.push('finanças', 'orçamento', 'prestação de contas');
    confidencial = true;
  } else if (nomeLower.includes('migrante') || nomeLower.includes('refugiado') || nomeLower.includes('acolhida')) {
    departamento = 'Missões & Pastoral';
    tags.push('migração', 'acolhimento', 'direitos humanos', 'pastoral');
  } else if (nomeLower.includes('engenharia') || nomeLower.includes('tecnologia') || nomeLower.includes('sistema')) {
    departamento = 'Engenharia';
    tags.push('tecnologia', 'arquitetura', 'sistemas');
  } else if (nomeLower.includes('manual') || nomeLower.includes('colaborador') || nomeLower.includes('rh')) {
    departamento = 'Recursos Humanos & Cultura';
    tags.push('onboarding', 'recursos humanos', 'cultura');
  } else {
    tags.push('documento', 'institucional');
  }

  if (nomeLower.includes('rascunho') || nomeLower.includes('draft') || nomeLower.includes('minuta')) {
    status = 'rascunho';
  }

  return {
    resumo: `Documento "${nomeArquivo}" indexado para a governança de conhecimento e memória da Antigravity / RNSMM.`,
    departamento_sugerido: departamento,
    tags_sugeridas: Array.from(new Set(tags)),
    ano_publicacao_estimado: new Date().getFullYear(),
    status_sugerido: status,
    confidencial_provavel: confidencial,
  };
}
