
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';

  showPassword = false;
  loading = false;
  message = '';

  submit(): void {

    this.message = '';

    if (!this.email.trim() || !this.password) {
      this.message = 'Please enter email and password.';
      return;
    }

    this.loading = true;

    this.auth.login({
      email: this.email.trim().toLowerCase(),
      password: this.password
    }).subscribe({

      next: (res) => {

        this.loading = false;

        if (res.user?.role?.toLowerCase() === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        }
        else {
          this.router.navigate(['/home']);
        }

      },

      error: (err) => {

        this.loading = false;

        console.error('LOGIN ERROR:', err.error);

        this.message =
          err.error?.message ||
          err.error?.title ||
          'Login failed. Please check your credentials.';

      }

    });

  }

}
