import { Injectable } from '@angular/core';

export interface MenuItem {
  label: string;
  icon: string;
  href?: string;
  children?: MenuItem[];
  badge?: string;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  readonly sections: MenuSection[] = [
    {
      title: 'Principal',
      items: [
        { label: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
        { label: 'Ordens de Serviço', icon: 'clipboard', href: '/service-orders' },
        { label: 'Técnicos', icon: 'hard-hat', href: '/technicians' },
        { label: 'Clientes', icon: 'users', href: '/clients' },
        { label: 'Equipamentos', icon: 'tool', href: '/equipment' },
      ],
    },
    {
      title: 'Comunicação',
      items: [
        { label: 'Caixa de entrada', icon: 'mail', href: '/inbox', badge: '3' },
      ],
    },
    {
      title: 'Conta',
      items: [
        { label: 'Perfil', icon: 'user', href: '/profile' },
        { label: 'Configurações', icon: 'settings', href: '/settings' },
      ],
    },
  ];
}
