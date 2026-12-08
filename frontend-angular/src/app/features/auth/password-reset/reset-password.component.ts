import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { PasswordResetService } from './password-reset.service';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './password-reset.component.scss',
})
export class ResetPasswordComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly passwordReset = inject(PasswordResetService);
  protected readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';

  protected readonly form = this.formBuilder.nonNullable.group({
    newPassword: ['', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(72),
      Validators.pattern(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+/),
    ]],
    confirmPassword: ['', Validators.required],
  });
  protected loading = false;
  protected completed = false;
  protected message = '';
  protected errorMessage = this.token ? '' : 'Le lien de réinitialisation est invalide.';

  protected submit(): void {
    this.message = '';
    this.errorMessage = '';
    if (!this.token) {
      this.errorMessage = 'Le lien de réinitialisation est invalide.';
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { newPassword, confirmPassword } = this.form.getRawValue();
    if (newPassword !== confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;
    this.passwordReset.resetPassword(this.token, newPassword).subscribe({
      next: (response) => {
        this.message = response.message;
        this.completed = true;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error);
        this.loading = false;
      },
    });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      if (typeof message === 'string') return message;
      if (error.status === 0) return 'Le serveur est injoignable. Réessayez plus tard.';
    }
    return 'Le lien de réinitialisation est invalide ou expiré.';
  }
}
