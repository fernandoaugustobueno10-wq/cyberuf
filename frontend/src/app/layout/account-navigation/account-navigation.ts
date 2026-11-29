import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthSession } from '../../services/auth-session';

@Component({
  selector: 'app-account-navigation',
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './account-navigation.html',
  styleUrl: './account-navigation.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountNavigation {
  protected readonly session = inject(AuthSession);

  protected logout(): void {
    this.session.logout();
  }
}