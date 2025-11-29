import {
  Component,
  Input,
  Signal,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ViewChild } from '@angular/core';
import { BudgetRecord } from '@app/model/finance/planning/budgets';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BudgetTableComponent {
  /**
   * Parent passes a signal shaped like:
   * { overview: BudgetRecord[], budgets: any[] }
   */
  @Input({ required: true })
  budgets!: Signal<{ overview: BudgetRecord[]; budgets: any[] }>;

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort!: MatSort;

  /** Angular Material table data source */
  dataSource = new MatTableDataSource<any>([]);

  /**
   * When the parent signal changes, recompute the rows
   * and update the Material Table accordingly.
   */
  rows = computed(() => {
    const value = this.budgets(); // get latest signal snapshot

    if (!value) return [];

    // we only render "budgets" (not the "overview")
    const tableRows = value.budgets ?? [];

    // update table data
    this.dataSource.data = tableRows;

    // attach UI controls
    if (this.paginator) this.dataSource.paginator = this.paginator;
    if (this.sort) this.dataSource.sort = this.sort;

    return tableRows;
  });

  /** Visible table columns */
  displayedColumns: string[] = [
    'name',
    'status',
    'startYear',
    'duration',
    'actions',
  ];

  /** Keep original logic */
  translateStatus(status: number) {
    return status === 1 ? 'active' : 'draft';
  }
}
