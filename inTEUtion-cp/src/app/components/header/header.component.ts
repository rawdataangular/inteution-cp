import { Component } from '@angular/core';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-header',
  imports: [ThemeToggleComponent, TranslateModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  appName = 'Container Tracking';

  constructor(public translate: TranslateService) {
    translate.addLangs(['en', 'hi']);
    translate.setDefaultLang('en');

    // Auto-detect or use saved
    const savedLang = localStorage.getItem('appLang');
    if (savedLang) {
      translate.use(savedLang);
    } else {
      translate.use('en');
    }
  }

  changeLanguage(lang: string) {
    console.log('Changing language to:', lang);
    this.translate.use(lang).subscribe({
      next: () => console.log('Successfully changed language to:', lang),
      error: (err) => console.error('Error loading language:', lang, err)
    });
    localStorage.setItem('appLang', lang);
  }
}
