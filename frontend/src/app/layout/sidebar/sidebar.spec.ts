import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Sidebar } from './sidebar';
import { routes } from '../../app.routes';

describe('Sidebar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the sidebar', () => {
    const fixture = TestBed.createComponent(Sidebar);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display four navigation links', () => {
    const fixture = TestBed.createComponent(Sidebar);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const links = element.querySelectorAll('nav a');

    expect(links.length).toBe(4);
  });

  it('should display the CyberUF brand', () => {
    const fixture = TestBed.createComponent(Sidebar);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('CyberUF');
  });
});