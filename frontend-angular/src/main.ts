import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .then(() => {
    if ('serviceWorker' in navigator) {
      const register = () => navigator.serviceWorker.register('/classflow-sw.js').catch(() => undefined);
      if (document.readyState === 'complete') void register();
      else window.addEventListener('load', () => void register(), { once: true });
    }
  })
  .catch((err) => console.error(err));
