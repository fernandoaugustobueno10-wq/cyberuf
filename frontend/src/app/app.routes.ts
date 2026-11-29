import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.LoginPage)
  },


  {
    path: 'cadastro',
    loadComponent: () =>
      import('./pages/cadastro/cadastro')
        .then(m => m.CadastroPage)
  },

  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home').then((m) => m.Home),
    title: 'Início | CyberUF',
  },
  {
    path: 'simulador',
    loadComponent: () =>
      import('./pages/simulator/simulator').then((m) => m.Simulator),
    title: 'Simulador | CyberUF',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
    title: 'Dashboard | CyberUF',
  },
  {
    path: 'aprendizado',
    loadComponent: () =>
      import('./pages/education/education').then((m) => m.Education),
    title: 'Aprendizado | CyberUF',
  },
  {
    path: '**',
    redirectTo: '',
  },
];