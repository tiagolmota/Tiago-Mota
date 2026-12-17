import { bootstrapApplication } from '@angular/platform-browser';
import { isDevMode, provideZonelessChangeDetection } from '@angular/core';
import { AppComponent } from './app.component';

bootstrapApplication(AppComponent, {
  providers: [provideZonelessChangeDetection()],
}).catch((err: unknown) => {
  // Full details only in development; production shows a generic message without stack traces.
  if (isDevMode()) console.error(err);
  document.body.textContent = 'Não foi possível carregar a aplicação. Recarregue a página.';
});
