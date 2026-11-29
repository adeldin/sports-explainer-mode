import { useCallback, useState } from 'react';
import T, { TProps } from './T';

// "Show more" for long text (Anthony, 2026-11-29: the play and its explanation were "massive
// paragraphs"). A text is cut to a few lines with "…" and a "Show more" link under it shows the
// rest; nothing is ever unreachable, which was the fault when the play was simply cut.
//
// The link only appears when something really is cut. To know that, each text gets an invisible
// twin (LineCounter) laid out at the same width with no limit, which reports how many lines the
// whole text needs.
//
//   const more = useSeeMore(playKey, { head: 3, body: 4 });
//   <View>
//     <T numberOfLines={more.lines('head')}>{headline}</T>
//     <LineCounter text={headline} onCount={more.counter('head')} />
//   </View>
//   {more.overflow && <TextLink label={more.open ? S.showLess : S.showMore} onPress={more.toggle} />}

/** The invisible twin. Put it in the same View as the visible text, with the same variant, weight
 *  and style, so it wraps at the same width. */
export function LineCounter({ text, onCount, style, ...rest }: { text: string; onCount: (n: number) => void } & Omit<TProps, 'children' | 'numberOfLines'>) {
  return (
    <T
      {...rest}
      style={[style, { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 }]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onTextLayout={e => onCount(e.nativeEvent.lines.length)}>
      {text}
    </T>
  );
}

/** `resetKey` names what is being read (the play): a new one folds the text again. */
export function useSeeMore<K extends string>(resetKey: string, limits: Record<K, number>) {
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [counts, setCounts] = useState<{ key: string; n: Partial<Record<K, number>> }>({ key: resetKey, n: {} });
  const open = openFor === resetKey;
  const n: Partial<Record<K, number>> = counts.key === resetKey ? counts.n : {};
  const counter = useCallback((id: K) => (lines: number) => {
    setCounts(c => {
      const cur: Partial<Record<K, number>> = c.key === resetKey ? c.n : {};
      return cur[id] === lines && c.key === resetKey ? c : { key: resetKey, n: { ...cur, [id]: lines } };
    });
  }, [resetKey]);
  const overflow = (Object.keys(limits) as K[]).some(id => (n[id] ?? 0) > limits[id]);
  return {
    open,
    overflow,
    toggle: () => setOpenFor(open ? null : resetKey),
    /** The numberOfLines for one text: its limit while folded, none while open. */
    lines: (id: K): number | undefined => (open ? undefined : limits[id]),
    counter,
  };
}
