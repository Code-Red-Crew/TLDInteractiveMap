import { tallyMarks } from '../../utils/tallyMarks';

interface TallyMarksProps {
  filled: number;
  total: number;
  /** Most marks to draw. */
  max: number;
}

/** A row of hand-drawn ticks. Decorative: the text beside it must give the numbers. */
export function TallyMarks({ filled, total, max }: TallyMarksProps) {
  const marks = tallyMarks(filled, total, max);

  return (
    <div className="tally" aria-hidden="true">
      {Array.from({ length: marks.count }, (_, index) => (
        <span key={index} className={index < marks.filled ? 'is-filled' : undefined} />
      ))}
    </div>
  );
}
