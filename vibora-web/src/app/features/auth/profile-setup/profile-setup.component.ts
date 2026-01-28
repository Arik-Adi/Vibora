import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ViboraButtonComponent } from '../../../shared/components/vibora-button/vibora-button.component';
import { CommonModule } from '@angular/common';
import { UsersService } from '../../../core/services/users.service';

@Component({
  selector: 'app-profile-setup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ViboraButtonComponent],
  templateUrl: './profile-setup.component.html',
  styleUrl: './profile-setup.component.css'
})
export class ProfileSetupComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private usersService = inject(UsersService);

  isSubmitting = signal(false);

  profileForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    level: [1.0, [Validators.required, Validators.min(1.0), Validators.max(7.0)]],
    homeClub: [''],
    interests: [''],
  });

  onSubmit() {
    if (this.profileForm.valid) {
      this.isSubmitting.set(true);
      const formValue = this.profileForm.value;

      const payload = {
        email: 'test@example.com', // Hardcoded for now until Auth is fully ready
        full_name: formValue.fullName!,
        level: Number(formValue.level),
        interests: formValue.interests ? formValue.interests.split(',').map((i: string) => i.trim()) : []
      };

      this.usersService.createUser(payload).subscribe({
        next: (user) => {
          console.log('User created:', user);
          this.isSubmitting.set(false);
          // this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          console.error('Error creating user:', err);
          this.isSubmitting.set(false);
        }
      });
    } else {
      this.profileForm.markAllAsTouched();
    }
  }
}
