import { Component, signal, effect } from '@angular/core';

@Component({
  selector: 'app-theme-toggle',
  imports: [],
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css'
})
export class ThemeToggleComponent {
  isDark = signal<boolean>(false);

  constructor() {
    // Check initial theme
    this.checkInitialTheme();
    
    // Watch for system theme changes
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', () => {
        if (!localStorage.getItem('theme')) {
          this.isDark.set(mediaQuery.matches);
          this.applyTheme(mediaQuery.matches);
        }
      });
    }

    // Apply theme when isDark changes
    effect(() => {
      this.applyTheme(this.isDark());
    });
  }

  private checkInitialTheme(): void {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDark.set(savedTheme === 'dark');
    } else {
      // Use system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDark.set(prefersDark);
    }
    this.applyTheme(this.isDark());
  }

  toggleTheme(): void {
    this.isDark.update(value => !value);
    localStorage.setItem('theme', this.isDark() ? 'dark' : 'light');
  }

  private applyTheme(isDark: boolean): void {
    const html = document.documentElement;
    if (isDark) {
      html.setAttribute('data-theme', 'dark');
      html.classList.add('dark');
    } else {
      html.setAttribute('data-theme', 'light');
      html.classList.remove('dark');
    }
  }
}
