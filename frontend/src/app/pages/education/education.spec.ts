import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { Education } from './education';

describe('Education', () => {
  let fixture: ComponentFixture<Education>;
  let element: HTMLElement;

  function search(value: string): void {
    const input = element.querySelector<HTMLInputElement>(
      '[data-testid="search"]',
    );

    if (!input) {
      throw new Error('Search input not found');
    }

    input.value = value;

    input.dispatchEvent(
      new Event('input', { bubbles: true }),
    );

    fixture.detectChanges();
  }

  function click(testId: string): void {
    const button = element.querySelector<HTMLButtonElement>(
      `[data-testid="${testId}"]`,
    );

    if (!button) {
      throw new Error(`Button not found: ${testId}`);
    }

    button.click();
    fixture.detectChanges();
  }

  function countContents(): number {
    return element.querySelectorAll(
      '.education-card',
    ).length;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Education],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Education);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should create the education page', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display all six contents initially', () => {
    expect(countContents()).toBe(6);
  });

  it('should filter phishing contents', () => {
    click('filter-phishing');

    expect(countContents()).toBe(2);
  });

  it('should filter privacy contents', () => {
    click('filter-privacy');

    expect(countContents()).toBe(1);

    expect(element.textContent)
      .toContain('LGPD e privacidade');
  });

  it('should filter prevention contents', () => {
    click('filter-prevention');

    expect(countContents()).toBe(3);
  });

  it('should restore all contents', () => {
    click('filter-phishing');
    click('filter-all');

    expect(countContents()).toBe(6);
  });

  it('should search without accent sensitivity', () => {
    search('navegacao segura');

    expect(countContents()).toBe(1);

    expect(
      element.querySelector('.education-card h2')
        ?.textContent,
    ).toContain('Navegação segura');
  });

  it('should search without case sensitivity', () => {
    search('LGPD');

    expect(countContents()).toBe(1);
  });

  it('should combine search and category filters', () => {
    click('filter-prevention');
    search('navegacao segura');

    expect(countContents()).toBe(1);
  });

  it('should display an empty search state', () => {
    search('xyz123notfound');

    expect(countContents()).toBe(0);

    expect(
      element.querySelector(
        '[data-testid="empty-content"]',
      ),
    ).toBeTruthy();
  });

  it('should clear search and category filters', () => {
    click('filter-privacy');
    search('xyz123notfound');

    click('clear-filters');

    expect(countContents()).toBe(6);

    expect(
      element.querySelector<HTMLInputElement>(
        '[data-testid="search"]',
      )?.value,
    ).toBe('');
  });

  it('should provide expandable educational content', () => {
    expect(
      element.querySelectorAll(
        '.content-details',
      ).length,
    ).toBe(6);
  });

  it('should provide a link to the simulator', () => {
    const link = element.querySelector(
      '[data-testid="start-training"]',
    );

    expect(link?.getAttribute('href'))
      .toBe('/simulador');
  });

  it('should provide three educational references', () => {
    expect(
      element.querySelectorAll(
        '.references-list a',
      ).length,
    ).toBe(3);
  });

  it('should protect external links', () => {
    const links = element.querySelectorAll(
      '.references-list a',
    );

    links.forEach((link) => {
      expect(link.getAttribute('rel'))
        .toContain('noopener');

      expect(link.getAttribute('rel'))
        .toContain('noreferrer');
    });
  });
});