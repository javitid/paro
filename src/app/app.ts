import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmRefreshDialog } from './core/ui/confirm-refresh-dialog';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { I18nService, AppLanguage } from './core/i18n/i18n.service';
import { IneService } from './core/ine/ine.service';

@Component({
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatListModule,
    MatMenuModule,
    MatSidenavModule,
    MatToolbarModule,
    MatTooltipModule,
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  protected readonly i18n = inject(I18nService);
  protected readonly ine = inject(IneService);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly isMobile = signal(false);
  protected readonly sidebarCollapsed = signal(false);
  protected readonly pageTitleKey = signal('menu.dashboard');
  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');

  constructor() {
    this.breakpointObserver
      .observe('(max-width: 820px)')
      .subscribe((result) => this.isMobile.set(result.matches));
    this.updatePageTitle(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.updatePageTitle(event.urlAfterRedirects));
  }

  protected confirmRefresh(): void {
    this.dialog
      .open(ConfirmRefreshDialog)
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) this.ine.refresh();
      });
  }

  protected refreshTooltip(): string {
    if (this.ine.refreshFailed()) return this.i18n.translate('header.refreshError');
    const updatedAt = this.ine.updatedAt();
    const label = this.i18n.translate('header.refresh');
    return updatedAt
      ? `${label} · ${this.i18n.translate('header.updatedAt')} ${updatedAt.toLocaleDateString(this.i18n.language())}`
      : label;
  }

  private updatePageTitle(url: string): void {
    if (url.startsWith('/activity')) {
      this.pageTitleKey.set('menu.activity');
    } else if (url.startsWith('/reports')) {
      this.pageTitleKey.set('menu.reports');
    } else if (url.startsWith('/settings')) {
      this.pageTitleKey.set('menu.settings');
    } else if (url.startsWith('/gender-comparison')) {
      this.pageTitleKey.set('menu.gender');
    } else if (url.startsWith('/age-comparison')) {
      this.pageTitleKey.set('menu.age');
    } else if (url.startsWith('/employment-count')) {
      this.pageTitleKey.set('menu.employmentCount');
    } else if (url.startsWith('/sectors')) {
      this.pageTitleKey.set('menu.sectors');
    } else {
      this.pageTitleKey.set('menu.dashboard');
    }
  }

  protected toggleMobileMenu(): void {
    if (this.isMobile()) {
      this.mobileMenuOpen.update((open) => !open);
    } else {
      this.sidebarCollapsed.update((collapsed) => !collapsed);
    }
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected setLanguage(language: AppLanguage): void {
    void this.i18n.setLanguage(language);
  }

  protected toggleSearch(): void {
    this.searchOpen.update((open) => !open);
  }

  protected updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected searchContent(): void {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('.content h1, .content h2, .content p, .content strong, .content span'),
    );
    const match = elements.find((element) =>
      element.textContent?.toLocaleLowerCase().includes(query),
    );
    match?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
