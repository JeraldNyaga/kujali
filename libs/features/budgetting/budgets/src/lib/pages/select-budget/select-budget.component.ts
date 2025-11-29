import {
  Component,
  computed,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { toSignal } from '@angular/core/rxjs-interop';

import { Logger } from '@iote/bricks-angular';

import {
  Budget,
  BudgetRecord,
  BudgetStatus,
  OrgBudgetsOverview,
} from '@app/model/finance/planning/budgets';

import {
  BudgetsStore,
  OrgBudgetsStore,
} from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: [
    './select-budget.component.scss',
    '../../components/budget-view-styles.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent {
  /** Stores & services, now injected via `inject()` instead of constructor */
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  /** UI state */
  showFilter = false;

  /** Signals converted from the original observables */
  overview = toSignal<OrgBudgetsOverview | any>(this._orgBudgets$$.get(), {
    initialValue: [] as any,
  });

  sharedBudgets = toSignal<any[]>(this._budgets$$.get(), { initialValue: [] });

  /** Combined, transformed state as a signal (replacement for `allBudgets$`) */
  allBudgets: Signal<{ overview: BudgetRecord[]; budgets: any[] }> = computed(
    () => {
      const overviewRaw = this.overview();
      const budgetsRaw = this.sharedBudgets();

      // Keep original lodash logic
      const flatOverview = __flatMap(overviewRaw) as BudgetRecord[];
      const flatBudgets = __flatMap(budgetsRaw) as any[];

      const trBudgets = flatBudgets.map((budget: any) => ({
        ...budget,
        endYear: budget.startYear + budget.duration - 1,
      }));

      return {
        overview: flatOverview,
        budgets: trBudgets,
      };
    }
  );

  /* ------------------- UI handlers ------------------- */

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // Filtering would be applied on the table datasource in the child
    // using the signal-fed data there.
  }

  fieldsFilter(value: (invoice: any) => boolean) {
    // this.filter$$.next(value);
  }

  toogleFilter(value: boolean) {
    this.showFilter = value;
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false,
    });

    dialog.afterClosed().subscribe(() => {
      // Dialog after action
    });
  }

  /**
   * @TODO - Review and fix
   * Returns true if the budget can be activated
   */
  canPromote(record: BudgetRecord) {
    // Get's set on Budget Read from user privileges and budget status.
    return (record.budget as any).canBeActivated;
  }

  /** Activate budget -> Promote to be used in  */
  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values.
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (record as any).updating = true;

    this._budgets$$.update(toSave).subscribe(() => {
      (record as any).updating = false;
      this._logger.log(
        () =>
          `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`
      );
    });
  }
}
