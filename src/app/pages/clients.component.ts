import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Client {
  id: string;
  nome: string;
  cidade: string;
  segmento: string;
  telefone: string;
  contratosAtivos: number;
  totalOs: number;
  ultimaOs: string;
  status: string;
}

const CLIENTS: Client[] = [
  { id: '1', nome: 'Comercial Boa Vista Ltda', cidade: 'São Paulo - SP', segmento: 'Comércio', telefone: '(11) 3421-8800', contratosAtivos: 2, totalOs: 47, ultimaOs: '28/06/2026', status: 'Ativo' },
  { id: '2', nome: 'Indústria Metálica Ramos', cidade: 'Santo André - SP', segmento: 'Indústria', telefone: '(11) 4422-7711', contratosAtivos: 1, totalOs: 132, ultimaOs: '28/06/2026', status: 'Ativo' },
  { id: '3', nome: 'Supermercados Estrela', cidade: 'Guarulhos - SP', segmento: 'Varejo', telefone: '(11) 2233-4455', contratosAtivos: 3, totalOs: 89, ultimaOs: '27/06/2026', status: 'Ativo' },
  { id: '4', nome: 'Hospital São Lucas', cidade: 'São Paulo - SP', segmento: 'Saúde', telefone: '(11) 3344-5566', contratosAtivos: 2, totalOs: 204, ultimaOs: '27/06/2026', status: 'Ativo' },
  { id: '5', nome: 'Auto Peças Dinâmica', cidade: 'São Bernardo - SP', segmento: 'Automotivo', telefone: '(11) 4455-6677', contratosAtivos: 0, totalOs: 31, ultimaOs: '26/06/2026', status: 'Inativo' },
  { id: '6', nome: 'Farmácia Popular Saúde', cidade: 'Osasco - SP', segmento: 'Saúde', telefone: '(11) 5566-7788', contratosAtivos: 1, totalOs: 18, ultimaOs: '26/06/2026', status: 'Ativo' },
  { id: '7', nome: 'Escola Técnica Federal', cidade: 'Jundiaí - SP', segmento: 'Educação', telefone: '(11) 6677-8899', contratosAtivos: 1, totalOs: 55, ultimaOs: '25/06/2026', status: 'Ativo' },
  { id: '8', nome: 'Shopping Center Norte', cidade: 'São Paulo - SP', segmento: 'Varejo', telefone: '(11) 7788-9900', contratosAtivos: 4, totalOs: 318, ultimaOs: '25/06/2026', status: 'Ativo' },
  { id: '9', nome: 'Construtora Almeida', cidade: 'Campinas - SP', segmento: 'Construção', telefone: '(19) 8899-0011', contratosAtivos: 0, totalOs: 22, ultimaOs: '24/06/2026', status: 'Inativo' },
  { id: '10', nome: 'Distribuidora Alfa', cidade: 'São Paulo - SP', segmento: 'Logística', telefone: '(11) 9900-1122', contratosAtivos: 2, totalOs: 76, ultimaOs: '24/06/2026', status: 'Ativo' },
];

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Clientes</h1>
          <p class="mt-1 text-sm text-muted">Base de clientes ativos e inativos com contratos e histórico de OS.</p>
        </div>
        <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> Novo Cliente
        </button>
      </div>

      <app-card title="Base de Clientes" subtitle="Pesquise por nome ou filtre por status" icon="users" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar cliente..."
              class="h-9 w-44 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </select>
          <select
            [(ngModel)]="segmentoFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os segmentos</option>
            <option value="Indústria">Indústria</option>
            <option value="Comércio">Comércio</option>
            <option value="Varejo">Varejo</option>
            <option value="Saúde">Saúde</option>
            <option value="Educação">Educação</option>
            <option value="Logística">Logística</option>
            <option value="Construção">Construção</option>
            <option value="Automotivo">Automotivo</option>
          </select>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="w-12 py-3">
                  <input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                </th>
                <th class="py-3 pr-4 font-medium">Cliente</th>
                <th class="py-3 pr-4 font-medium">Cidade</th>
                <th class="py-3 pr-4 font-medium">Segmento</th>
                <th class="py-3 pr-4 font-medium">Telefone</th>
                <th class="py-3 pr-4 font-medium">Contratos</th>
                <th class="py-3 pr-4 font-medium">Total OS</th>
                <th class="py-3 pr-4 font-medium">Última OS</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.nome }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.cidade }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">{{ row.segmento }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.telefone }}</td>
                  <td class="py-3 pr-4">
                    <span class="font-semibold text-heading">{{ row.contratosAtivos }}</span>
                    <span class="text-xs text-muted ml-1">ativos</span>
                  </td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.totalOs }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.ultimaOs }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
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
                  <td colspan="10" class="py-8 text-center text-sm text-muted">Nenhum cliente encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class ClientsPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  segmentoFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return CLIENTS.filter((r) => {
      if (this.search && !r.nome.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      if (this.segmentoFilter && r.segmento !== this.segmentoFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Clientes');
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
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
