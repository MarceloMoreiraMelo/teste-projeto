# Clínica Elegance

Frontend demonstrativo para gestão de uma clínica de estética. Os dados serão fictícios e a persistência será feita no navegador, sem API ou backend nesta etapa.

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

- `src/components/common`: componentes visuais reutilizáveis.
- `src/config`: configurações compartilhadas.
- `src/data`: dados fictícios da demonstração.
- `src/contexts` e `src/hooks`: sessão compartilhada e acesso ao contexto.
- `src/models` e `src/types`: entidades e contratos do domínio.
- `src/pages`: telas agrupadas por área e perfil.
- `src/repositories/interfaces`: contratos de acesso aos dados.
- `src/repositories/local-storage`: persistência local e repositórios da demonstração.
- `src/routes`: rotas e controle de acesso.
- `src/services`: regras de negócio, sem dependência da interface.
- `src/styles`: paleta e estilos globais.
- `src/utils`: funções auxiliares.

Os contratos em `repositories/interfaces` permitem trocar a persistência local por uma API no futuro. Nenhuma tela deve acessar o LocalStorage diretamente.

## Responsividade

As telas usam uma abordagem mobile first: formulários e cartões ficam em uma coluna em telas estreitas e se reorganizam em grades conforme há mais espaço. Botões e campos podem se ajustar e quebrar linha sem exigir rolagem horizontal.

O layout foi verificado em larguras de 280 a 1920 pixels, incluindo celulares, tablets e desktops. Em telas baixas, o conteúdo continua acessível com rolagem vertical.

As datas digitadas nos formulários de agendamento e bloqueio usam o padrão brasileiro `DD/MM/AAAA` e podem ser escolhidas pelo botão de calendário ao lado do campo. O sistema converte esse valor para ISO internamente ao consultar e salvar os dados. Os horários usam o padrão de 24 horas (`HH:mm`); na agenda, botões oferecem opções de início e fim a cada 30 minutos.

## Contas demonstrativas

Use a senha `elegance24` com uma das contas fictícias:

- Cliente: `ana@clinicaelegance.test`
- Profissional: `helena@clinicaelegance.test`
- Administrador: `admin@clinicaelegance.test`

O cadastro de contas e a autenticação são apenas simulados. A senha de demonstração fica no código do frontend e não deve ser tratada como segredo ou usada em produção. A sessão guarda somente o identificador do usuário.

Os dados podem ser restaurados pelo botão na tela de acesso. O prazo mínimo para cancelar um agendamento é de 24 horas.

## Segurança e demonstração

Não use dados reais de saúde ou senhas reais. A autenticação e os dados locais são apenas demonstração e não substituem controles de segurança de um sistema em produção.

## Fluxos demonstrativos disponíveis

- Cadastro fictício e atualização de perfil de cliente.
- Anamnese demonstrativa com alerta de restrição e confirmação de autorização médica.
- Agendamento com cálculo da duração e consulta de horários livres, sem sobreposição com atendimentos ou bloqueios.
- Agenda diária e semanal para profissionais e administração, com cancelamento de atendimentos futuros.
- Bloqueio e liberação de horários futuros em intervalos de 30 minutos, sem conflitos com atendimentos ou outros bloqueios.
- Gestão administrativa de profissionais e agendamentos, com inativação sem apagar históricos.
- Consulta profissional de clientes com atendimento confirmado ou concluído, sem exibir dados de saúde.
- Consulta profissional à anamnese somente com atendimento confirmado/concluído e autorização explícita do cliente; a ficha é somente para leitura.
- Cancelamento pelo cliente com antecedência mínima de 24 horas.
- Consulta de próximos atendimentos e histórico.
- Gestão de procedimentos pela administração e pelos profissionais.
- Preço em reais nos procedimentos, salvo em centavos para evitar diferenças de arredondamento.
- Imagens JPG, PNG e WebP nos procedimentos. Administração e profissionais podem adicionar, trocar ou remover a imagem.

Excluir um procedimento é uma desativação lógica: ele deixa de aparecer para novos agendamentos, mas seus registros antigos são preservados. Administração e profissionais podem restaurar o procedimento pela tela de gestão.

## Limites da demonstração

As imagens enviadas ficam no LocalStorage como dados codificados e têm limite de 1 MB por arquivo; o espaço total do navegador é limitado. Se o armazenamento ficar cheio, a tela informa que a operação não foi salva. Os horários são simulados de segunda a sábado, das 9h às 18h, em intervalos de 30 minutos. Não há servidor, API, validação de documentos médicos ou garantia de segurança para dados pessoais. Use apenas as contas e informações fictícias da demonstração.
