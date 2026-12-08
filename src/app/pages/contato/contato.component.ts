import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { ServiceLayoutComponent } from '../../components/service-layout/service-layout.component';
import { ServicePageConfig } from '../../components/service-layout/service-layout.model';
import { FormsComponent } from '../../components/forms/forms.component';
import { MARCA } from '../../saltmere/config.js';

/**
 * A página de contato no visual novo: o mesmo layout das páginas de serviço
 * (topo, abertura com foto, rodapé, botões fixos, travessia), com o contato
 * direto e o formulário no meio.
 */
@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [TranslateModule, ServiceLayoutComponent, FormsComponent],
  templateUrl: './contato.component.html',
  styleUrl: './contato.component.scss',
})
export class ContatoComponent {
  readonly marca = MARCA;
  readonly tel = 'tel:' + MARCA.telefone.replace(/[^+\d]/g, '');

  readonly config: ServicePageConfig = {
    key: 'contato',
    navKey: 'navigation.contato',
    descriptionCount: 0,
    image: '',
    imageAlt: 'A proa de um navio porta-contêineres abrindo o mar',
    contato: true,
    tituloKey: 'contact.title',
    rotuloKey: 'contact.eyebrow',
  };
}
