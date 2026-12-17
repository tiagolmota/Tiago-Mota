import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type RichSegment = { readonly kind: 'text' | 'strong' | 'code'; readonly value: string };

/**
 * Splits `**bold**` and `` `code` `` markup into segments.
 * Output is rendered through Angular interpolation, so it can never inject HTML.
 */
export function parseRichText(source: string): RichSegment[] {
  const segments: RichSegment[] = [];
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) segments.push({ kind: 'text', value: source.slice(last, index) });
    segments.push(
      match[1] !== undefined
        ? { kind: 'strong', value: match[1] }
        : { kind: 'code', value: match[2] ?? '' },
    );
    last = index + match[0].length;
  }
  if (last < source.length) segments.push({ kind: 'text', value: source.slice(last) });
  return segments;
}

@Component({
  selector: 'app-rich-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (seg of segments(); track $index) {@switch (seg.kind) {@case ('strong') {<strong class="font-semibold text-gray-100">{{ seg.value }}</strong>}@case ('code') {<code class="rounded bg-zinc-800 px-1 py-0.5 font-mono text-[0.9em] text-gray-200">{{ seg.value }}</code>}@default {{{ seg.value }}}}}`,
})
export class RichTextComponent {
  readonly text = input.required<string>();
  protected readonly segments = computed(() => parseRichText(this.text()));
}
