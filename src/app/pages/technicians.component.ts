import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Technician {
  id: string;
  nome: string;
  initials: string;
  especialidade: string;
  regiao: string;
  telefone: string;
  status: string;
  osHoje: number;
  avaliacao: string;
}

const TECHNICIANS: Technician[] = [
  { id: '1', nome: 'Carlos Andrade', initials: 'CA', especialidade: 'Mecânica Industrial', regiao: 'São Paulo - SP', telefone: '(11) 99821-4432', status: 'Em Campo', osHoje: 3, avaliacao: '4,9' },
  { id: '2', nome: 'Fernanda Lima', initials: 'FL', especialidade: 'Refrigeração e HVAC', regiao: 'Santo André - SP', telefone: '(11) 98754-3311', status: 'Disponível', osHoje: 2, avaliacao: '4,8' },
  { id: '3', nome: 'João Figueiredo', initials: 'JF', especialidade: 'Eletromecânica', regiao: 'Campinas - SP', telefone: '(19) 99634-7821', status: 'Em Deslocamento', osHoje: 1, avaliacao: '4,7' },
  { id: '4', nome: 'Patrícia Souza', initials: 'PS', especialidade: 'Equipamentos Médicos', regiao: 'Guarulhos - SP', telefone: '(11) 97832-5544', status: 'Disponível', osHoje: 4, avaliacao: '5,0' },
  { id: '5', nome: 'Ricardo Neves', initials: 'RN', especialidade: 'Automação Industrial', regiao: 'São Bernardo - SP', telefone: '(11) 96712-8890', status: 'Indisponível', osHoje: 0, avaliacao: '4,6' },
  { id: '6', nome: 'Andréia Campos', initials: 'AC', especialidade: 'Climatização', regiao: 'Osasco - SP', telefone: '(11) 98543-6621', status: 'Em Campo', osHoje: 2, avaliacao: '4,8' },
  { id: '7', nome: 'Marcos Vieira', initials: 'MV', especialidade: 'Geração de Energia', regiao: 'Jundiaí - SP', telefone: '(11) 97234-1109', status: 'Disponível', osHoje: 1, avaliacao: '4,5' },
  { id: '8', nome: 'Thiago Melo', initials: 'TM', especialidade: 'Elevadores e Escadas', regiao: 'São Paulo - SP', telefone: '(11) 99012-3345', status: 'Em Campo', osHoje: 3, avaliacao: '4,7' },
];

@Component({
  selector: 'app-technicians',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Técnicos</h1>
          <p class="mt-1 text-sm text-muted">Equipe de campo — status em tempo real e histórico de atendimentos.</p>
        </div>
        <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> Novo Técnico
        </button>
      </div>

      <app-card title="Equipe Técnica" subtitle="Pesquise por nome ou filtre por status" icon="hard-hat" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar técnico..."
              class="h-9 w-44 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os status</option>
            <option value="Disponível">Disponível</option>
            <option value="Em Campo">Em Campo</option>
            <option value="Em Deslocamento">Em Deslocamento</option>
            <option value="Indisponível">Indisponível</option>
          </select>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="py-3 pr-4 font-medium">Técnico</th>
                <th class="py-3 pr-4 font-medium">Especialidade</th>
                <th class="py-3 pr-4 font-medium">Região</th>
                <th class="py-3 pr-4 font-medium">Telefone</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">OS Hoje</th>
                <th class="py-3 pr-4 font-medium">Avaliação</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-3">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">{{ row.initials }}</span>
                      <span class="font-medium text-heading">{{ row.nome }}</span>
                    </div>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.especialidade }}</td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-1.5 text-muted">
                      <app-icon name="map-pin" [size]="14" />
                      {{ row.regiao }}
                    </div>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.telefone }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <span class="font-semibold text-heading">{{ row.osHoje }}</span>
                    <span class="text-xs text-muted ml-1">OS</span>
                  </td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-1">
                      <app-icon name="star" [size]="14" class="text-warning-500" />
                      <span class="font-medium text-heading">{{ row.avaliacao }}</span>
                    </div>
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
                  <td colspan="8" class="py-8 text-center text-sm text-muted">Nenhum técnico encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class TechniciansPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return TECHNICIANS.filter((r) => {
      if (this.search && !r.nome.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  ngOnInit() {
    this.ui.setPageTitle('Técnicos');
  }

  statusClass(status: string) {
    if (status === 'Disponível') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em Campo') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Em Deslocamento') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
