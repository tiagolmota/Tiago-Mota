import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  isDevMode,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SECURITY_TOPICS } from './data/security-topics';
import { SecurityTopic } from './models/security-topic';
import { IconComponent } from './shared/icon.component';
import { PracticeCardComponent } from './shared/practice-card.component';
import { RichTextComponent } from './shared/rich-text';

const VALID_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Fails fast in development if topic ids are duplicated or not URL-fragment safe. */
function assertValidTopics(topics: readonly SecurityTopic[]): void {
  const seen = new Set<string>();
  for (const { id } of topics) {
    if (!VALID_ID.test(id)) throw new Error(`Topic id "${id}" must match ${VALID_ID}`);
    if (seen.has(id)) throw new Error(`Duplicate topic id "${id}"`);
    seen.add(id);
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, PracticeCardComponent, RichTextComponent],
})
export class AppComponent {
  private readonly document = inject(DOCUMENT);
  private readonly sections = viewChildren<ElementRef<HTMLElement>>('topicSection');

  /** Static content: a plain array, not a signal — it never changes at runtime. */
  protected readonly topics = SECURITY_TOPICS;
  protected readonly selectedTopicId = signal<string>(this.initialTopicId());
  protected readonly currentYear = new Date().getFullYear();

  constructor() {
    if (isDevMode()) assertValidTopics(this.topics);

    const win = this.document.defaultView;
    const supportsObserver = !!win && 'IntersectionObserver' in win;

    // Fade-in on first appearance.
    const reveal = supportsObserver
      ? new IntersectionObserver(
          (entries, obs) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.1 },
        )
      : undefined;

    // Scroll-spy: highlight the topic currently in the reading zone.
    const spy = supportsObserver
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) this.selectedTopicId.set(entry.target.id);
            }
          },
          { rootMargin: '-20% 0px -70% 0px' },
        )
      : undefined;

    // Re-runs whenever the rendered sections change, so dynamic topic lists stay observed.
    let didInitialScroll = false;
    effect(() => {
      const elements = this.sections().map((ref) => ref.nativeElement);
      for (const el of elements) {
        if (reveal && spy) {
          reveal.observe(el);
          spy.observe(el);
        } else {
          el.classList.add('is-visible'); // No observer support: never leave content hidden.
        }
      }
      // Honour a deep link (#topic-id) once the sections exist.
      const initial = untracked(this.selectedTopicId);
      if (!didInitialScroll && elements.length && initial !== this.topics[0]?.id) {
        didInitialScroll = true;
        this.findSection(initial)?.scrollIntoView({ block: 'start' });
      }
    });

    inject(DestroyRef).onDestroy(() => {
      reveal?.disconnect();
      spy?.disconnect();
    });
  }

  protected selectTopic(event: Event, id: string): void {
    event.preventDefault();
    const target = this.findSection(id);
    if (!target) return;

    this.selectedTopicId.set(id);
    target.classList.add('is-visible');
    const reduceMotion = this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
    // Shareable deep link without adding a history entry per click.
    this.document.defaultView?.history.replaceState(null, '', `#${id}`);
  }

  private findSection(id: string): HTMLElement | undefined {
    return this.sections().find((ref) => ref.nativeElement.id === id)?.nativeElement;
  }

  private initialTopicId(): string {
    const fromHash = decodeURIComponent(this.document.location?.hash.slice(1) ?? '');
    return this.topics.some((t) => t.id === fromHash) ? fromHash : (this.topics[0]?.id ?? '');
  }
}
