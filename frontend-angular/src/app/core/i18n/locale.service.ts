import { HttpClient } from '@angular/common/http';import { Injectable,inject,signal } from '@angular/core';
export type Locale='fr'|'en'|'ar';
@Injectable({providedIn:'root'}) export class LocaleService{private readonly http=inject(HttpClient);readonly locale=signal<Locale>('fr');private readonly values=signal<Record<string,string>>({});
 setLocale(locale:Locale){this.locale.set(locale);if(typeof document!=='undefined'){document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';}if(typeof localStorage!=='undefined')localStorage.setItem('classflow-locale',locale);this.http.get<Record<string,string>>(`/i18n/${locale}.json`).subscribe({next:x=>this.values.set(x)});}
 loadPreferences(){this.http.get<{locale:Locale}>('/api/account/preferences').subscribe({next:p=>this.setLocale(p.locale||'fr'),error:()=>this.setLocale((typeof localStorage!=='undefined'?(localStorage.getItem('classflow-locale') as Locale):null)||'fr')});}
 text(key:string){return this.values()[key]??key;}
 constructor(){const saved=typeof localStorage!=='undefined'?localStorage.getItem('classflow-locale'):null;this.setLocale(saved==='en'||saved==='ar'?saved:'fr');}}
