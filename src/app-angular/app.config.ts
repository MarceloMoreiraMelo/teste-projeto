/* Registra as rotas e prepara a sessão antes de abrir as telas. */
import {
  inject,
  provideAppInitializer,
  provideZoneChangeDetection,
  type ApplicationConfig,
} from '@angular/core'
import { provideRouter } from '@angular/router'
import { rotas } from './app.routes'
import { EstadoAutenticacaoService } from './servicos/estado-autenticacao.service'

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(rotas),
    provideAppInitializer(() => inject(EstadoAutenticacaoService).inicializar()),
  ],
}
