import { inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslateService } from '@ngx-translate/core';

/** Paginator texts from the app's translation files, updated when the language changes. */
@Injectable()
export class TranslatedPaginatorIntl extends MatPaginatorIntl {
  private translate = inject(TranslateService);

  constructor() {
    super();
    // stream() emits once the language file is loaded and again on every language change.
    this.translate
      .stream('stock.paginator')
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updateLabels());
  }

  private updateLabels(): void {
    this.itemsPerPageLabel = this.translate.instant('stock.paginator.items_per_page');
    this.nextPageLabel = this.translate.instant('stock.paginator.next');
    this.previousPageLabel = this.translate.instant('stock.paginator.previous');
    this.changes.next();
  }

  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    const start = length === 0 ? 0 : page * pageSize + 1;
    const end = Math.min((page + 1) * pageSize, length);
    return this.translate.instant('stock.paginator.range', { start, end, total: length });
  };
}
