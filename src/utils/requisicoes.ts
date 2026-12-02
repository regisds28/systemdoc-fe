interface ExecutarRequisicaoRecenteParams<TResult> {
  requisicoesAtivasPorEscopo: Record<string, number>;
  escopo: string;
  aoIniciar?: () => void;
  executar: () => Promise<TResult>;
  aoSucesso?: (resultado: TResult) => void | Promise<void>;
  aoErro?: (error: unknown) => void | Promise<void>;
  aoFinalizar?: () => void;
}

export function iniciarRequisicaoRecente(
  requisicoesAtivasPorEscopo: Record<string, number>,
  escopo: string,
): number {
  const proximaRequisicao = (requisicoesAtivasPorEscopo[escopo] || 0) + 1
  requisicoesAtivasPorEscopo[escopo] = proximaRequisicao
  return proximaRequisicao
}

export function isRequisicaoRecenteAtual(
  requisicoesAtivasPorEscopo: Record<string, number>,
  escopo: string,
  requisicaoId: number,
): boolean {
  return requisicoesAtivasPorEscopo[escopo] === requisicaoId
}

export async function executarRequisicaoRecente<TResult>({
  requisicoesAtivasPorEscopo,
  escopo,
  aoIniciar,
  executar,
  aoSucesso,
  aoErro,
  aoFinalizar,
}: ExecutarRequisicaoRecenteParams<TResult>): Promise<boolean> {
  const requisicaoId = iniciarRequisicaoRecente(requisicoesAtivasPorEscopo, escopo)
  aoIniciar?.()

  try {
    const resultado = await executar()
    if (!isRequisicaoRecenteAtual(requisicoesAtivasPorEscopo, escopo, requisicaoId)) {
      return false
    }

    await aoSucesso?.(resultado)
    return true
  } catch (error) {
    if (!isRequisicaoRecenteAtual(requisicoesAtivasPorEscopo, escopo, requisicaoId)) {
      return false
    }

    if (aoErro) {
      await aoErro(error)
      return false
    }

    throw error
  } finally {
    if (isRequisicaoRecenteAtual(requisicoesAtivasPorEscopo, escopo, requisicaoId)) {
      aoFinalizar?.()
    }
  }
}
