
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {

  private auth = inject(AuthService);
  private router = inject(Router);

  fullName = '';
  email = '';
  password = '';

  showPassword = false;
  loading = false;
  message = '';
  success = false;

  submit(): void {

    this.message = '';
    this.success = false;

    if (!this.fullName.trim()) {
      this.message = 'Full name is required.';
      return;
    }

    if (!this.email.trim()) {
      this.message = 'Email is required.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.message = 'Please enter a valid email.';
      return;
    }

    if (this.password.length < 8) {
      this.message = 'Password must contain at least 8 characters.';
      return;
    }

    if (!/[A-Z]/.test(this.password)) {
      this.message = 'Password must contain an uppercase letter.';
      return;
    }

    if (!/[a-z]/.test(this.password)) {
      this.message = 'Password must contain a lowercase letter.';
      return;
    }

    if (!/[0-9]/.test(this.password)) {
      this.message = 'Password must contain a number.';
      return;
    }

    this.loading = true;

    this.auth.register({
      fullName: this.fullName.trim(),
      email: this.email.trim().toLowerCase(),
      password: this.password
    }).subscribe({

      next: () => {

        this.loading = false;
        this.success = true;
        this.message = 'Registration successful! Redirecting to login...';

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1200);

      },

      error: (err) => {

        this.loading = false;

        console.error('REGISTER ERROR:', err);
        console.error('BACKEND RESPONSE:', err.error);

        const response = err.error;

        if (response?.errors) {
          this.message = Array.isArray(response.errors)
            ? response.errors.join(', ')
            : Object.values(response.errors).flat().join(', ');
        }
        else if (Array.isArray(response)) {
          this.message = response
            .map((x: any) => x.description || x.errorMessage)
            .join(', ');
        }
        else {
          this.message =
            response?.message ||
            response?.title ||
            'Registration failed. Please try again.';
        }

      }

    });

  }

}
