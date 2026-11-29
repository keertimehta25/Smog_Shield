/** Composes every result section for one plan response. */

import type { PlanResponse } from '../../../shared/schemas';
import { AirCard } from './AirCard';
import { ChatSection } from './ChatSection';
import { ForecastSection } from './ForecastSection';
import { ImpactSection } from './ImpactSection';
import { PlanSections } from './PlanSections';

interface ResultsProps {
  result: PlanResponse;
  ask: (question: string) => Promise<string | null>;
  onError: (message: string) => void;
}

/** The sections a visitor can jump to, as [heading id, label]. Ids match the headings built by `Section`. */
const JUMP_LINKS: Array<[string, string]> = [
  ['h-air', 'Air today'],
  ['h-best-time-to-go-out', 'Best time to go out'],
  ['h-your-daily-low-emission-routine', 'Routine'],
  ['h-indoor-air-quality-hacks', 'Indoor air'],
  ['h-sustainable-alternatives', 'Alternatives'],
  ['h-the-direct-impact-of-your-choices', 'Impact'],
  ['h-ask-a-follow-up-question', 'Ask a question'],
];

/** Lets keyboard and screen-reader users skip between result sections instead of tabbing through every item. */
function JumpNav() {
  return (
    <nav aria-label="Jump to a result section" className="jump-nav">
      <ul>
        {JUMP_LINKS.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** All result sections for one plan response, plus the medical disclaimer. */
export function Results({ result, ask, onError }: ResultsProps) {
  return (
    <>
      <JumpNav />
      <AirCard result={result} />
      <ForecastSection result={result} />
      <PlanSections plan={result.plan} />
      <ImpactSection result={result} />
      <ChatSection ask={ask} onError={onError} />
      <p className="hint disclaimer">
        This tool gives general guidance, not medical advice. If you or a family member has trouble breathing, chest pain or severe
        symptoms, contact a doctor or emergency services.
      </p>
    </>
  );
}
