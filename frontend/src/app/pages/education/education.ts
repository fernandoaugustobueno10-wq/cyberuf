import {
  Component,
  computed,
  signal,
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  EDUCATIONAL_CONTENTS,
} from '../../data/educational-contents';

import type {
  EducationCategory,
} from '../../models/educational-content';

type EducationFilter = 'all' | EducationCategory;

interface CategoryFilter {
  readonly id: EducationFilter;
  readonly label: string;
}

@Component({
  selector: 'app-education',
  imports: [RouterLink],
  templateUrl: './education.html',
  styleUrl: './education.css',
})
export class Education {
  protected readonly contents =
    EDUCATIONAL_CONTENTS;

  protected readonly searchTerm = signal('');

  protected readonly selectedCategory =
    signal<EducationFilter>('all');

  protected readonly filters:
    readonly CategoryFilter[] = [
      {
        id: 'all',
        label: 'Todos',
      },
      {
        id: 'phishing',
        label: 'Phishing',
      },
      {
        id: 'privacy',
        label: 'Proteção de dados',
      },
      {
        id: 'prevention',
        label: 'Prevenção',
      },
    ];

  protected readonly filteredContents = computed(() => {
    const category = this.selectedCategory();

    const search = this.normalize(
      this.searchTerm(),
    );

    return this.contents.filter((content) => {
      const matchesCategory =
        category === 'all' ||
        content.category === category;

      const searchableText = this.normalize(
        [
          content.title,
          content.description,
          ...content.sections.map(
            (section) =>
              `${section.title} ${section.text}`,
          ),
          ...content.recommendations,
        ].join(' '),
      );

      const matchesSearch =
        search === '' ||
        searchableText.includes(search);

      return matchesCategory && matchesSearch;
    });
  });

  protected updateSearch(value: string): void {
    if (typeof value !== 'string') {
      return;
    }

    this.searchTerm.set(value.slice(0, 120));
  }

  protected selectCategory(
    category: EducationFilter,
  ): void {
    const validCategory = this.filters.some(
      (filter) => filter.id === category,
    );

    if (validCategory) {
      this.selectedCategory.set(category);
    }
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('all');
  }

  protected getCategoryLabel(
    category: EducationCategory,
  ): string {
    const labels: Record<EducationCategory, string> = {
      phishing: 'Phishing',
      privacy: 'Proteção de dados',
      prevention: 'Prevenção',
    };

    return labels[category];
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('pt-BR')
      .trim();
  }
}