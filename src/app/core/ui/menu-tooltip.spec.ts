import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MenuTooltip } from './menu-tooltip';

@Component({
  imports: [MatTooltipModule, MenuTooltip],
  template: `<a matTooltip="Full label" [appMenuTooltip]="collapsed()"><span class="menu-label">Label</span></a>`,
})
class Host {
  readonly collapsed = signal(false);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const link = fixture.debugElement.query(By.directive(MatTooltip));
  return { fixture, link, tooltip: link.injector.get(MatTooltip) };
}

function setWidths(link: HTMLElement, scrollWidth: number, clientWidth: number) {
  const label = link.querySelector('.menu-label') as HTMLElement;
  Object.defineProperty(label, 'scrollWidth', { value: scrollWidth, configurable: true });
  Object.defineProperty(label, 'clientWidth', { value: clientWidth, configurable: true });
}

describe('MenuTooltip', () => {
  it('enables the tooltip only when the label is truncated', () => {
    const { link, tooltip } = setup();

    setWidths(link.nativeElement, 100, 100);
    link.nativeElement.dispatchEvent(new Event('mouseenter'));
    expect(tooltip.disabled).toBe(true);

    setWidths(link.nativeElement, 180, 100);
    link.nativeElement.dispatchEvent(new Event('mouseenter'));
    expect(tooltip.disabled).toBe(false);
  });

  it('always enables the tooltip when the menu is collapsed', () => {
    const { fixture, link, tooltip } = setup();
    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();

    setWidths(link.nativeElement, 100, 100);
    link.nativeElement.dispatchEvent(new Event('mouseenter'));
    expect(tooltip.disabled).toBe(false);
  });
});
