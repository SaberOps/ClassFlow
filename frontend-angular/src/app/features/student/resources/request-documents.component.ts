import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { StudentApiService } from '../../../core/services/student-api.service';
import { RequestDocument } from '../../../shared/models/student.model';

@Component({
  selector: 'app-request-documents',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <main class="documents-page">
      <header class="hero">
        <p class="eyebrow">DÉMARCHES ADMINISTRATIVES</p>
        <h1>Documents de demandes</h1>
        <p>Formulaires et modèles utiles à vos démarches auprès de l’établissement.</p>
        <span class="result-count">{{ docs().length }} document{{ docs().length === 1 ? '' : 's' }}</span>
      </header>

      <form class="document-search" role="search" (submit)="$event.preventDefault()">
        <label for="document-search">Rechercher un document</label>
        <div class="search-control">
          <span aria-hidden="true">⌕</span>
          <input id="document-search" name="documentSearch" [ngModel]="query" (ngModelChange)="searchChanged($event)"
            placeholder="Titre, description ou nom de fichier" autocomplete="off">
          @if (query) { <button type="button" aria-label="Effacer la recherche" (click)="searchChanged('')">×</button> }
        </div>
        <small>Les documents publiés par l’administration sont disponibles immédiatement.</small>
      </form>

      @if (loading()) { <p class="status loading" role="status">Chargement des documents…</p> }
      @if (error()) { <div class="status error" role="alert"><span>{{ error() }}</span><button type="button" (click)="load()">Réessayer</button></div> }
      @if (!loading() && !error() && docs().length === 0) {
        <div class="empty"><span aria-hidden="true">▧</span>
          <h2>{{ query ? 'Aucun document trouvé' : 'Aucun document disponible' }}</h2>
          <p>{{ query ? 'Essayez un autre mot-clé.' : 'Les documents publiés apparaîtront ici.' }}</p>
        </div>
      } @else if (docs().length) {
        <ul class="document-list">
          @for (doc of docs(); track doc.id) {
            <li class="document-row">
              <span class="file-mark" aria-hidden="true">↧</span>
              <div class="document-main">
                <strong>{{ doc.title }}</strong>
                <span>{{ doc.description || doc.fileName }}</span>
                <small>{{ doc.fileName }}</small>
              </div>
              <time [attr.datetime]="doc.publishedAt">{{ doc.publishedAt | date:'d MMM y' }}</time>
              <a class="download-link" [href]="doc.fileUrl" [download]="doc.fileName"
                [attr.aria-label]="'Télécharger ' + doc.title + ', fichier ' + doc.fileName">Télécharger <span aria-hidden="true">↓</span></a>
            </li>
          }
        </ul>
      }
    </main>
  `,
  styles: [`
    :host{display:block;color:#292a4d}.documents-page{width:min(1040px,100%);margin:0 auto}
    .hero{position:relative;overflow:hidden;padding:clamp(24px,4vw,36px);border-radius:20px;color:#fff;background:radial-gradient(ellipse at 91% 2%,#8a7bd0 0,transparent 39%),linear-gradient(120deg,#292c51,#4b4e82);box-shadow:0 14px 34px #24274720}
    .hero:after{position:absolute;right:-70px;bottom:-130px;width:280px;height:280px;border:1px solid #ffffff24;border-radius:50%;content:"";box-shadow:0 0 0 36px #ffffff09,0 0 0 72px #ffffff06;pointer-events:none}
    .eyebrow{margin:0 0 7px;color:#6b64a7;font-size:10px;font-weight:850;letter-spacing:1.3px}.hero .eyebrow{color:#d0d0f5}
    h1{position:relative;z-index:1;margin:0;font-size:clamp(25px,3vw,35px);letter-spacing:-1px}.hero>p:not(.eyebrow){position:relative;z-index:1;margin:8px 0 0;color:#e0e1fa;font-size:13px;line-height:1.55}
    .result-count{position:relative;z-index:1;display:inline-block;margin-top:18px;padding:7px 10px;border:1px solid #ffffff35;border-radius:100px;background:#ffffff12;font-size:11px;font-weight:750}
    .document-search{display:grid;gap:7px;margin:17px 0;padding:16px;border:1px solid #e8e6f2;border-radius:13px;background:#fff;box-shadow:0 6px 24px #302b7008}.document-search label{font-size:12px;font-weight:750}.document-search small{color:#68657d;font-size:11px}
    .search-control{display:flex;height:42px;align-items:center;gap:9px;padding:0 11px;border:1px solid #e4e2ed;border-radius:8px;background:#fafafe}.search-control:focus-within{border-color:#9c95d7;box-shadow:0 0 0 3px #9c95d726}.search-control>span{color:#716aae;font-size:20px}.search-control input{width:100%;border:0;outline:0;background:transparent;color:#353450;font:inherit;font-size:12px}.search-control button{border:0;background:none;color:#716aae;font-size:20px;cursor:pointer}
    .document-list{margin:0;padding:0;border:1px solid #e8e6f1;border-radius:12px;background:#fff;list-style:none;overflow:hidden}.document-row{display:flex;min-height:84px;align-items:center;gap:14px;padding:14px 17px;border-bottom:1px solid #efedf5}.document-row:last-child{border-bottom:0}.file-mark{display:grid;width:38px;height:38px;flex:none;place-items:center;border:1px solid #e6e3f7;border-radius:10px;color:#625ba5;background:#f3f1fd;font-size:17px}
    .document-main{display:grid;min-width:0;flex:1;gap:3px}.document-main strong{overflow:hidden;font-size:12px;text-overflow:ellipsis;white-space:nowrap}.document-main span{overflow:hidden;color:#656277;font-size:12px;text-overflow:ellipsis;white-space:nowrap}.document-main small{overflow:hidden;color:#858397;font-size:10px;text-overflow:ellipsis;white-space:nowrap}time{color:#656277;font-size:11px;white-space:nowrap}
    .download-link{padding:8px 10px;border:1px solid #e5e2f0;border-radius:7px;color:#514a91;font-size:11px;font-weight:750;text-decoration:none;white-space:nowrap}.download-link:hover{border-color:#c9c4e6;background:#f7f6fc}.download-link:focus-visible,.search-control button:focus-visible{outline:3px solid #a9a3df;outline-offset:2px}
    .status{padding:12px 14px;border-radius:9px;font-size:12px}.loading{color:#716d88;background:#f1f0fa}.error{display:flex;justify-content:space-between;gap:12px;color:#993f3a;background:#fff0ef}.error button{border:0;color:#87423e;background:none;font:inherit;font-weight:750;text-decoration:underline;cursor:pointer}
    .empty{display:grid;justify-items:center;padding:47px 18px;border:1px dashed #dedbed;border-radius:12px;background:#ffffffb3;text-align:center}.empty>span{color:#7771b4;font-size:23px}.empty h2{margin:11px 0 4px;font-size:15px}.empty p{margin:0;color:#77758d;font-size:12px}
    @media(max-width:640px){.documents-page{width:100%}.hero{border-radius:16px}.document-row{flex-wrap:wrap;gap:10px;padding:13px}.document-main{flex-basis:calc(100% - 55px)}.document-row time{margin-left:48px}.download-link{margin-left:auto}}
    @media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important}}
  `]
})
export class RequestDocumentsComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTerms = new Subject<string>();
  readonly docs = signal<RequestDocument[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  query = '';
  private allDocuments: RequestDocument[] = [];

  ngOnInit() {
    this.searchTerms.pipe(debounceTime(220), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.filter(value));
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.query = params.get('q') ?? '';
      this.load();
    });
  }

  searchChanged(value: string) {
    this.query = value;
    this.searchTerms.next(value);
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.api.requestDocuments().subscribe({
      next: items => { this.allDocuments = items; this.filter(this.query); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les documents.'); this.loading.set(false); }
    });
  }

  private filter(value: string) {
    const term = value.trim().toLocaleLowerCase('fr');
    this.docs.set(term ? this.allDocuments.filter(item =>
      `${item.title} ${item.description ?? ''} ${item.fileName}`.toLocaleLowerCase('fr').includes(term)) : this.allDocuments);
  }
}
