import { InstitutionalDashboard } from '../../shared/institutional-dashboard/institutional-dashboard';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import {
  SimulationSession,
} from '../../services/simulation-session';

interface ResearchIndicator {
  readonly label: string;
  readonly description: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [InstitutionalDashboard, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly session = inject(
    SimulationSession,
  );

  protected readonly result = this.session.result;

  protected readonly researchIndicators:
    readonly ResearchIndicator[] = [
      {
        label: 'Participantes',
        description:
          'Quantidade de respostas válidas do questionário.',
      },
      {
        label: 'Conhecimento sobre phishing',
        description:
          'Conhecimento declarado sobre fraudes digitais.',
      },
      {
        label: 'Proteção de dados',
        description:
          'Conscientização sobre privacidade e dados pessoais.',
      },
      {
        label: 'Hábitos de segurança',
        description:
          'Práticas de prevenção adotadas pelos participantes.',
      },
    ];
}