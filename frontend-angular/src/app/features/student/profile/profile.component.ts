import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StudentApiService } from '../../../core/services/student-api.service';
import { Profile } from '../../../shared/models/student.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="profile-page">
      <header class="page-heading"><div><p class="eyebrow">VOTRE COMPTE</p><h1>Mon profil</h1><p>Consultez vos informations et tenez à jour vos coordonnées.</p></div></header>
      @if (error()) { <div class="alert error" role="alert"><span>{{ error() }}</span><button type="button" (click)="load()">Réessayer</button></div> }
      @if (profileLoading()) { <p class="state" role="status">Chargement de votre profil…</p> }
      @if (profile(); as p) {
        <section class="identity-card" aria-labelledby="identity-title"><div class="identity-avatar" aria-hidden="true">{{ initials(p) }}</div><div class="identity-copy"><p class="eyebrow">INFORMATIONS DU COMPTE</p><h2 id="identity-title">{{ p.firstName }} {{ p.lastName }}</h2><a [href]="'mailto:' + p.email">{{ p.email }}</a></div><span class="verified">Compte étudiant</span>
          <dl class="identity-details"><div><dt>Filière</dt><dd>{{ p.departmentName || 'Non renseignée' }}</dd></div><div><dt>Classe</dt><dd>{{ p.className || 'Non affectée' }}</dd></div>@if (p.studentNumber) { <div><dt>Matricule</dt><dd>{{ p.studentNumber }}</dd></div> }</dl>
        </section>

        <div class="form-grid">
          <section class="form-card" aria-labelledby="contact-title"><div class="card-heading"><p class="eyebrow">COORDONNÉES</p><h2 id="contact-title">Informations de contact</h2><p>Votre identité et votre adresse institutionnelle sont gérées par l’administration.</p></div>
            <form (ngSubmit)="save()"><label for="phone">Téléphone <span>Facultatif</span></label><input id="phone" name="phone" [(ngModel)]="phone" type="tel" autocomplete="tel" maxlength="30" placeholder="Ex. +216 20 000 000" />
              <label for="photo-url">Photo de profil <span>URL HTTPS ou HTTP</span></label><input id="photo-url" name="photoUrl" [(ngModel)]="photoUrl" type="url" autocomplete="url" maxlength="500" placeholder="https://…" />
              @if (saveError()) { <p class="inline-error" role="alert">{{ saveError() }}</p> } @if (saveMessage()) { <p class="inline-success" role="status">{{ saveMessage() }}</p> }
              <button class="primary-button" type="submit" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer les coordonnées' }}</button>
            </form>
          </section>

          <section class="form-card" aria-labelledby="password-title"><div class="card-heading"><p class="eyebrow">SÉCURITÉ</p><h2 id="password-title">Changer mon mot de passe</h2><p>Choisissez au moins 10 caractères avec une majuscule, une minuscule et un chiffre.</p></div>
            <form (ngSubmit)="changePassword()"><label for="current-password">Mot de passe actuel</label><input id="current-password" name="currentPassword" [(ngModel)]="currentPassword" type="password" autocomplete="current-password" required />
              <label for="new-password">Nouveau mot de passe</label><input id="new-password" name="newPassword" [(ngModel)]="newPassword" type="password" autocomplete="new-password" minlength="10" maxlength="72" pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).+" required />
              @if (passwordError()) { <p class="inline-error" role="alert">{{ passwordError() }}</p> } @if (passwordMessage()) { <p class="inline-success" role="status">{{ passwordMessage() }}</p> }
              <button class="secondary-button" type="submit" [disabled]="passwordSaving()">{{ passwordSaving() ? 'Mise à jour…' : 'Mettre à jour le mot de passe' }}</button>
            </form>
          </section>
        </div>
      }
    </main>
  `,
  styles: [`
    :host{display:block;width:100%;max-width:1160px;margin:0 auto;color:var(--cf-ink,#182230);font-family:Onest,"Segoe UI",sans-serif}*{box-sizing:border-box}.profile-page{display:grid;gap:18px;padding-bottom:26px}.page-heading{margin-bottom:1px}.eyebrow{margin:0 0 7px;color:#175cd3;font-size:12px;font-weight:800;letter-spacing:.09em}h1{margin:0;font-size:clamp(27px,3vw,34px);letter-spacing:-.04em}.page-heading p:not(.eyebrow){margin:8px 0 0;color:#475467;font-size:14px;line-height:1.6}.state{padding:20px;border:1px solid #e4e7ec;border-radius:12px;color:#667085;background:#fff;font-size:14px}
    .alert{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:10px;font-size:14px}.alert.error{border:1px solid #fecdca;color:#912018;background:#fff5f4}.alert button{min-height:44px;padding:0 13px;border:1px solid #f0a7a1;border-radius:8px;color:#912018;background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
    .identity-card{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:15px;padding:20px;border:1px solid #e4e7ec;border-radius:15px;background:#fff;box-shadow:0 3px 12px rgb(16 24 40 / 3%)}.identity-avatar{display:grid;width:58px;height:58px;place-items:center;border:1px solid #dbe8fb;border-radius:16px;color:#174ea6;background:#edf4ff;font-size:18px;font-weight:800}.identity-copy h2{margin:0 0 3px;font-size:18px}.identity-copy .eyebrow{margin-bottom:5px;font-size:11px}.identity-copy>a{color:#175cd3;font-size:13px;text-decoration:none}.identity-copy>a:hover{text-decoration:underline;text-underline-offset:3px}.verified{padding:7px 10px;border:1px solid #dbe8fb;border-radius:99px;color:#174ea6;background:#edf4ff;font-size:12px;font-weight:700;white-space:nowrap}.identity-details{display:flex;grid-column:1/-1;flex-wrap:wrap;gap:20px;margin:3px 0 0;padding:15px 0 0;border-top:1px solid #eaecf0}.identity-details div{display:grid;gap:4px;min-width:140px}.identity-details dt{color:#667085;font-size:12px}.identity-details dd{margin:0;color:#344054;font-size:13px;font-weight:650}
    .form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:15px}.form-card{min-width:0;padding:20px;border:1px solid #e4e7ec;border-radius:15px;background:#fff;box-shadow:0 3px 12px rgb(16 24 40 / 3%)}.card-heading{margin-bottom:17px}.card-heading .eyebrow{margin-bottom:6px;font-size:11px}.card-heading h2{margin:0;color:#182230;font-size:18px;letter-spacing:-.02em}.card-heading>p:last-child{margin:6px 0 0;color:#667085;font-size:13px;line-height:1.5}.form-card form{display:grid;gap:9px}.form-card label{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:6px;color:#344054;font-size:13px;font-weight:700}.form-card label span{color:#667085;font-size:12px;font-weight:450}.form-card input{width:100%;min-height:46px;padding:10px 12px;border:1px solid #d0d5dd;border-radius:9px;outline:0;color:#182230;background:#fff;font:inherit;font-size:14px}.form-card input::placeholder{color:#98a2b3}.form-card input:focus{border-color:#84adff;box-shadow:0 0 0 3px rgb(23 92 211 / 12%)}.primary-button,.secondary-button{min-height:46px;margin-top:5px;padding:0 15px;border:1px solid #175cd3;border-radius:9px;color:#fff;background:#175cd3;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.primary-button:hover:not(:disabled){background:#0b4aa8}.secondary-button{border-color:#d0d5dd;color:#344054;background:#fff}.secondary-button:hover:not(:disabled){border-color:#b2ccf3;color:#174ea6;background:#f8faff}button:disabled{opacity:.65;cursor:wait}.inline-error,.inline-success{margin:1px 0;padding:9px 11px;border-radius:8px;font-size:13px;line-height:1.45}.inline-error{color:#912018;background:#fff5f4}.inline-success{color:#067647;background:#ecfdf3}button:focus-visible,input:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    @media(max-width:800px){.form-grid{grid-template-columns:1fr}}@media(max-width:520px){.identity-card{grid-template-columns:auto minmax(0,1fr);padding:15px}.identity-avatar{width:48px;height:48px}.verified{grid-column:1/-1;justify-self:start}.identity-details{gap:14px}.form-card{padding:16px}.form-card label{align-items:flex-start;flex-direction:column;gap:3px}}
  `]
})
export class ProfileComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly profile = signal<Profile | null>(null);
  readonly profileLoading = signal(true);
  readonly error = signal('');
  readonly saving = signal(false);
  readonly saveMessage = signal('');
  readonly saveError = signal('');
  readonly passwordSaving = signal(false);
  readonly passwordMessage = signal('');
  readonly passwordError = signal('');
  phone = '';
  photoUrl = '';
  currentPassword = '';
  newPassword = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.profileLoading.set(true);
    this.error.set('');
    this.api.profile().subscribe({
      next: profile => { this.profile.set(profile); this.phone = profile.phone ?? ''; this.photoUrl = profile.photoUrl ?? ''; },
      error: () => { this.error.set('Impossible de charger votre profil.'); this.profileLoading.set(false); },
      complete: () => this.profileLoading.set(false),
    });
  }

  initials(profile: Profile): string { return `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toLocaleUpperCase(); }

  save(): void {
    this.saving.set(true); this.saveError.set(''); this.saveMessage.set('');
    this.api.updateProfile({ phone: this.phone.trim(), photoUrl: this.photoUrl.trim() }).subscribe({
      next: profile => { this.profile.set(profile); this.phone = profile.phone ?? ''; this.photoUrl = profile.photoUrl ?? ''; this.saveMessage.set('Vos coordonnées ont été mises à jour.'); this.saving.set(false); },
      error: () => { this.saveError.set('Impossible d’enregistrer vos coordonnées. Vérifiez les informations et réessayez.'); this.saving.set(false); },
    });
  }

  changePassword(): void {
    this.passwordSaving.set(true); this.passwordError.set(''); this.passwordMessage.set('');
    this.api.changePassword({ currentPassword: this.currentPassword, newPassword: this.newPassword }).subscribe({
      next: () => { this.passwordMessage.set('Votre mot de passe a été modifié.'); this.currentPassword = ''; this.newPassword = ''; this.passwordSaving.set(false); },
      error: () => { this.passwordError.set('La modification a échoué. Vérifiez le mot de passe actuel et les exigences affichées.'); this.passwordSaving.set(false); },
    });
  }
}
