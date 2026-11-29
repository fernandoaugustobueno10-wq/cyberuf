import type {
  EducationalContent,
} from '../models/educational-content';

export const EDUCATIONAL_CONTENTS:
  readonly EducationalContent[] = [
    {
      id: 1,
      category: 'phishing',
      title: 'O que é phishing?',
      description:
        'Entenda como funcionam as tentativas de fraude digital e por que elas representam um risco no ambiente universitário.',
      sections: [
        {
          title: 'Conceito',
          text:
            'Phishing é uma forma de fraude na qual criminosos utilizam comunicações enganosas para induzir pessoas a revelar informações, acessar páginas fraudulentas ou realizar ações prejudiciais.',
        },
        {
          title: 'Engenharia social',
          text:
            'A engenharia social explora características do comportamento humano, como confiança, curiosidade, medo e urgência, para influenciar decisões.',
        },
        {
          title: 'No ambiente universitário',
          text:
            'Estudantes podem receber mensagens falsas relacionadas a matrículas, bolsas de estudo, bibliotecas, estágios ou serviços acadêmicos. O contexto familiar pode tornar uma fraude mais convincente.',
        },
      ],
      recommendations: [
        'Desconfie de solicitações inesperadas.',
        'Confirme informações pelos canais institucionais.',
        'Não compartilhe senhas ou códigos de autenticação.',
      ],
    },
    {
      id: 2,
      category: 'phishing',
      title: 'Como identificar phishing',
      description:
        'Reconheça sinais de alerta em e-mails, mensagens e páginas da internet.',
      sections: [
        {
          title: 'Remetente e endereço',
          text:
            'O nome exibido em uma mensagem não comprova a identidade do remetente. Verifique o endereço completo e compare seu domínio com os canais oficiais conhecidos.',
        },
        {
          title: 'Pressão emocional',
          text:
            'Ameaças de bloqueio de contas, benefícios inesperados e prazos extremamente curtos podem ser utilizados para dificultar uma análise cuidadosa.',
        },
        {
          title: 'Solicitações incomuns',
          text:
            'Pedidos de senhas, códigos de verificação, pagamentos ou documentos pessoais devem ser analisados com cautela, especialmente quando não foram solicitados pelo destinatário.',
        },
      ],
      recommendations: [
        'Analise o contexto antes de responder.',
        'Evite abrir anexos inesperados.',
        'Não considere uma mensagem confiável apenas por sua aparência profissional.',
        'Verifique a solicitação por um canal independente.',
      ],
    },
    {
      id: 3,
      category: 'privacy',
      title: 'LGPD e privacidade',
      description:
        'Conheça os fundamentos da proteção de dados pessoais e os direitos dos titulares.',
      sections: [
        {
          title: 'Dados pessoais',
          text:
            'Dados pessoais são informações relacionadas a uma pessoa natural identificada ou identificável. Nome, CPF, endereço eletrônico e número de matrícula podem se enquadrar nessa definição.',
        },
        {
          title: 'Lei Geral de Proteção de Dados',
          text:
            'A Lei nº 13.709/2018 estabelece regras para o tratamento de dados pessoais no Brasil, buscando proteger a privacidade, a liberdade e os direitos das pessoas.',
        },
        {
          title: 'Direitos dos titulares',
          text:
            'A LGPD prevê direitos como acesso às informações tratadas, correção de dados inexatos e conhecimento sobre seu compartilhamento. Outros direitos dependem das condições e hipóteses previstas na legislação.',
        },
      ],
      recommendations: [
        'Compartilhe apenas informações necessárias.',
        'Verifique a finalidade antes de fornecer seus dados.',
        'Leia os avisos de privacidade dos serviços utilizados.',
        'Procure os canais responsáveis pela proteção de dados da instituição quando necessário.',
      ],
    },
    {
      id: 4,
      category: 'prevention',
      title: 'Senhas e autenticação',
      description:
        'Aprenda a proteger suas contas acadêmicas e pessoais contra acessos indevidos.',
      sections: [
        {
          title: 'Senhas fortes e exclusivas',
          text:
            'Utilizar a mesma senha em serviços diferentes aumenta o impacto de um eventual comprometimento. Prefira senhas longas e exclusivas, geradas e armazenadas com auxílio de um gerenciador confiável.',
        },
        {
          title: 'Autenticação multifator',
          text:
            'A autenticação multifator acrescenta mecanismos de verificação ao acesso de uma conta. Quando disponíveis, chaves de segurança e passkeys oferecem maior resistência a determinadas formas de phishing.',
        },
        {
          title: 'Proteção das credenciais',
          text:
            'Senhas, códigos temporários e códigos de recuperação são informações que devem permanecer sob controle do titular da conta.',
        },
      ],
      recommendations: [
        'Utilize senhas diferentes para cada serviço.',
        'Ative a autenticação multifator.',
        'Nunca compartilhe códigos de verificação.',
        'Não aprove solicitações de acesso que você não iniciou.',
      ],
    },
    {
      id: 5,
      category: 'prevention',
      title: 'Navegação segura',
      description:
        'Desenvolva hábitos mais seguros ao utilizar páginas, serviços e dispositivos conectados.',
      sections: [
        {
          title: 'Verificação de endereços',
          text:
            'Antes de inserir informações em uma página, verifique o domínio apresentado. Endereços visualmente semelhantes aos de serviços conhecidos podem pertencer a organizações completamente diferentes.',
        },
        {
          title: 'Conexões protegidas',
          text:
            'O HTTPS protege a comunicação entre navegador e servidor, mas não garante que o responsável pela página seja confiável. Sites fraudulentos também podem utilizar HTTPS.',
        },
        {
          title: 'Dispositivos atualizados',
          text:
            'Atualizações de sistemas e navegadores corrigem falhas que podem ser exploradas por criminosos. Adote softwares de origem confiável e mantenha os dispositivos atualizados.',
        },
      ],
      recommendations: [
        'Acesse serviços acadêmicos por endereços conhecidos.',
        'Não ignore avisos de segurança do navegador.',
        'Mantenha o sistema operacional atualizado.',
        'Evite instalar programas de fontes desconhecidas.',
      ],
    },
    {
      id: 6,
      category: 'prevention',
      title: 'Como agir diante de uma fraude',
      description:
        'Conheça as medidas iniciais para reduzir os danos de um possível incidente de segurança.',
      sections: [
        {
          title: 'Interrompa a interação',
          text:
            'Ao identificar uma situação suspeita, interrompa o contato e evite fornecer novas informações ou realizar pagamentos.',
        },
        {
          title: 'Proteja as contas afetadas',
          text:
            'Caso tenha fornecido uma senha, utilize um dispositivo confiável e acesse diretamente o serviço oficial para alterá-la. Revise sessões ativas e configurações de recuperação.',
        },
        {
          title: 'Comunique o incidente',
          text:
            'Informe o setor responsável pela segurança da informação da instituição. Preserve evidências relevantes sem divulgar publicamente informações pessoais ou credenciais.',
        },
      ],
      recommendations: [
        'Interrompa o contato com o possível golpista.',
        'Altere credenciais comprometidas.',
        'Revogue sessões de acesso desconhecidas.',
        'Comunique o ocorrido aos responsáveis.',
        'Contate sua instituição financeira caso exista risco financeiro.',
      ],
    },
  ];