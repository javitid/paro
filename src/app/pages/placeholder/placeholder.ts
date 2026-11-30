import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  imports: [],
  selector: 'app-placeholder',
  styleUrl: './placeholder.scss',
  templateUrl: './placeholder.html',
})
export class Placeholder {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(I18nService);
  protected readonly titleKey = toSignal(
    this.route.data.pipe(map((data) => data['titleKey'] as string)),
    { initialValue: 'menu.dashboard' },
  );
  protected readonly descriptionKey = toSignal(
    this.route.data.pipe(map((data) => data['descriptionKey'] as string)),
    { initialValue: 'placeholder.activityDescription' },
  );
}
