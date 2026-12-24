
import { Component, inject } from '@angular/core';
import {
  Router,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';
import { filter } from 'rxjs';

import { NavbarComponent } from './shared/navbar/navbar';
import { FooterComponent } from './shared/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private router = inject(Router);

  isAuthPage = this.checkAuthPage(this.router.url);

  constructor() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe((event: NavigationEnd) => {
        this.isAuthPage = this.checkAuthPage(
          event.urlAfterRedirects
        );
      });
  }

  private checkAuthPage(url: string): boolean {
    const path = url.split('?')[0].split('#')[0];

    return [
      '/welcome',
      '/login',
      '/register'
    ].includes(path);
  }
}
