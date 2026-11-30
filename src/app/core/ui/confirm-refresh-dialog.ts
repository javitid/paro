import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { I18nService } from '../i18n/i18n.service';

@Component({
  selector: 'app-confirm-refresh-dialog',
  imports: [MatButtonModule, MatDialogModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ i18n.translate('header.refreshConfirmTitle') }}</h2>
    <mat-dialog-content>{{ i18n.translate(data?.messageKey ?? 'header.refreshConfirmMessage') }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">{{ i18n.translate('header.cancel') }}</button>
      <button mat-flat-button [mat-dialog-close]="true" cdkFocusInitial>
        {{ i18n.translate('header.refreshConfirm') }}
      </button>
    </mat-dialog-actions>
  `,
})
export class ConfirmRefreshDialog {
  protected readonly i18n = inject(I18nService);
  protected readonly data = inject<{ messageKey?: string } | null>(MAT_DIALOG_DATA, { optional: true });
}
