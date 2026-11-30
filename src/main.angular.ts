/* Inicia a aplicação Angular da Clínica Elegance. */
import { bootstrapApplication } from '@angular/platform-browser'
import { AppComponent } from './app-angular/app.component'
import { appConfig } from './app-angular/app.config'

bootstrapApplication(AppComponent, appConfig).catch((erro: unknown) => {
  console.error('Não foi possível iniciar a aplicação Angular.', erro)
})
