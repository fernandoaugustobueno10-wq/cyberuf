import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './layout/sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected focusMainContent(
    element: HTMLElement,
  ): void {
    element.focus();
    element.scrollIntoView({
      behavior: 'instant',
      block: 'start',
    });
  }
}