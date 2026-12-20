import { formatSelfCheck, selfCheckConflict, type SelfCheck } from '../../../domain/learning/selfCheck'
import type { RubricState } from '../../../domain/progress/progress'

/** A hint under the written draft; once every criterion is rated met it also says when the draft disagrees. Never blocks saving. */
export function SelfCheckLine({ check, ratings = [] }: { check: SelfCheck; ratings?: readonly RubricState[] }) {
  const conflict = selfCheckConflict(check, ratings)
  return (
    <>
      <p data-testid="self-check" className="mt-1 text-xs font-semibold text-cyan-200">{formatSelfCheck(check)}</p>
      {conflict && <p role="status" className="mt-1 rounded-lg bg-amber-500/10 p-2 text-sm text-amber-200">{conflict}</p>}
    </>
  )
}
