import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CodePractice } from '../models/security-topic';
import { RichTextComponent } from './rich-text';

const LANGUAGE_LABELS: Record<CodePractice['language'], string> = {
  java: 'Java',
  xml: 'XML',
  plaintext: 'Texto',
};

/** One "bad practice" or "good practice" card with its code sample. */
@Component({
  selector: 'app-practice-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RichTextComponent],
  host: { class: 'block' },
  template: `
    <article class="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
      <div class="p-5">
        <h3 class="flex items-center text-lg font-semibold" [class]="isGood() ? 'text-green-500' : 'text-red-500'">
          <svg xmlns="http://www.w3.org/2000/svg" class="mr-3 h-6 w-6 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            @if (isGood()) {
              <path fill-rule="evenodd" clip-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
            } @else {
              <path fill-rule="evenodd" clip-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
            }
          </svg>
          <span class="sr-only">{{ isGood() ? 'Boa prática:' : 'Má prática:' }}</span>
          <span>{{ practice().title }}</span>
        </h3>
        <p class="mt-2 ml-9 text-sm text-gray-400"><app-rich-text [text]="practice().description" /></p>
      </div>
      <div class="px-5 pb-5">
        <div class="relative rounded-lg bg-black/30">
          <div class="flex items-center justify-between border-b border-zinc-800 px-4 py-2 text-xs text-gray-500">
            <span>{{ languageLabel() }}</span>
            <button type="button" (click)="copy()"
                    class="rounded px-2 py-0.5 hover:bg-zinc-800 hover:text-gray-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">
              {{ copied() ? 'Copiado ✓' : 'Copiar' }}
            </button>
          </div>
          <pre class="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-gray-200" tabindex="0"><code>{{ practice().code }}</code></pre>
        </div>
      </div>
    </article>
  `,
})
export class PracticeCardComponent {
  readonly practice = input.required<CodePractice>();
  readonly kind = input.required<'good' | 'bad'>();

  protected readonly isGood = computed(() => this.kind() === 'good');
  protected readonly languageLabel = computed(() => LANGUAGE_LABELS[this.practice().language]);
  protected readonly copied = signal(false);

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.practice().code);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {
      // Clipboard unavailable (e.g. insecure context): leave the button as-is.
    }
  }
}
