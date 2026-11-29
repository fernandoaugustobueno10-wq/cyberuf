import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';
import { routes } from '../../app.routes';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the home page', () => {
    const fixture = TestBed.createComponent(Home);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the main heading', () => {
    const fixture = TestBed.createComponent(Home);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent)
      .toContain('Sua segurança começa');
  });

  it('should display three educational modules', () => {
    const fixture = TestBed.createComponent(Home);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('.module-card').length)
      .toBe(3);
  });

  it('should provide a link to the simulator', () => {
    const fixture = TestBed.createComponent(Home);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const link = element.querySelector('.button-primary');

    expect(link?.getAttribute('href'))
      .toBe('/simulador');
  });

  it('should display privacy information', () => {
    const fixture = TestBed.createComponent(Home);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.privacy-panel')?.textContent)
      .toContain('não solicita credenciais');
  });
});