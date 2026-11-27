import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Equipment {
  id: string;
  nome: string;
  tipo: string;
  fabricante: string;
  numeroSerie: string;
  cliente: string;
  status: string;
  ultimaManutencao: string;
  proximaManutencao: string;
}

const EQUIPMENT_LIST: Equipment[] = [
  { id: '1', nome: 'Compressor Atlas Copco GA-37', tipo: 'Compressor de Ar', fabricante: 'Atlas Copco', numeroSerie: 'ATC-2021-00847', cliente: 'Comercial Boa Vista Ltda', status: 'Ativo', ultimaManutencao: '15/03/2026', proximaManutencao: '15/09/2026' },
  { id: '2', nome: 'Torno CNC Romi D600', tipo: 'Máquina CNC', fabricante: 'Romi', numeroSerie: 'ROMI-D600-11432', cliente: 'Indústria Metálica Ramos', status: 'Manutenção', ultimaManutencao: '20/05/2026', proximaManutencao: '20/11/2026' },
  { id: '3', nome: 'Câmara Fria Carrier CR-20', tipo: 'Refrigeração', fabricante: 'Carrier', numeroSerie: 'CAR-CR20-75431', cliente: 'Supermercados Estrela', status: 'Ativo', ultimaManutencao: '01/04/2026', proximaManutencao: '01/07/2026' },
  { id: '4', nome: 'Autoclave Cristofoli 75L', tipo: 'Equipamento Médico', fabricante: 'Cristofoli', numeroSerie: 'CRIS-75L-00231', cliente: 'Hospital São Lucas', status: 'Ativo', ultimaManutencao: '10/06/2026', proximaManutencao: '10/12/2026' },
  { id: '5', nome: 'Elevador Hidráulico Fortgold', tipo: 'Elevador', fabricante: 'Fortgold', numeroSerie: 'FGD-EH2T-88123', cliente: 'Auto Peças Dinâmica', status: 'Inativo', ultimaManutencao: '05/01/2026', proximaManutencao: '05/07/2026' },
  { id: '6', nome: 'Ar-condicionado Daikin VRV', tipo: 'Climatização', fabricante: 'Daikin', numeroSerie: 'DAI-VRV-56789', cliente: 'Farmácia Popular Saúde', status: 'Ativo', ultimaManutencao: '12/05/2026', proximaManutencao: '12/11/2026' },
  { id: '7', nome: 'Gerador Stemac 150kVA', tipo: 'Gerador', fabricante: 'Stemac', numeroSerie: 'STM-150-33441', cliente: 'Escola Técnica Federal', status: 'Ativo', ultimaManutencao: '22/04/2026', proximaManutencao: '22/10/2026' },
  { id: '8', nome: 'Escada Rolante KONE S140', tipo: 'Transporte Vertical', fabricante: 'KONE', numeroSerie: 'KONE-S140-99001', cliente: 'Shopping Center Norte', status: 'Manutenção', ultimaManutencao: '18/06/2026', proximaManutencao: '18/09/2026' },
  { id: '9', nome: 'Betoneira CSM 400L', tipo: 'Equipamento de Obra', fabricante: 'CSM', numeroSerie: 'CSM-400L-12345', cliente: 'Construtora Almeida', status: 'Inativo', ultimaManutencao: '30/11/2025', proximaManutencao: '30/05/2026' },
  { id: '10', nome: 'Empilhadeira Toyota 2,5t', tipo: 'Movimentação', fabricante: 'Toyota', numeroSerie: 'TOY-25T-67890', cliente: 'Distribuidora Alfa', status: 'Ativo', ultimaManutencao: '08/06/2026', proximaManutencao: '08/12/2026' },
];

@Component({
  selector: 'app-equipment',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Equipamentos</h1>
          <p class="mt-1 text-sm text-muted">Cadastro e acompanhamento de todos os equipamentos atendidos.</p>
        </div>
        <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> Novo Equipamento
        </button>
      </div>

      <app-card title="Equipamentos Cadastrados" subtitle="Pesquise por nome, fabricante ou número de série" icon="tool" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar equipamento..."
              class="h-9 w-52 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os status</option>
            <option value="Ativo">Ativo</option>
            <option value="Manutenção">Manutenção</option>
            <option value="Inativo">Inativo</option>
          </select>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'equipamento selecionado' : 'equipamentos selecionados' }}
            </span>
            <div class="flex gap-2">
              <button class="rounded-md border border-brand-300 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:text-brand-400 dark:hover:bg-brand-500/20">Exportar</button>
              <button class="rounded-md border border-error-300 bg-white px-2.5 py-1 text-xs font-medium text-error-700 hover:bg-error-50 dark:border-error-500/40 dark:bg-transparent dark:text-error-400 dark:hover:bg-error-500/10">Excluir</button>
            </div>
          </div>
        }

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="w-12 py-3">
                  <input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                </th>
                <th class="py-3 pr-4 font-medium">Equipamento</th>
                <th class="py-3 pr-4 font-medium">Tipo</th>
                <th class="py-3 pr-4 font-medium">Nº Série</th>
                <th class="py-3 pr-4 font-medium">Cliente</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">Última Manut.</th>
                <th class="py-3 pr-4 font-medium">Próxima Manut.</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4">
                    <div>
                      <p class="font-medium text-heading">{{ row.nome }}</p>
                      <p class="text-xs text-muted">{{ row.fabricante }}</p>
                    </div>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.tipo }}</td>
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.numeroSerie }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.cliente }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.ultimaManutencao }}</td>
                  <td class="py-3 pr-4" [class]="isOverdue(row.proximaManutencao) ? 'text-error-600 font-medium' : 'text-muted'">{{ row.proximaManutencao }}</td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center justify-end gap-1">
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="eye" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="edit" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"><app-icon name="trash" [size]="16" /></button>
                    </div>
                  </td>
                </tr>
              }
              @if (filtered().length === 0) {
                <tr>
                  <td colspan="9" class="py-8 text-center text-sm text-muted">Nenhum equipamento encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class EquipmentPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return EQUIPMENT_LIST.filter((r) => {
      if (
        this.search &&
        !r.nome.toLowerCase().includes(this.search.toLowerCase()) &&
        !r.fabricante.toLowerCase().includes(this.search.toLowerCase()) &&
        !r.numeroSerie.toLowerCase().includes(this.search.toLowerCase())
      ) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Equipamentos');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Ativo') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Manutenção') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }

  isOverdue(dateStr: string): boolean {
    const [d, m, y] = dateStr.split('/').map(Number);
    return new Date(y, m - 1, d) < new Date();
  }
}
