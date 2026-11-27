import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface ServiceOrder {
  id: string;
  numero: string;
  cliente: string;
  tecnico: string;
  equipamento: string;
  tipo: string;
  prioridade: string;
  status: string;
  abertura: string;
}

const ORDERS: ServiceOrder[] = [
  { id: '1', numero: 'OS-2026-0142', cliente: 'Comercial Boa Vista Ltda', tecnico: 'Carlos Andrade', equipamento: 'Compressor Atlas Copco GA-37', tipo: 'Preventiva', prioridade: 'Normal', status: 'Em Andamento', abertura: '28/06/2026' },
  { id: '2', numero: 'OS-2026-0141', cliente: 'Indústria Metálica Ramos', tecnico: 'Fernanda Lima', equipamento: 'Torno CNC Romi D600', tipo: 'Instalação', prioridade: 'Alta', status: 'Concluída', abertura: '28/06/2026' },
  { id: '3', numero: 'OS-2026-0140', cliente: 'Supermercados Estrela', tecnico: 'João Figueiredo', equipamento: 'Câmara Fria Carrier CR-20', tipo: 'Corretiva', prioridade: 'Urgente', status: 'Aberta', abertura: '27/06/2026' },
  { id: '4', numero: 'OS-2026-0139', cliente: 'Hospital São Lucas', tecnico: 'Patrícia Souza', equipamento: 'Autoclave Cristofoli 75L', tipo: 'Inspeção', prioridade: 'Alta', status: 'Concluída', abertura: '27/06/2026' },
  { id: '5', numero: 'OS-2026-0138', cliente: 'Auto Peças Dinâmica', tecnico: 'Ricardo Neves', equipamento: 'Elevador Hidráulico Fortgold', tipo: 'Corretiva', prioridade: 'Normal', status: 'Cancelada', abertura: '26/06/2026' },
  { id: '6', numero: 'OS-2026-0137', cliente: 'Farmácia Popular Saúde', tecnico: 'Andréia Campos', equipamento: 'Ar-condicionado Daikin VRV', tipo: 'Preventiva', prioridade: 'Baixa', status: 'Em Andamento', abertura: '26/06/2026' },
  { id: '7', numero: 'OS-2026-0136', cliente: 'Escola Técnica Federal', tecnico: 'Marcos Vieira', equipamento: 'Gerador Stemac 150kVA', tipo: 'Inspeção', prioridade: 'Normal', status: 'Aberta', abertura: '25/06/2026' },
  { id: '8', numero: 'OS-2026-0135', cliente: 'Shopping Center Norte', tecnico: 'Thiago Melo', equipamento: 'Escada Rolante KONE', tipo: 'Corretiva', prioridade: 'Urgente', status: 'Concluída', abertura: '25/06/2026' },
  { id: '9', numero: 'OS-2026-0134', cliente: 'Construtora Almeida', tecnico: 'Fernanda Lima', equipamento: 'Betoneira CSM 400L', tipo: 'Preventiva', prioridade: 'Baixa', status: 'Concluída', abertura: '24/06/2026' },
  { id: '10', numero: 'OS-2026-0133', cliente: 'Distribuidora Alfa', tecnico: 'Carlos Andrade', equipamento: 'Empilhadeira Toyota 2,5t', tipo: 'Corretiva', prioridade: 'Alta', status: 'Em Andamento', abertura: '24/06/2026' },
];

@Component({
  selector: 'app-service-orders',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Ordens de Serviço</h1>
          <p class="mt-1 text-sm text-muted">Gerencie todas as ordens de serviço abertas e encerradas.</p>
        </div>
        <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> Nova OS
        </button>
      </div>

      <app-card title="Listagem de OS" subtitle="Filtre por status ou pesquise pelo número/cliente" icon="clipboard" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar OS, cliente..."
              class="h-9 w-48 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os status</option>
            <option value="Aberta">Aberta</option>
            <option value="Em Andamento">Em Andamento</option>
            <option value="Concluída">Concluída</option>
            <option value="Cancelada">Cancelada</option>
          </select>
          <select
            [(ngModel)]="prioridadeFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todas as prioridades</option>
            <option value="Urgente">Urgente</option>
            <option value="Alta">Alta</option>
            <option value="Normal">Normal</option>
            <option value="Baixa">Baixa</option>
          </select>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'OS selecionada' : 'OS selecionadas' }}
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
                <th class="py-3 pr-4 font-medium">Nº OS</th>
                <th class="py-3 pr-4 font-medium">Cliente</th>
                <th class="py-3 pr-4 font-medium">Técnico</th>
                <th class="py-3 pr-4 font-medium">Tipo</th>
                <th class="py-3 pr-4 font-medium">Prioridade</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">Abertura</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.numero }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.cliente }}</td>
                  <td class="py-3 pr-4">{{ row.tecnico }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.tipo }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="prioridadeClass(row.prioridade)">{{ row.prioridade }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.abertura }}</td>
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
                  <td colspan="9" class="py-8 text-center text-sm text-muted">Nenhuma ordem de serviço encontrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class ServiceOrdersPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  prioridadeFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return ORDERS.filter((r) => {
      if (this.search && !r.cliente.toLowerCase().includes(this.search.toLowerCase()) && !r.numero.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      if (this.prioridadeFilter && r.prioridade !== this.prioridadeFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Ordens de Serviço');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Concluída') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em Andamento') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Aberta') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }

  prioridadeClass(prioridade: string) {
    if (prioridade === 'Urgente') return 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400';
    if (prioridade === 'Alta') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    if (prioridade === 'Normal') return 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-400';
    return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400';
  }
}
