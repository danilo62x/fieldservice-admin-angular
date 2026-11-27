import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { StatsCardComponent } from '@app/components/ui/stats-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const OS_POR_MES = [
  { label: 'Jan', value: 62, total: '248' },
  { label: 'Fev', value: 74, total: '296' },
  { label: 'Mar', value: 55, total: '220' },
  { label: 'Abr', value: 88, total: '352' },
  { label: 'Mai', value: 95, total: '380' },
  { label: 'Jun', value: 71, total: '284' },
];

const TECNICOS_STATUS = [
  { label: 'Em Campo', count: '14', delta: '+2', bg: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400' },
  { label: 'Disponível', count: '9', delta: '+1', bg: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500' },
  { label: 'Em Deslocamento', count: '3', delta: '0', bg: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500' },
  { label: 'Indisponível', count: '2', delta: '-1', bg: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500' },
];

const RECENT_OS = [
  { id: 1, numero: 'OS-2026-0142', cliente: 'Comercial Boa Vista Ltda', tecnico: 'Carlos Andrade', tipo: 'Manutenção Preventiva', status: 'Em Andamento', data: 'Hoje, 08:30' },
  { id: 2, numero: 'OS-2026-0141', cliente: 'Indústria Metálica Ramos', tecnico: 'Fernanda Lima', tipo: 'Instalação', status: 'Concluída', data: 'Hoje, 07:15' },
  { id: 3, numero: 'OS-2026-0140', cliente: 'Supermercados Estrela', tecnico: 'João Figueiredo', tipo: 'Corretiva', status: 'Aberta', data: 'Ontem, 16:42' },
  { id: 4, numero: 'OS-2026-0139', cliente: 'Hospital São Lucas', tecnico: 'Patrícia Souza', tipo: 'Inspeção', status: 'Concluída', data: 'Ontem, 14:00' },
  { id: 5, numero: 'OS-2026-0138', cliente: 'Auto Peças Dinâmica', tecnico: 'Ricardo Neves', tipo: 'Corretiva', status: 'Cancelada', data: '26 jun' },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardComponent, StatsCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Dashboard</h1>
          <p class="mt-1 text-sm text-muted">Visão operacional das ordens de serviço dos últimos 30 dias.</p>
        </div>
        <div class="flex items-center gap-2">
          <select class="surface-card h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring">
            <option>Últimos 30 dias</option>
            <option>Últimos 7 dias</option>
            <option>Este mês</option>
            <option>Este ano</option>
          </select>
          <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
            <app-icon name="plus" [size]="16" /> Nova OS
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card title="OS Abertas" value="142" icon="clipboard" accent="brand" trend="up" trendValue="8,4%" />
        <app-stats-card title="Técnicos Ativos" value="28" icon="hard-hat" accent="success" trend="up" trendValue="3,6%" />
        <app-stats-card title="Clientes Ativos" value="315" icon="users" accent="warning" trend="up" trendValue="5,2%" />
        <app-stats-card title="Taxa de Resolução" value="94,3%" icon="check" accent="info" trend="up" trendValue="1,7%" />
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <app-card title="OS Encerradas por Mês" subtitle="Volume mensal de ordens concluídas" icon="chart" class="xl:col-span-2 block">
          <div class="space-y-4">
            @for (row of osPorMes; track row.label) {
              <div class="flex items-center gap-4">
                <span class="w-12 text-xs font-medium text-muted">{{ row.label }}</span>
                <div class="flex h-3 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div class="bg-brand-500 transition-all" [style.width.%]="row.value"></div>
                </div>
                <span class="w-16 text-right text-sm font-medium text-heading">{{ row.total }} OS</span>
              </div>
            }
          </div>
        </app-card>

        <app-card title="Status dos Técnicos" subtitle="Distribuição em tempo real" icon="hard-hat">
          <ul class="space-y-4">
            @for (t of tecnicosStatus; track t.label) {
              <li class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold" [class]="t.bg">
                    {{ t.count }}
                  </span>
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t.label }}</p>
                    <p class="text-xs text-muted">técnicos</p>
                  </div>
                </div>
                <span class="text-xs font-semibold" [class]="t.delta.startsWith('-') ? 'text-error-500' : 'text-success-600'">{{ t.delta !== '0' ? t.delta : '—' }}</span>
              </li>
            }
          </ul>
        </app-card>
      </div>

      <app-card title="Ordens de Serviço Recentes" subtitle="Últimas OS registradas no sistema" icon="clipboard">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="py-3 pr-4 font-medium">Nº OS</th>
                <th class="py-3 pr-4 font-medium">Cliente</th>
                <th class="py-3 pr-4 font-medium">Técnico</th>
                <th class="py-3 pr-4 font-medium">Tipo</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">Abertura</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of recentOs; track row.id) {
                <tr class="text-body">
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.numero }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.cliente }}</td>
                  <td class="py-3 pr-4">{{ row.tecnico }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.tipo }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.data }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class DashboardPageComponent implements OnInit {
  private ui = inject(UiService);

  protected osPorMes = OS_POR_MES;
  protected tecnicosStatus = TECNICOS_STATUS;
  protected recentOs = RECENT_OS;

  ngOnInit() {
    this.ui.setPageTitle('Dashboard');
  }

  statusClass(status: string) {
    if (status === 'Concluída') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em Andamento') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Aberta') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
