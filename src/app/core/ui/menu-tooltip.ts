import { Directive, ElementRef, inject, input } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';

/** Enables the sidebar tooltip only when it adds information: collapsed menu or truncated label. */
@Directive({
  selector: '[appMenuTooltip]',
})
export class MenuTooltip {
  readonly alwaysShow = input(false, { alias: 'appMenuTooltip' });
  private readonly tooltip = inject(MatTooltip, { self: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // Capture runs before the tooltip's own listeners, so the decision is made before it opens.
    for (const type of ['mouseenter', 'focus']) {
      this.host.addEventListener(type, () => this.update(), true);
    }
  }

  private update(): void {
    const label = this.host.querySelector<HTMLElement>('.menu-label');
    const truncated = !!label && label.scrollWidth > label.clientWidth;
    this.tooltip.disabled = !(this.alwaysShow() || truncated);
  }
}
