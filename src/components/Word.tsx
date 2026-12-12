import { memo } from 'react';
import type { RefObject } from 'react';

interface Props {
  text: string;
  gap: boolean;
  /** the passage characters from this word that have been typed so far */
  typedPart: string;
  /** index of the caret inside this word, or -1 */
  cur: number;
  curRef: RefObject<HTMLSpanElement>;
}

// Only re-renders when this word's own typed text or caret position changes.
const Word = memo(function Word({ text, gap, typedPart, cur, curRef }: Props) {
  const chars = [];
  for (let k = 0; k < text.length; k++) {
    let cls = '';
    if (k < typedPart.length) cls = typedPart[k] === text[k] ? 'ok' : 'bad';
    else if (k === cur) cls = 'cur';
    chars.push(
      <span key={k} className={cls} ref={k === cur ? curRef : undefined}>
        {text[k]}
      </span>,
    );
  }
  return <span className={gap ? 'gap' : 'word'}>{chars}</span>;
});

export default Word;
