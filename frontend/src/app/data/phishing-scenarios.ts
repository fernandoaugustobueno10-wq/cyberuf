import { PhishingScenario } from '../models/phishing-scenario';

export const PHISHING_SCENARIOS: readonly PhishingScenario[] = [
  {
    id: 1,
    type: 'email',
    difficulty: 'easy',
    title: 'Atualização de senha acadêmica',
    sender: 'suporte@conta-academica.example',
    subject: 'Atualização urgente de senha',
    content:
      'Sua conta acadêmica poderá ser suspensa. ' +
      'A mensagem solicita a atualização imediata da senha ' +
      'em um endereço diferente do portal institucional.',
    classification: 'suspicious',
    explanation:
      'A mensagem utiliza urgência e ameaça de suspensão ' +
      'para induzir o estudante a tomar uma decisão precipitada.',
    indicators: [
      'Remetente não reconhecido.',
      'Ameaça de suspensão da conta.',
      'Solicitação inesperada de atualização de senha.',
    ],
    recommendation:
      'Acesse diretamente o portal institucional conhecido ' +
      'e confirme a necessidade de atualização.',
  },
  {
    id: 2,
    type: 'email',
    difficulty: 'easy',
    title: 'Aviso da biblioteca',
    sender: 'biblioteca@universidade.example',
    subject: 'Lembrete de devolução de livro',
    content:
      'Olá! Este é um lembrete de que o prazo de devolução ' +
      'do livro emprestado termina nesta semana. ' +
      'Consulte sua situação diretamente no portal da biblioteca.',
    classification: 'legitimate',
    explanation:
      'No contexto fictício apresentado, a mensagem informa ' +
      'um procedimento esperado e não solicita dados sensíveis.',
    indicators: [
      'Comunicação relacionada a uma atividade acadêmica.',
      'Ausência de solicitação de credenciais.',
      'Orientação para consultar o portal conhecido.',
    ],
    recommendation:
      'Consulte o empréstimo diretamente no sistema da biblioteca.',
  },
  {
    id: 3,
    type: 'message',
    difficulty: 'medium',
    title: 'Oferta de bolsa de estudos',
    sender: 'Contato desconhecido',
    subject: 'Oferta inesperada de bolsa',
    content:
      'Uma mensagem de um contato desconhecido informa ' +
      'que você foi selecionado para uma bolsa de estudos ' +
      'e solicita dados pessoais e pagamento antecipado.',
    classification: 'suspicious',
    explanation:
      'Ofertas inesperadas que exigem pagamento ou dados ' +
      'pessoais sem confirmação institucional apresentam riscos.',
    indicators: [
      'Contato desconhecido.',
      'Oferta não solicitada.',
      'Exigência de pagamento antecipado.',
    ],
    recommendation:
      'Verifique a existência do programa nos canais ' +
      'oficiais da instituição antes de responder.',
  },
  {
    id: 4,
    type: 'email',
    difficulty: 'medium',
    title: 'Lembrete de matrícula',
    sender: 'secretaria@universidade.example',
    subject: 'Período de matrícula',
    content:
      'Informamos que o período de matrícula começa ' +
      'na próxima semana. Consulte o calendário acadêmico ' +
      'e realize o procedimento pelo sistema habitual.',
    classification: 'legitimate',
    explanation:
      'A comunicação apresenta uma orientação acadêmica ' +
      'esperada, sem exigir informações pessoais por e-mail.',
    indicators: [
      'Finalidade acadêmica clara.',
      'Ausência de solicitação de pagamento.',
      'Orientação para utilizar o sistema habitual.',
    ],
    recommendation:
      'Confirme as datas no calendário acadêmico oficial.',
  },
  {
    id: 5,
    type: 'email',
    difficulty: 'medium',
    title: 'Bloqueio de conta acadêmica',
    sender: 'verificacao@acesso-externo.example',
    subject: 'Aviso de bloqueio de acesso',
    content:
      'Uma mensagem informa que atividades incomuns ' +
      'foram identificadas na conta acadêmica e solicita ' +
      'o envio de informações de autenticação.',
    classification: 'suspicious',
    explanation:
      'A solicitação de informações de autenticação ' +
      'por e-mail é um sinal importante de possível fraude.',
    indicators: [
      'Remetente externo desconhecido.',
      'Ameaça de bloqueio.',
      'Solicitação de informações de autenticação.',
    ],
    recommendation:
      'Não compartilhe informações de autenticação. ' +
      'Entre em contato com o suporte institucional.',
  },
  {
    id: 6,
    type: 'message',
    difficulty: 'easy',
    title: 'Manutenção programada',
    sender: 'Canal institucional fictício',
    subject: 'Manutenção dos sistemas',
    content:
      'Os sistemas acadêmicos poderão ficar temporariamente ' +
      'indisponíveis durante uma manutenção programada. ' +
      'Nenhuma ação é necessária por parte dos estudantes.',
    classification: 'legitimate',
    explanation:
      'A mensagem possui caráter informativo e não ' +
      'solicita credenciais, pagamentos ou ações urgentes.',
    indicators: [
      'Finalidade informativa.',
      'Ausência de solicitações sensíveis.',
      'Nenhuma ação exigida do estudante.',
    ],
    recommendation:
      'Consulte os canais institucionais para confirmar o aviso.',
  },
  {
    id: 7,
    type: 'website',
    difficulty: 'hard',
    title: 'Página de autenticação desconhecida',
    sender: 'Página externa fictícia',
    subject: 'Verificação de acesso acadêmico',
    displayedUrl: 'https://acesso-externo.example',
    content:
      'Uma página desconhecida afirma representar o portal ' +
      'acadêmico e solicita informações de autenticação. ' +
      'O endereço apresentado não corresponde ao portal habitual.',
    classification: 'suspicious',
    explanation:
      'Uma aparência familiar ou o uso de HTTPS não ' +
      'garantem que uma página seja legítima. ' +
      'É fundamental verificar o domínio.',
    indicators: [
      'Domínio diferente do endereço esperado.',
      'Solicitação de informações sensíveis.',
      'Origem da página não confirmada.',
    ],
    recommendation:
      'Feche a página e acesse o portal acadêmico ' +
      'por um endereço previamente conhecido.',
  },
  {
    id: 8,
    type: 'website',
    difficulty: 'medium',
    title: 'Calendário acadêmico',
    sender: 'Portal institucional fictício',
    subject: 'Consulta de datas acadêmicas',
    displayedUrl: 'https://universidade.example/calendario',
    content:
      'Uma página pública do portal acadêmico conhecido ' +
      'apresenta datas de matrícula, avaliações, recessos ' +
      'e demais atividades do semestre.',
    classification: 'legitimate',
    explanation:
      'No cenário apresentado, a página pertence ao portal ' +
      'previamente conhecido e disponibiliza informações públicas.',
    indicators: [
      'Endereço compatível com o contexto apresentado.',
      'Conteúdo público de caráter informativo.',
      'Ausência de solicitação de credenciais.',
    ],
    recommendation:
      'Utilize o calendário disponibilizado pela instituição.',
  },
  {
    id: 9,
    type: 'message',
    difficulty: 'hard',
    title: 'Solicitação de código de verificação',
    sender: 'Contato não verificado',
    subject: 'Confirmação de identidade',
    content:
      'Um contato afirma fazer parte do suporte técnico ' +
      'e solicita o compartilhamento de um código ' +
      'de autenticação recebido pelo estudante.',
    classification: 'suspicious',
    explanation:
      'Códigos de autenticação são informações sensíveis. ' +
      'Compartilhá-los pode permitir acessos indevidos.',
    indicators: [
      'Identidade do contato não confirmada.',
      'Solicitação de código de autenticação.',
      'Procedimento de segurança incomum.',
    ],
    recommendation:
      'Nunca compartilhe códigos de autenticação. ' +
      'Confirme a situação diretamente com o suporte oficial.',
  },
  {
    id: 10,
    type: 'website',
    difficulty: 'hard',
    title: 'Orientação sobre autenticação',
    sender: 'Central de ajuda institucional fictícia',
    subject: 'Proteção adicional da conta',
    displayedUrl: 'https://universidade.example/seguranca',
    content:
      'A central de ajuda apresenta orientações sobre ' +
      'autenticação multifator e recomenda utilizar ' +
      'as configurações de segurança do portal conhecido.',
    classification: 'legitimate',
    explanation:
      'A página possui finalidade educativa e orienta ' +
      'o estudante a utilizar mecanismos de proteção ' +
      'sem solicitar o compartilhamento de credenciais.',
    indicators: [
      'Conteúdo educativo.',
      'Ausência de solicitação de códigos ou senhas.',
      'Orientação para utilizar configurações conhecidas.',
    ],
    recommendation:
      'Ative a autenticação multifator quando disponível ' +
      'e mantenha seus métodos de recuperação atualizados.',
  },
];