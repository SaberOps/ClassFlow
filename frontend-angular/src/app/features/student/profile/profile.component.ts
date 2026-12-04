import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StudentApiService } from '../../../core/services/student-api.service';
import { Profile } from '../../../shared/models/student.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (profile(); as p) {
      <h1>Mon profil</h1>
      <p>{{ p.firstName }} {{ p.lastName }} — {{ p.email }}</p>
      <p>Filière : {{ p.departmentName || '—' }} · Classe : {{ p.className || '—' }}</p>
      @if (photoPreviewUrl()) {
        <img class="profile-photo" [src]="photoPreviewUrl()" alt="Photo de profil" />
      }
      <form #profileForm="ngForm" (ngSubmit)="save()">
        <label>Téléphone
          <input name="phone" type="tel" [(ngModel)]="phone" maxlength="30"
            pattern="^(\\+?[0-9](?:[0-9 ()-]{5,18}[0-9]))?$" />
        </label>
        <label>Photo URL (facultatif)
          <input name="photo" type="text" [(ngModel)]="photoUrl" maxlength="500" />
        </label>
        <label>Ou téléverser une photo JPG ou PNG (10 Mio maximum)
          <input type="file" accept=".jpg,.png,image/jpeg,image/png" (change)="uploadPhoto($event)" />
        </label>
        <button type="submit" [disabled]="profileForm.invalid || uploading()">Enregistrer</button>
      </form>
      <h2>Mot de passe</h2>
      <form (ngSubmit)="changePassword()">
        <input type="password" name="cur" [(ngModel)]="currentPassword" placeholder="Actuel" />
        <input type="password" name="nw" [(ngModel)]="newPassword" placeholder="Nouveau" />
        <button type="submit">Changer</button>
      </form>
      @if (message()) { <p>{{ message() }}</p> }
    }
  `,
  styles: [`
    :host{display:block;max-width:760px;margin:0 auto}
    form{display:grid;gap:12px;max-width:520px}
    label{display:grid;gap:5px;font-weight:600}
    input{box-sizing:border-box;width:100%;min-width:0;padding:9px;border:1px solid #d1d5db;border-radius:7px;font:inherit}
    button{justify-self:start;padding:9px 13px;border:0;border-radius:7px;color:#fff;background:#5145a8;font:inherit}
    button:disabled{opacity:.55}
    .profile-photo{display:block;width:104px;height:104px;margin:12px 0;border-radius:50%;object-fit:cover}
  `]
})
export class ProfileComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly profile = signal<Profile | null>(null);
  readonly message = signal('');
  readonly uploading = signal(false);
  phone = ''; photoUrl = ''; currentPassword = ''; newPassword = '';
  ngOnInit() {
    this.api.profile().subscribe({
      next: p => { this.profile.set(p); this.phone = p.phone ?? ''; this.photoUrl = p.photoUrl ?? ''; },
      error: () => this.message.set('Impossible de charger le profil.')
    });
  }
  save() {
    this.message.set('');
    this.api.updateProfile({ phone: this.phone, photoUrl: this.photoUrl }).subscribe(p => {
      this.profile.set(p); this.message.set('Profil mis à jour');
    }, () => {
      this.message.set('Profil refusé. Vérifiez le téléphone et utilisez une URL http(s) ou une photo JPG/PNG téléversée.');
    });
  }
  photoPreviewUrl(): string {
    if (!this.photoUrl) return '';
    return this.photoUrl.startsWith('/api/files/') && !this.photoUrl.endsWith('/preview')
      ? `${this.photoUrl}/preview`
      : this.photoUrl;
  }
  uploadPhoto(event: Event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files?.[0];
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (file.size > 10 * 1024 * 1024 || !['jpg', 'png'].includes(extension ?? '')) {
      this.message.set('La photo doit être un fichier JPG ou PNG de 10 Mio maximum.');
      input.value = '';
      return;
    }
    this.uploading.set(true);
    this.message.set('');
    this.api.uploadFile(file).subscribe({
      next: uploaded => {
        this.photoUrl = `${uploaded.url}/preview`;
        this.message.set('Photo téléversée. Enregistrez le profil pour la publier.');
        this.uploading.set(false);
      },
      error: () => {
        this.message.set('Le téléversement de la photo a échoué.');
        this.uploading.set(false);
      }
    });
  }
  changePassword() {
    this.api.changePassword({ currentPassword: this.currentPassword, newPassword: this.newPassword }).subscribe({
      next: () => this.message.set('Mot de passe modifié'),
      error: () => this.message.set('Mot de passe refusé')
    });
  }
}
