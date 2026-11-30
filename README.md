# Clínica Elegance

Frontend demonstrativo para gestão de uma clínica de estética. A aplicação usa Angular, TypeScript, CSS e LocalStorage; não existe API nem backend nesta etapa.

## Requisitos

- Node.js e npm.

## Como executar

```bash
npm install
npm run dev
```

Para validar o projeto:

```bash
npm run build
npm run lint
```

## Organização do código

- `src/app-angular`: componentes, telas, rotas, guarda de acesso e estado da sessão Angular.
- `src/config`: configurações e regras de negócio compartilhadas.
- `src/data`: dados fictícios da demonstração.
- `src/models` e `src/types`: entidades e contratos do domínio.
- `src/repositories/interfaces`: contratos de acesso aos dados.
- `src/repositories/local-storage`: persistência local da demonstração.
- `src/services`: regras de negócio, sem dependência da interface.
- `src/styles`: paleta e estilos globais.
- `src/utils`: funções auxiliares.

As telas chamam serviços e repositórios para consultar ou alterar dados. Nenhum componente acessa o LocalStorage diretamente. Os contratos permitem substituir a persistência local por uma API REST no futuro.

## Contas demonstrativas

Use a senha `elegance24` com uma das contas fictícias:

- Cliente: `ana@clinicaelegance.test`
- Profissional: `helena@clinicaelegance.test`
- Administrador: `admin@clinicaelegance.test`

O cadastro e a autenticação são apenas simulados. A senha de demonstração fica no código do frontend e não deve ser tratada como segredo ou usada em produção. A sessão guarda somente o identificador do usuário.

Os dados podem ser restaurados pelo botão na tela de acesso. O prazo mínimo para cancelar um agendamento é de 24 horas.

## Funcionalidades demonstrativas

- Cadastro fictício, login simulado e permissões por perfil.
- Atualização de perfil e anamnese demonstrativa, com alertas e autorização médica.
- Vitrine de procedimentos com descrição, preço e imagem.
- Agendamento com cálculo da duração e consulta de horários livres, sem sobreposição com atendimentos ou bloqueios.
- Agenda diária e semanal para profissionais e administração.
- Bloqueio e liberação de horários futuros em intervalos de 30 minutos.
- Gestão de profissionais e agendamentos, com inativação sem apagar históricos.
- Consulta profissional de clientes com atendimento confirmado ou concluído e acesso somente de leitura à anamnese autorizada.
- Cancelamento pelo cliente ou gestão, respeitando a antecedência mínima de 24 horas.
- Cadastro, edição, arquivamento e restauração de procedimentos por profissionais e administração.
- Preços guardados em centavos para evitar diferenças de arredondamento.
- Imagens JPG, PNG e WebP nos procedimentos. Administração e profissionais podem adicionar, trocar ou remover imagens.

## Responsividade e limites

As telas usam uma abordagem mobile first e adaptam formulários, listas e agendas para celulares, tablets e desktops. Datas digitadas usam o formato `DD/MM/AAAA`; horários usam o padrão de 24 horas (`HH:mm`).

As imagens ficam no LocalStorage como dados codificados e têm limite de 1 MB por arquivo; o espaço total do navegador é limitado. Os horários são simulados de segunda a sábado, das 9h às 18h, em intervalos de 30 minutos. Não há servidor, API, validação de documentos médicos ou garantia de segurança para dados pessoais.

Não use dados reais de saúde ou senhas reais. A autenticação e os dados locais são apenas demonstração e não substituem controles de segurança de um sistema em produção.
