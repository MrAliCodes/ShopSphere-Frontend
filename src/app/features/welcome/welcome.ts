
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-welcome',
  standalone: true,
  templateUrl: './welcome.html',
  styleUrl: './welcome.css'
})
export class WelcomeComponent implements OnInit, OnDestroy {

  private router = inject(Router);

  private timer: ReturnType<typeof setTimeout> | undefined;

  ngOnInit(): void {
    this.timer = setTimeout(() => {
      this.router.navigate(['/login'], {
        replaceUrl: true
      });
    }, 3500);
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  }

  skipWelcome(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.router.navigate(['/login'], {
      replaceUrl: true
    });
  }
}
