import React, { useState } from 'react';

// Chave da API do Gemini (deve ser preenchida pelo ambiente de execução)
const apiKey = "AQ.Ab8RN6LZqWOfZhBRHmP83nnmiqE6O94m4g7zhHCsW-M0eNBPbg";

// Ícones SVG personalizados
const SearchIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
  </svg>
);

const ShieldIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
  </svg>
);

const FileTextIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
  </svg>
);

const AlertTriangleIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
  </svg>
);

const CheckCircleIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
  </svg>
);

const ArrowRightIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
  </svg>
);

const SparklesIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const Spinner = ({ className = "w-5 h-5 animate-spin" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMethodStep, setActiveMethodStep] = useState(0);
  
  // Modos do Simulador: 'guiado' ou 'ia'
  const [simulatorMode, setSimulatorMode] = useState('guiado');

  // Estados do Simulador Guiado
  const [clientType, setClientType] = useState('comprador');
  const [propertyArea, setPropertyArea] = useState('medio');
  const [manifestations, setManifestations] = useState({
    trincas: false,
    infiltracao: false,
    entregaChaves: false,
    reformaGeral: false,
  });

  // Estados do Simulador IA
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');

  // Estados dos Acordeões de FAQ e Chat IA
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [faqAiInput, setFaqAiInput] = useState('');
  const [faqAiLoading, setFaqAiLoading] = useState(false);
  const [faqAiAnswer, setFaqAiAnswer] = useState('');
  const [faqAiError, setFaqAiError] = useState('');

  // Estados do Formulário de Contato
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  // --- FUNÇÕES AUXILIARES DA API GEMINI ---
  const fetchWithRetry = async (url, options) => {
    const delays = [1000, 2000, 4000, 8000, 16000];
    for (let i = 0; i < 5; i++) {
      try {
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
        return await response.json();
      } catch (err) {
        if (i === 4) throw err;
        await new Promise(r => setTimeout(r, delays[i]));
      }
    }
  };

const handleAiDiagnosis = async () => {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    setAiError('');
    setAiResult(null);

    const prompt = aiInput;
    const systemInstruction = `Você atua como a inteligência artificial de triagem técnica do Engenheiro Civil Keller Kiiota, especialista em Engenharia Diagnóstica. Sua função é analisar o relato de um cliente sobre um problema no imóvel e fornecer um pré-diagnóstico de forma clara, técnica e profissional. Sempre faça a ressalva de que esta é uma hipótese inicial e requer validação in loco pelo Eng. Keller. Os serviços disponíveis são: 'Recebimento de Imóveis Novos', 'Laudos de Patologias', 'Vistorias Cautelares', 'Inspeção Predial Geral', 'Avaliação de Imóveis', 'Assistência Técnica Judicial'.`;
    
    // CORREÇÃO DEFINITIVA: O parâmetro ?key= volta para a URL utilizando o endpoint correto :generateContent
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      systemInstruction: { parts: [{ text: systemInstruction }] },
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            analise: { type: "STRING", description: "Sua pré-análise técnica do problema relatado, passando autoridade." },
            urgencia: { type: "STRING", description: "Apenas uma destas opções exatas: 'Alta', 'Média', ou 'Baixa'" },
            servico: { type: "STRING", description: "Nome do serviço ideal do Keller para este caso." },
            whatsapp: { type: "STRING", description: "Uma sugestão de mensagem em primeira pessoa (do cliente para o Keller) para enviar no WhatsApp pedindo um orçamento." }
          },
          required: ["analise", "urgencia", "servico", "whatsapp"]
        }
      }
    };

    try {
      const result = await fetchWithRetry(url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
          // A autorização via cabeçalho 'Bearer' foi removida daqui!
        },
        body: JSON.stringify(payload)
      });

      const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;
      if (textResponse) {
        setAiResult(JSON.parse(textResponse));
      } else {
        throw new Error("Resposta inválida da API.");
      }
    } catch (err) {
      setAiError("Não foi possível gerar a análise no momento. Por favor, tente novamente ou entre em contato diretamente.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiFaq = async (e) => {
    e.preventDefault();
    if (!faqAiInput.trim()) return;
    setFaqAiLoading(true);
    setFaqAiError('');
    setFaqAiAnswer('');

    const systemInstruction = `Você é o assistente virtual do site do Eng. Keller Kiiota (Especialista em Engenharia Diagnóstica). Responda à dúvida do usuário de forma clara, educada, persuasiva e técnica. Incentive o agendamento de uma vistoria técnica com o Keller caso seja uma dúvida sobre patologias ou anomalias em imóveis. Seja conciso (máximo 2 parágrafos).`;

    // CORREÇÃO DEFINITIVA: O parâmetro ?key= volta para a URL utilizando o endpoint correto :generateContent
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [{ parts: [{ text: faqAiInput }] }],
      systemInstruction: { parts: [{ text: systemInstruction }] }
    };

    try {
      const result = await fetchWithRetry(url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
          // A autorização via cabeçalho 'Bearer' foi removida daqui!
        },
        body: JSON.stringify(payload)
      });

      const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;
      if (textResponse) {
        setFaqAiAnswer(textResponse);
      } else {
        throw new Error("Resposta inválida da API.");
      }
    } catch (err) {
      setFaqAiError("Ocorreu um erro ao consultar o assistente. Tente novamente mais tarde.");
    } finally {
      setFaqAiLoading(false);
    }
  };
  
  // --- FUNÇÕES DA INTERFACE ---
  const toggleManifestation = (key) => {
    setManifestations(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getRecommendedService = () => {
    if (clientType === 'comprador') {
      return {
        title: "Vistoria de Recebimento de Imóveis Novos",
        description: "Análise técnica minuciosa antes da entrega das chaves. Investigamos se a construtora cumpriu todas as normas e o memorial descritivo, prevenindo problemas ocultos nos acabamentos, instalações e nivelamentos.",
        relevance: "Protege o seu investimento inicial e garante poder de negociação técnica imediata perante a construtora."
      };
    }
    if (clientType === 'sindico') {
      return {
        title: "Inspeção Predial de Conformidade & Plano Diretor de Manutenção",
        description: "Diagnóstico completo de todos os sistemas comuns do edifício. Avaliação de estruturas, redes elétricas/hidráulicas, impermeabilizações e rotas de manutenção para mitigar responsabilidades civis do síndico.",
        relevance: "Garante amparo jurídico absoluto para a administração do condomínio e proteção total do patrimônio comum."
      };
    }
    if (clientType === 'advogado') {
      return {
        title: "Laudo Técnico Cautelar de Vizinhança & Assistência Técnica Pericial",
        description: "Construção de provas técnicas sólidas de engenharia, mitigação de riscos em obras vizinhas ou atuação dedicada como assistente técnico em processos de patologias construtivas.",
        relevance: "Fornece segurança jurídica impenetrável fundamentada estritamente em ensaios normativos e evidências."
      };
    }
    
    if (manifestations.infiltracao || manifestations.trincas) {
      return {
        title: "Laudo de Diagnóstico de Manifestações Patológicas",
        description: "Investigação aprofundada para mapear a causa exata de fissuras, umidades ou infiltrações complexas. Determinamos a origem real do problema, o método corretivo e as diretrizes de reparação.",
        relevance: "Evita gastos sucessivos em reformas cosméticas que apenas escondem os sintomas sem tratar a causa."
      };
    }
    return {
      title: "Vistoria Cautelar Locativa ou Consultoria Técnica",
      description: "Mapeamento rigoroso do estado de conservação do imóvel residencial ou comercial antes da assinatura de contratos de locação ou de grandes reformas.",
      relevance: "Prevenção ativa contra litígios futuros e depreciação patrimonial decorrente de desgaste preexistente."
    };
  };

  const handleGuidedWhatsappRedirect = (e) => {
    e.preventDefault();
    const service = getRecommendedService();
    const checkedIssues = Object.keys(manifestations).filter(k => manifestations[k]).map(k => {
      if (k === 'trincas') return 'Fissuras/Trincas';
      if (k === 'infiltracao') return 'Infiltrações/Umidades';
      if (k === 'entregaChaves') return 'Recebimento de Chaves';
      if (k === 'reformaGeral') return 'Laudo de Vizinhança';
      return k;
    }).join(', ');
    
    const message = encodeURIComponent(
      `Olá Eng. Keller Kiiota! Utilizei o simulador do seu site e gostaria de um orçamento para:\n\n` +
      `📌 *Serviço Recomendado:* ${service.title}\n` +
      `👤 *Perfil:* ${clientType.toUpperCase()}\n` +
      `📏 *Porte:* ${propertyArea === 'pequeno' ? 'Até 100m²' : propertyArea === 'medio' ? '100m² a 300m²' : 'Superior a 300m² / Condomínio'}\n` +
      `⚠️ *Sintomas Identificados:* ${checkedIssues || 'Avaliação Geral'}\n\n` +
      `Fico no aguardo do seu contato técnico!`
    );
    window.open(`https://api.whatsapp.com/send?phone=5512991814607&text=${message}`, '_blank');
  };

  const handleAiWhatsappRedirect = (e) => {
    e.preventDefault();
    if (!aiResult) return;
    const message = encodeURIComponent(aiResult.whatsapp);
    window.open(`https://api.whatsapp.com/send?phone=5512991814607&text=${message}`, '_blank');
  }

  const handleGeneralContactSubmit = (e) => {
    e.preventDefault();
    const messageText = encodeURIComponent(
      `Olá Keller! Gostaria de falar sobre um projeto.\n\n` +
      `👤 *Nome:* ${contactName}\n` +
      `📧 *E-mail:* ${contactEmail}\n` +
      `📞 *Contato:* ${contactPhone}\n` +
      `💬 *Mensagem:* ${contactMsg}`
    );
    window.open(`https://api.whatsapp.com/send?phone=5512991814607&text=${messageText}`, '_blank');
  };

  const methodSteps = [
    {
      num: "01",
      title: "Por que aconteceu?",
      subtitle: "INVESTIGAÇÃO DA CAUSA RAIZ",
      description: "Assim como nas investigações de segurança de alta complexidade, localizamos o fato gerador. Não nos limitamos a apontar uma mancha de umidade; identificamos a falha física ou química na camada impermeável ou na tubulação oculta com recurso à tecnologia especializada."
    },
    {
      num: "02",
      title: "Qual é a origem?",
      subtitle: "NEXO DE CAUSALIDADE",
      description: "Determinamos se a anomalia é devida a erro de execução do construtor (vício construtivo), falta de manutenção do condomínio, desgaste natural ou anomalia provocada por terceiros. Um passo crucial para a atribuição de responsabilidades financeiras."
    },
    {
      num: "03",
      title: "Existe risco envolvido?",
      subtitle: "MATRIZ DE GRAVIDADE",
      description: "Avaliamos a gravidade imediata e futura dos sintomas detectados. Classificamos o risco para a segurança física dos usuários, a estabilidade da estrutura e o impacto na depreciação financeira do imóvel."
    },
    {
      num: "04",
      title: "Qual a melhor solução?",
      subtitle: "PLANO DE RECUPERAÇÃO TÉCNICA",
      description: "Entregamos muito mais do que um relatório visual: fornecemos a diretriz técnica. Prescrevemos os métodos corretivos adequados, as normas regulamentadoras aplicáveis e os produtos ideais para resolver de vez o problema, evitando desperdícios financeiros."
    }
  ];

  const faqs = [
    {
      q: "O que diferencia a Engenharia Diagnóstica de uma vistoria visual comum?",
      a: "As vistorias comuns focam-se apenas em registrar anomalias aparentes. A Engenharia Diagnóstica investiga de forma científica o comportamento das estruturas e dos materiais de construção. Cruzamos sintomas visuais com o histórico da edificação, ensaios não destrutivos e normas técnicas para encontrar a verdadeira origem da patologia."
    },
    {
      q: "Por que motivo devo contratar uma vistoria de recebimento antes de aceitar o imóvel novo?",
      a: "No momento da entrega, as construtoras tendem a apressar o cliente para assinar o termo de recebimento. Contudo, deficiências graves em caimentos de água, prumos de paredes, quadros elétricos e isolamentos são invisíveis para quem não é da área. A nossa auditoria independente assegura que todas as falhas sejam corrigidas pela construtora antes que as chaves sejam entregues, salvaguardando a sua garantia legal."
    },
    {
      q: "Como atua o Engenheiro Keller Kiiota como Assistente Técnico em processos judiciais?",
      a: "Quando existe um litígio judicial sobre danos em um edifício, o juiz nomeia um perito judicial. A nossa função como Assistente Técnico da sua parte é formular quesitos estratégicos (perguntas técnicas) que guiem as respostas do perito, acompanhar as vistorias técnicas presenciais e emitir um parecer crítico rigoroso para fundamentar a estratégia do seu advogado."
    },
    {
      q: "Qual é a região de atuação para atendimento a condomínios e empresas?",
      a: "A nossa base operacional localiza-se em São José dos Campos – SP, com pronto atendimento em Jacareí, Taubaté, Caçapava e em toda a região do Vale do Paraíba, Litoral Norte e Grande São Paulo. Para projetos corporativos ou inspeções prediais de grande porte, avaliamos deslocamentos sob consulta."
    }
  ];

  return (
    <div 
      className="min-h-screen bg-white text-[#262624] antialiased selection:bg-[#D95204] selection:text-white"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Injeção da Fonte Google (Plus Jakarta Sans) */}
      <style dangerouslySetInnerHTML={{__html: `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,700&display=swap');`}} />

      {/* NAVEGAÇÃO CLEAN & WHITE */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#262624]/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-24">
            
            {/* Logo Oficial */}
            <div className="flex items-center">
              <a href="#inicio" className="flex items-center">
                <img 
                  src="logo_capa_google.png" 
                  alt="Keller Kiiota Engenharia Diagnóstica" 
                  className="h-60 md:h-64 object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'block';
                  }}
                />
                <div style={{ display: 'none' }} className="font-black text-xl text-[#262624] uppercase tracking-tighter">
                  Keller Kiiota <span className="text-[#D95204]">| Engenharia</span>
                </div>
              </a>
            </div>

            {/* Menu Desktop */}
            <div className="hidden md:flex space-x-8 items-center text-xs font-bold tracking-widest uppercase text-[#262624]">
              <a href="#inicio" className="hover:text-[#D95204] transition-colors duration-200">Início</a>
              <a href="#sobre" className="hover:text-[#D95204] transition-colors duration-200">O Especialista</a>
              <a href="#servicos" className="hover:text-[#D95204] transition-colors duration-200">Serviços</a>
              <a href="#metodo" className="hover:text-[#D95204] transition-colors duration-200">O Método</a>
              <a href="#simulador" className="hover:text-[#D95204] transition-colors duration-200 flex items-center space-x-1">
                <span>Simulador IA</span>
                <SparklesIcon className="w-3 h-3 text-[#D95204]" />
              </a>
              <a href="#contato" className="bg-[#D95204] hover:bg-[#D99255] text-white px-6 py-3 rounded shadow transition-all duration-300 hover:-translate-y-0.5">
                Contato Direto
              </a>
            </div>

            {/* Botão Menu Mobile */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-[#262624] hover:bg-[#F2F0EB] focus:outline-none transition-colors border border-[#262624]/10"
              >
                {mobileMenuOpen ? (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Menu Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-[#262624]/10 px-4 py-6 space-y-3 font-bold uppercase tracking-wider text-xs text-[#262624] shadow-lg">
            <a href="#inicio" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-4 rounded hover:bg-[#F2F0EB] transition-colors">Início</a>
            <a href="#sobre" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-4 rounded hover:bg-[#F2F0EB] transition-colors">O Especialista</a>
            <a href="#servicos" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-4 rounded hover:bg-[#F2F0EB] transition-colors">Serviços</a>
            <a href="#metodo" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-4 rounded hover:bg-[#F2F0EB] transition-colors">O Método</a>
            <a href="#simulador" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-4 rounded hover:bg-[#F2F0EB] transition-colors flex items-center justify-between">
              <span>Simulador IA</span>
              <SparklesIcon className="w-4 h-4 text-[#D95204]" />
            </a>
            <a href="#contato" onClick={() => setMobileMenuOpen(false)} className="block text-center mt-6 bg-[#D95204] hover:bg-[#D99255] text-white py-4 rounded font-black tracking-widest text-xs transition-colors">Contato Direto</a>
          </div>
        )}
      </nav>

      {/* HERO SECTION - WHITE SPACE COM DESTAQUES EM LARANJA E VERDE */}
      <header id="inicio" className="relative bg-white py-20 lg:py-32 overflow-hidden">
        
        {/* Linhas de grid sútis de engenharia em Carvão com baixa opacidade */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-light" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#262624" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-light)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            
            {/* Coluna Esquerda - Títulos e Call to Action */}
            <div className="lg:col-span-7 space-y-8">
              
              <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded border border-[#262624]/10 text-[10px] font-black uppercase tracking-widest text-[#D95204]">
                <span className="w-2 h-2 rounded-full bg-[#D95204] animate-pulse"></span>
                <span>Engenharia Diagnóstica • São José dos Campos &amp; Região</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-[1.05] text-[#262624]">
                Grandes prejuízos <br />
                <span className="text-[#D95204]">começam com</span> <br />
                pequenos sinais.
              </h1>
              
              <p className="text-base sm:text-lg text-[#262624]/70 max-w-xl leading-relaxed font-medium">
                Unimos a perícia tática das operações de inteligência à precisão técnica da engenharia civil para detectar anomalias, investigar patologias e proteger o seu patrimônio de forma definitiva.
              </p>

              {/* Botões */}
              <div className="flex flex-wrap gap-4 pt-2">
                <a href="#simulador" className="bg-[#D95204] hover:bg-[#D99255] text-white px-8 py-4 rounded font-extrabold tracking-wider text-xs uppercase shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex items-center space-x-2">
                  <span>Simular com IA ✨</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
                <a href="#sobre" className="bg-white border border-[#262624] hover:bg-[#262624] text-[#262624] hover:text-white px-8 py-4 rounded font-extrabold tracking-wider text-xs uppercase transition-all duration-300">
                  A Nossa Trajetória
                </a>
              </div>

              {/* Informações Rápidas */}
              <div className="pt-8 border-t border-[#262624]/10 grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div>
                  <span className="block text-xs uppercase tracking-widest text-[#23592B] font-bold">Registro Profissional</span>
                  <span className="block text-lg font-black text-[#262624] mt-1">CREA-SP Ativo</span>
                </div>
                <div>
                  <span className="block text-xs uppercase tracking-widest text-[#23592B] font-bold">Especialidade</span>
                  <span className="block text-lg font-black text-[#262624] mt-1">Gestão de Projetos</span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="block text-xs uppercase tracking-widest text-[#23592B] font-bold">Metodologia</span>
                  <span className="block text-lg font-black text-[#262624] mt-1">Investigação Ativa</span>
                </div>
              </div>

            </div>

            {/* Coluna Direita - Cartão de Autoridade (Clean) */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md bg-[#F2F0EB]/30 rounded-xl p-8 text-[#262624] shadow-xl border border-[#262624]/5 relative overflow-hidden">
                
                {/* Detalhe Superior Laranja */}
                <div className="absolute top-0 left-0 w-full h-1 bg-[#D95204]"></div>
                
                <div className="flex items-center space-x-4 mb-8 pt-4">
                  <div className="bg-white p-2 rounded-lg border border-[#262624]/10">
                    <img src="logo_capa_google.png" alt="Logo K" className="h-10 w-auto object-contain" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-wider uppercase leading-none text-[#262624]">Keller Kiiota</h3>
                    <span className="text-[10px] tracking-widest text-[#23592B] font-bold uppercase block mt-1">Engenheiro Civil &amp; Perito</span>
                  </div>
                </div>

                <div className="space-y-6 text-sm text-[#262624]/80 leading-relaxed">
                  <div className="bg-white p-5 rounded border border-[#262624]/5 border-l-4 border-l-[#D95204] shadow-sm">
                    <p className="italic font-bold text-[#262624] text-sm">
                      "Investigar para compreender, diagnosticar para resolver e proteger aquilo que as pessoas conquistaram com tanto esforço."
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center space-x-3 text-xs uppercase font-extrabold tracking-wide text-[#262624]">
                      <CheckCircleIcon className="w-5 h-5 text-[#23592B]" />
                      <span>Ensaios &amp; Laudos Conclusivos</span>
                    </div>
                    <div className="flex items-center space-x-3 text-xs uppercase font-extrabold tracking-wide text-[#262624]">
                      <CheckCircleIcon className="w-5 h-5 text-[#23592B]" />
                      <span>Auditorias de Recebimento de Imóveis</span>
                    </div>
                    <div className="flex items-center space-x-3 text-xs uppercase font-extrabold tracking-wide text-[#262624]">
                      <CheckCircleIcon className="w-5 h-5 text-[#23592B]" />
                      <span>Inspeção Predial em Condomínios</span>
                    </div>
                    <div className="flex items-center space-x-3 text-xs uppercase font-extrabold tracking-wide text-[#262624]">
                      <CheckCircleIcon className="w-5 h-5 text-[#23592B]" />
                      <span>Apoio Técnico a Processos Judiciais</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#262624]/10 flex items-center justify-between text-[10px] font-black tracking-widest uppercase">
                  <span className="text-[#23592B]">Engenharia Legal</span>
                  <span className="text-[#262624]/60">São José dos Campos</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </header>

      {/* STRIP DE CREDIBILIDADE - LOGOTIPOS / CERTIFICAÇÕES */}
      <section className="bg-[#F2F0EB] py-12 border-y border-[#262624]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center items-center">
            <div className="space-y-1">
              <span className="block text-xl font-black text-[#262624]">UNIVAP 2016</span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#23592B]">Engenharia Civil</span>
            </div>
            <div className="space-y-1 border-l border-[#262624]/10">
              <span className="block text-xl font-black text-[#262624]">MBA FAMEESP</span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#23592B]">Gestão de Projetos</span>
            </div>
            <div className="space-y-1 border-l border-[#262624]/10">
              <span className="block text-xl font-black text-[#262624]">Patologia</span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#23592B]">Método Marília Araújo</span>
            </div>
            <div className="space-y-1 border-l border-[#262624]/10">
              <span className="block text-xl font-black text-[#262624]">Curso Beta</span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#23592B]">Perícias e Avaliações</span>
            </div>
          </div>
        </div>
      </section>

      {/* O ENGENHEIRO INVESTIGADOR */}
      <section id="sobre" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-[#D95204] block">
                O ENQUADRAMENTO TÁTICO
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#262624] leading-tight">
                Análise técnica com mentalidade investigativa aplicada às estruturas.
              </h2>
              <div className="w-16 h-1 bg-[#23592B] rounded"></div>
              
              <div className="space-y-4 text-[#262624]/80 leading-relaxed font-medium">
                <p>
                  Sou o <strong className="text-[#262624]">Engenheiro Keller Michel Calderan Kiiota</strong>. Construí a minha trajetória profissional no planejamento estratégico, gestão operacional de alta segurança, inteligência corporativa e investigação de fraudes patrimoniais.
                </p>
                <p>
                  Na Engenharia Diagnóstica, emprego exatamente o mesmo raciocínio analítico: detectar os sintomas, recolher evidências indiscutíveis, analisar as causas físicas e químicas e emitir relatórios com fundamentação científica absoluta.
                </p>
                <p>
                  Especializei-me através do método de elite de patologia das construções da <strong className="text-[#262624]">Engenheira Marília Araújo (Dominando a Patologia)</strong>, aliando este conhecimento prático ao rigor legal das perícias judiciais do Curso Beta e à eficiência de planejamento do meu MBA.
                </p>
              </div>

              <div className="bg-[#F2F0EB]/50 p-6 rounded border border-[#262624]/5 shadow-sm space-y-2 mt-6 border-l-4 border-l-[#D95204]">
                <h4 className="font-black text-[#262624] tracking-wider uppercase text-xs flex items-center space-x-2">
                  <ShieldIcon className="w-5 h-5 text-[#D95204]" />
                  <span>Método Investigativo Ativo</span>
                </h4>
                <p className="text-xs text-[#262624]/70 leading-relaxed">
                  "Não apresentamos soluções paliativas ou relatórios visuais rasos. Descobrimos cientificamente o nexo de causalidade para estancar os custos reincidentes e proteger o seu investimento."
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-lg relative overflow-hidden">
                <h3 className="text-xs font-black uppercase text-[#262624] tracking-widest border-b border-[#262624]/10 pb-4 mb-6">
                  Credenciais de Engenharia
                </h3>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="bg-[#F2F0EB] text-[#23592B] p-2.5 rounded shrink-0 border border-[#262624]/5">
                      <ShieldIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#262624] uppercase tracking-wider">Engenheiro Civil Registrado</h4>
                      <p className="text-xs text-[#262624]/60 mt-1">Formação UNIVAP (CREA-SP 5070071085 - Ativo).</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="bg-[#F2F0EB] text-[#23592B] p-2.5 rounded shrink-0 border border-[#262624]/5">
                      <FileTextIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#262624] uppercase tracking-wider">MBA em Gestão de Projetos</h4>
                      <p className="text-xs text-[#262624]/60 mt-1">Controle rigoroso de cronogramas, custos e riscos estruturais.</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="bg-[#F2F0EB] text-[#23592B] p-2.5 rounded shrink-0 border border-[#262624]/5">
                      <AlertTriangleIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#262624] uppercase tracking-wider">Especialização em Patologia</h4>
                      <p className="text-xs text-[#262624]/60 mt-1">Diagnóstico avançado de fissuras, infiltrações e reabilitação técnica.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Região */}
              <div className="bg-white border border-[#262624]/10 p-6 rounded shadow-sm flex items-center space-x-4">
                <div className="bg-[#F2F0EB] text-[#D95204] p-3 rounded shrink-0 border border-[#262624]/5">
                  <SearchIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-xs uppercase tracking-wider text-[#262624]">Mobilidade Operacional</h4>
                  <p className="text-xs text-[#262624]/60 leading-relaxed mt-1">
                    Atuação em São José dos Campos, Vale do Paraíba e toda a região metropolitana.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PORTFÓLIO DE SERVIÇOS - WHITE SPACES E BORDAS SUTIS */}
      <section id="servicos" className="py-24 bg-white border-y border-[#262624]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mb-16 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-[#D95204] block">
              SERVIÇOS DE ELITE
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#262624]">
              O que fazemos pelo seu patrimônio.
            </h2>
            <div className="w-16 h-1 bg-[#23592B] rounded"></div>
            <p className="text-[#262624]/70 text-sm sm:text-base font-medium">
              Desenvolvemos laudos independentes, ensaios não destrutivos e diagnósticos de alta confiabilidade técnica para proprietários, condomínios e advogados.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Serviço 1 */}
            <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-sm hover:shadow-md hover:border-[#23592B] transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-black text-[#F2F0EB] group-hover:text-[#D99255] transition-colors duration-300">01</span>
                  <div className="text-[#D95204] bg-[#F2F0EB]/50 p-2.5 rounded border border-[#262624]/5">
                    <ShieldIcon className="w-6 h-6" />
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-[#262624]">Recebimento de Imóveis Novos</h3>
                <p className="text-xs sm:text-sm text-[#262624]/70 leading-relaxed">
                  Vistoria técnica detalhada antes de assinar a entrega das chaves da construtora. Detectamos erros de execução, falhas em revestimentos, nivelamentos e não conformidades normativas.
                </p>
              </div>
              <div className="pt-8">
                <a href="#simulador" className="inline-flex items-center space-x-2 text-[11px] font-black uppercase tracking-widest text-[#23592B] hover:text-[#D95204] transition-colors">
                  <span>Fazer Simulação</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Serviço 2 */}
            <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-sm hover:shadow-md hover:border-[#23592B] transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-black text-[#F2F0EB] group-hover:text-[#D99255] transition-colors duration-300">02</span>
                  <div className="text-[#D95204] bg-[#F2F0EB]/50 p-2.5 rounded border border-[#262624]/5">
                    <AlertTriangleIcon className="w-6 h-6" />
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-[#262624]">Laudos de Patologias</h3>
                <p className="text-xs sm:text-sm text-[#262624]/70 leading-relaxed">
                  Diagnóstico definitivo de fissuras, trincas, infiltrações complexas e umidade reincidente. Rastreabilidade física total da anomalia com ensaios não destrutivos.
                </p>
              </div>
              <div className="pt-8">
                <a href="#simulador" className="inline-flex items-center space-x-2 text-[11px] font-black uppercase tracking-widest text-[#23592B] hover:text-[#D95204] transition-colors">
                  <span>Fazer Simulação</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Serviço 3 */}
            <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-sm hover:shadow-md hover:border-[#23592B] transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-black text-[#F2F0EB] group-hover:text-[#D99255] transition-colors duration-300">03</span>
                  <div className="text-[#D95204] bg-[#F2F0EB]/50 p-2.5 rounded border border-[#262624]/5">
                    <FileTextIcon className="w-6 h-6" />
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-[#262624]">Vistorias Cautelares</h3>
                <p className="text-xs sm:text-sm text-[#262624]/70 leading-relaxed">
                  Salvaguarda jurídica do estado de conservação do imóvel antes do início de obras vizinhas ou antes de contratos de locação de alto valor.
                </p>
              </div>
              <div className="pt-8">
                <a href="#simulador" className="inline-flex items-center space-x-2 text-[11px] font-black uppercase tracking-widest text-[#23592B] hover:text-[#D95204] transition-colors">
                  <span>Fazer Simulação</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Serviço 4 */}
            <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-sm hover:shadow-md hover:border-[#23592B] transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-black text-[#F2F0EB] group-hover:text-[#D99255] transition-colors duration-300">04</span>
                  <div className="text-[#D95204] bg-[#F2F0EB]/50 p-2.5 rounded border border-[#262624]/5">
                    <svg className="w-6 h-6 text-[#D95204]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                    </svg>
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-[#262624]">Inspeção Predial Geral</h3>
                <p className="text-xs sm:text-sm text-[#262624]/70 leading-relaxed">
                  Avaliação exaustiva dos sistemas comuns do condomínio. Minimização de riscos de colapso, segurança contra incêndios e amparo total da responsabilidade civil dos síndicos.
                </p>
              </div>
              <div className="pt-8">
                <a href="#simulador" className="inline-flex items-center space-x-2 text-[11px] font-black uppercase tracking-widest text-[#23592B] hover:text-[#D95204] transition-colors">
                  <span>Fazer Simulação</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Serviço 5 */}
            <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-sm hover:shadow-md hover:border-[#23592B] transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-black text-[#F2F0EB] group-hover:text-[#D99255] transition-colors duration-300">05</span>
                  <div className="text-[#D95204] bg-[#F2F0EB]/50 p-2.5 rounded border border-[#262624]/5">
                    <svg className="w-6 h-6 text-[#D95204]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"></path>
                    </svg>
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-[#262624]">Avaliação de Imóveis</h3>
                <p className="text-xs sm:text-sm text-[#262624]/70 leading-relaxed">
                  Determinação do valor real de mercado de bens de acordo com a norma ABNT NBR 14653. Indispensável para inventários, partilhas e garantias de crédito.
                </p>
              </div>
              <div className="pt-8">
                <a href="#simulador" className="inline-flex items-center space-x-2 text-[11px] font-black uppercase tracking-widest text-[#23592B] hover:text-[#D95204] transition-colors">
                  <span>Fazer Simulação</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Serviço 6 */}
            <div className="bg-white p-8 rounded border border-[#262624]/10 shadow-sm hover:shadow-md hover:border-[#23592B] transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-black text-[#F2F0EB] group-hover:text-[#D99255] transition-colors duration-300">06</span>
                  <div className="text-[#D95204] bg-[#F2F0EB]/50 p-2.5 rounded border border-[#262624]/5">
                    <svg className="w-6 h-6 text-[#D95204]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 009 11.5a13.96 13.96 0 01-1.89-7.382c0-.771.06-1.528.175-2.271M12 11c1.744 2.772 2.753 6.054 2.753 9.571m-3.44-2.04l-.054-.09A13.916 13.916 0 0115 11.5a13.96 13.96 0 001.89-7.382c0-.771-.06-1.528-.175-2.271M6 11h12M12 4v1"></path>
                    </svg>
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-[#262624]">Assistência Técnica Judicial</h3>
                <p className="text-xs sm:text-sm text-[#262624]/70 leading-relaxed">
                  Defesa técnica contundente em ações litigiosas de engenharia. Formulação precisa de quesitos dirigidos ao perito judicial nomeado pelo juiz.
                </p>
              </div>
              <div className="pt-8">
                <a href="#simulador" className="inline-flex items-center space-x-2 text-[11px] font-black uppercase tracking-widest text-[#23592B] hover:text-[#D95204] transition-colors">
                  <span>Fazer Simulação</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* METODOLOGIA PASSO A PASSO INTERATIVA */}
      <section id="metodo" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-[#D95204] block">
                RIGOR METODOLÓGICO
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#262624]">
                Cada laudo segue a nossa matriz de investigação.
              </h2>
              <p className="text-[#262624]/80 text-sm font-medium leading-relaxed">
                Inspirado nos 3 C's da engenharia diagnóstica (Clareza da Carreira, Convicção Teórica e Confiança Prática), o nosso protocolo é focado em resultados tangíveis.
              </p>

              <div className="space-y-3 pt-4">
                {methodSteps.map((step, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveMethodStep(idx)}
                    className={`w-full text-left p-4 rounded border transition-all duration-300 flex items-center justify-between ${activeMethodStep === idx ? 'border-[#23592B] bg-white shadow-md scale-[1.02]' : 'border-[#262624]/10 bg-[#F2F0EB]/30 hover:border-[#262624]/20'}`}
                  >
                    <div>
                      <span className="block text-[10px] font-black text-[#D95204] uppercase tracking-widest">FASE {step.num}</span>
                      <span className="font-extrabold text-[#262624] text-sm tracking-wide mt-1">{step.title}</span>
                    </div>
                    <span className={`w-3 h-3 rounded-full ${activeMethodStep === idx ? 'bg-[#23592B]' : 'bg-[#F2F0EB]'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#F2F0EB]/30 rounded-xl p-8 lg:p-12 shadow-inner border border-[#262624]/5 relative min-h-[400px] flex flex-col justify-between overflow-hidden">
                
                <div className="absolute top-8 right-8 text-8xl font-black text-[#262624]/5 pointer-events-none select-none">
                  {methodSteps[activeMethodStep].num}
                </div>

                <div className="space-y-6 relative z-10">
                  <div className="inline-flex items-center space-x-2 bg-white px-3 py-1.5 rounded border border-[#262624]/10 text-[10px] font-black uppercase tracking-widest text-[#262624]">
                    <span className="w-2 h-2 rounded-full bg-[#23592B]"></span>
                    <span>Análise Investigativa Conclusiva</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-[#262624] leading-tight">
                      {methodSteps[activeMethodStep].title}
                    </h3>
                    <h5 className="text-[#D95204] font-bold text-xs uppercase tracking-widest">
                      {methodSteps[activeMethodStep].subtitle}
                    </h5>
                  </div>

                  <p className="text-[#262624]/80 leading-relaxed font-medium text-sm">
                    {methodSteps[activeMethodStep].description}
                  </p>
                </div>

                <div className="mt-8 pt-8 border-t border-[#262624]/10 flex flex-wrap items-center justify-between gap-4 relative z-10">
                  <div className="flex items-center space-x-2 text-xs font-bold text-[#262624]">
                    <CheckCircleIcon className="w-4 h-4 text-[#D95204]" />
                    <span>Emissão de ART obrigatória por laudo técnico</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* LEAD-GENERATION: SIMULADOR DE PERITAGEM TÉCNICA COM IA ✨ */}
      <section id="simulador" className="py-24 bg-[#F2F0EB]/30 border-t border-[#262624]/10 scroll-mt-20">
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          <div className="text-center mb-10 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-[#23592B] block">
              DIAGNÓSTICO IMEDIATO
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#262624] tracking-tight">
              Simulador Inteligente de Escopo Técnico
            </h2>
            <div className="w-12 h-1 bg-[#D95204] mx-auto rounded"></div>
            <p className="text-[#262624]/70 text-sm max-w-xl mx-auto font-medium">
              Utilize o formulário rápido ou descreva o problema para a nossa Inteligência Artificial recomendar as soluções ideais para o seu caso.
            </p>
          </div>

          {/* TABS DE MODO DE SIMULADOR */}
          <div className="flex justify-center mb-8">
            <div className="bg-white p-1 rounded-lg border border-[#262624]/10 shadow-sm inline-flex">
              <button 
                onClick={() => setSimulatorMode('guiado')}
                className={`px-6 py-2.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-300 ${simulatorMode === 'guiado' ? 'bg-[#262624] text-white shadow' : 'text-[#262624]/60 hover:text-[#262624]'}`}
              >
                Modo Rápido Guiado
              </button>
              <button 
                onClick={() => setSimulatorMode('ia')}
                className={`px-6 py-2.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center space-x-2 ${simulatorMode === 'ia' ? 'bg-[#23592B] text-white shadow' : 'text-[#262624]/60 hover:text-[#23592B]'}`}
              >
                <span>Análise por IA</span>
                <SparklesIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded border border-[#262624]/10 shadow-xl overflow-hidden">
            
            <div className={`border-b border-[#262624]/10 p-8 flex items-center justify-between ${simulatorMode === 'ia' ? 'bg-[#23592B] text-white' : 'bg-[#F2F0EB] text-[#262624]'}`}>
              <div>
                <h3 className="font-extrabold text-lg sm:text-xl uppercase tracking-wider">
                  {simulatorMode === 'ia' ? 'Pré-Diagnóstico com IA ✨' : 'Configure a sua Perícia'}
                </h3>
                <p className={`text-xs font-medium mt-1 ${simulatorMode === 'ia' ? 'text-white/80' : 'text-[#262624]/60'}`}>
                  {simulatorMode === 'ia' ? 'Descreva o problema e deixe nossa inteligência técnica analisar.' : 'Descubra a solução normativa que o seu imóvel necessita hoje.'}
                </p>
              </div>
              {simulatorMode === 'ia' && <SparklesIcon className="w-8 h-8 text-[#D95204]" />}
            </div>

            <div className="p-8 sm:p-12 space-y-10">
              
              {/* === MODO GUIADO === */}
              {simulatorMode === 'guiado' && (
                <>
                  <div className="space-y-4 animate-fade-in">
                    <label className="block text-xs font-black uppercase text-[#262624] tracking-widest">
                      1. Qual é o seu perfil de relação com o imóvel?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <button type="button" onClick={() => setClientType('comprador')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${clientType === 'comprador' ? 'bg-[#262624] border-[#262624] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>🔑 Comprador</button>
                      <button type="button" onClick={() => setClientType('proprietario')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${clientType === 'proprietario' ? 'bg-[#262624] border-[#262624] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>🏡 Proprietário</button>
                      <button type="button" onClick={() => setClientType('sindico')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${clientType === 'sindico' ? 'bg-[#262624] border-[#262624] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>🏢 Síndico</button>
                      <button type="button" onClick={() => setClientType('advogado')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${clientType === 'advogado' ? 'bg-[#262624] border-[#262624] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>⚖️ Jurídico</button>
                    </div>
                  </div>

                  <div className="space-y-4 animate-fade-in">
                    <label className="block text-xs font-black uppercase text-[#262624] tracking-widest">
                      2. Qual a dimensão aproximada da área?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button type="button" onClick={() => setPropertyArea('pequeno')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${propertyArea === 'pequeno' ? 'bg-[#23592B] border-[#23592B] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>🏘️ Até 100 m²</button>
                      <button type="button" onClick={() => setPropertyArea('medio')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${propertyArea === 'medio' ? 'bg-[#23592B] border-[#23592B] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>🏡 100 a 300 m²</button>
                      <button type="button" onClick={() => setPropertyArea('grande')} className={`p-4 rounded border text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 ${propertyArea === 'grande' ? 'bg-[#23592B] border-[#23592B] text-white shadow-md' : 'bg-white border-[#262624]/10 text-[#262624]/70 hover:border-[#262624]/30 hover:bg-[#F2F0EB]'}`}>🏢 Condomínios</button>
                    </div>
                  </div>

                  <div className="space-y-4 animate-fade-in">
                    <label className="block text-xs font-black uppercase text-[#262624] tracking-widest">
                      3. Selecione os sintomas observados no local:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div onClick={() => toggleManifestation('trincas')} className={`p-4 rounded border cursor-pointer flex items-center justify-between transition-all duration-200 ${manifestations.trincas ? 'bg-[#F2F0EB] border-[#D95204] text-[#D95204] font-bold' : 'bg-white border-[#262624]/10 text-[#262624]/80'}`}>
                        <span className="text-xs uppercase tracking-wider">Trincas, Fissuras ou Rachaduras</span>
                        <input type="checkbox" checked={manifestations.trincas} readOnly className="rounded text-[#D95204] h-4 w-4 border-[#262624]/20" />
                      </div>
                      <div onClick={() => toggleManifestation('infiltracao')} className={`p-4 rounded border cursor-pointer flex items-center justify-between transition-all duration-200 ${manifestations.infiltracao ? 'bg-[#F2F0EB] border-[#D95204] text-[#D95204] font-bold' : 'bg-white border-[#262624]/10 text-[#262624]/80'}`}>
                        <span className="text-xs uppercase tracking-wider">Infiltrações ou Umidade Persistente</span>
                        <input type="checkbox" checked={manifestations.infiltracao} readOnly className="rounded text-[#D95204] h-4 w-4 border-[#262624]/20" />
                      </div>
                      <div onClick={() => toggleManifestation('entregaChaves')} className={`p-4 rounded border cursor-pointer flex items-center justify-between transition-all duration-200 ${manifestations.entregaChaves ? 'bg-[#F2F0EB] border-[#D95204] text-[#D95204] font-bold' : 'bg-white border-[#262624]/10 text-[#262624]/80'}`}>
                        <span className="text-xs uppercase tracking-wider">Recebimento de Chaves</span>
                        <input type="checkbox" checked={manifestations.entregaChaves} readOnly className="rounded text-[#D95204] h-4 w-4 border-[#262624]/20" />
                      </div>
                      <div onClick={() => toggleManifestation('reformaGeral')} className={`p-4 rounded border cursor-pointer flex items-center justify-between transition-all duration-200 ${manifestations.reformaGeral ? 'bg-[#F2F0EB] border-[#D95204] text-[#D95204] font-bold' : 'bg-white border-[#262624]/10 text-[#262624]/80'}`}>
                        <span className="text-xs uppercase tracking-wider">Danos Provocados por Obras Vizinhas</span>
                        <input type="checkbox" checked={manifestations.reformaGeral} readOnly className="rounded text-[#D95204] h-4 w-4 border-[#262624]/20" />
                      </div>
                    </div>
                  </div>

                  {/* Resultado Dinâmico Guiado */}
                  <div className="bg-white rounded p-6 sm:p-8 border-2 border-dashed border-[#23592B] space-y-6 animate-fade-in mt-8">
                    <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-[#23592B]">
                      <SearchIcon className="w-5 h-5 text-[#23592B]" />
                      <span>Resultado da Configuração Técnica</span>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xl font-black text-[#262624] uppercase">{getRecommendedService().title}</h4>
                      <p className="text-xs sm:text-sm text-[#262624]/80 leading-relaxed font-medium">{getRecommendedService().description}</p>
                    </div>
                    <div className="bg-[#F2F0EB]/50 p-4 rounded border-l-4 border-[#D95204] text-xs text-[#262624]/80 space-y-1">
                      <strong className="text-[#D95204] uppercase font-black block tracking-wider">Por que este parecer importa?</strong>
                      <p className="font-medium leading-relaxed">{getRecommendedService().relevance}</p>
                    </div>
                    <div className="pt-4">
                      <button onClick={handleGuidedWhatsappRedirect} className="w-full bg-[#D95204] hover:bg-[#D99255] text-white font-black py-4 px-6 rounded shadow transition-all duration-300 flex items-center justify-center space-x-2 text-xs sm:text-sm uppercase tracking-widest hover:-translate-y-0.5">
                        <span>Enviar Configuração Via WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* === MODO IA === */}
              {simulatorMode === 'ia' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="space-y-2">
                    <label className="block text-sm font-black text-[#262624] tracking-wide">
                      Descreva detalhadamente o problema:
                    </label>
                    <p className="text-xs text-[#262624]/60 font-medium pb-2">Ex: "Comprei uma casa há 2 meses e toda vez que chove forte, aparece uma poça de água perto do rodapé da sala, e a pintura já está estufando."</p>
                    <textarea
                      rows="5"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="Conte-nos o que você está observando na estrutura..."
                      className="w-full px-4 py-4 bg-[#F2F0EB]/50 border border-[#262624]/10 rounded-lg text-sm text-[#262624] focus:outline-none focus:border-[#23592B] focus:bg-white transition-all font-medium resize-none shadow-inner"
                    />
                  </div>
                  
                  <button 
                    onClick={handleAiDiagnosis}
                    disabled={aiLoading || !aiInput.trim()}
                    className={`w-full font-black py-4 px-6 rounded shadow transition-all duration-300 flex items-center justify-center space-x-2 text-xs sm:text-sm uppercase tracking-widest ${aiLoading || !aiInput.trim() ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-[#23592B] hover:bg-[#1c4722] text-white hover:shadow-lg hover:-translate-y-0.5'}`}
                  >
                    {aiLoading ? (
                      <>
                        <Spinner />
                        <span>A IA está processando...</span>
                      </>
                    ) : (
                      <>
                        <SparklesIcon className="w-5 h-5" />
                        <span>Analisar Problema com IA ✨</span>
                      </>
                    )}
                  </button>

                  {aiError && (
                    <div className="bg-red-50 text-red-600 p-4 rounded border border-red-200 text-sm font-bold animate-fade-in">
                      {aiError}
                    </div>
                  )}

                  {/* Resultado IA */}
                  {aiResult && !aiLoading && (
                    <div className="bg-white rounded p-6 sm:p-8 border-2 border-dashed border-[#23592B] space-y-6 animate-fade-in mt-8 shadow-sm">
                      <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-[#23592B] border-b border-[#262624]/10 pb-3">
                        <SparklesIcon className="w-5 h-5 text-[#23592B]" />
                        <span>Pré-Diagnóstico Gerado por Inteligência Artificial</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <h4 className="text-[10px] uppercase font-black tracking-widest text-[#262624]/50">Serviço Recomendado</h4>
                          <p className="text-lg font-black text-[#262624]">{aiResult.servico}</p>
                        </div>
                        <div className="space-y-2 md:border-l md:border-[#262624]/10 md:pl-6">
                          <h4 className="text-[10px] uppercase font-black tracking-widest text-[#262624]/50">Nível de Urgência / Atenção</h4>
                          <span className={`inline-flex px-3 py-1 rounded text-xs font-bold uppercase tracking-widest ${
                            aiResult.urgencia.toLowerCase() === 'alta' ? 'bg-red-100 text-red-800 border border-red-200' :
                            aiResult.urgencia.toLowerCase() === 'média' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                            'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}>
                            {aiResult.urgencia}
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#F2F0EB]/50 p-5 rounded-lg border-l-4 border-[#D95204] space-y-2">
                        <h4 className="text-[#D95204] uppercase font-black text-[10px] tracking-wider block">Parecer Técnico Preliminar</h4>
                        <p className="text-sm font-medium text-[#262624]/80 leading-relaxed">{aiResult.analise}</p>
                      </div>

                      <div className="pt-4 space-y-3">
                        <button
                          onClick={handleAiWhatsappRedirect}
                          className="w-full bg-[#D95204] hover:bg-[#D99255] text-white font-black py-4 px-6 rounded shadow transition-all duration-300 flex items-center justify-center space-x-2 text-xs uppercase tracking-widest hover:-translate-y-0.5"
                        >
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.665.988 3.311 1.5 5.361 1.5 5.38 0 9.75-4.344 9.755-9.686.002-2.586-1.012-5.016-2.857-6.844-1.844-1.826-4.303-2.83-6.939-2.83-5.385 0-9.755 4.344-9.759 9.684-.001 2.152.569 4.14 1.761 5.813l-.986 3.59 3.665-.961zm11.391-7.15c-.29-.145-1.713-.846-1.979-.942-.266-.096-.46-.145-.653.145-.193.29-.748.942-.917 1.134-.169.192-.338.217-.628.072-1.39-.702-2.316-1.18-3.232-2.753-.243-.417.243-.387.697-1.29.073-.146.036-.271-.018-.38-.054-.109-.46-1.11-.63-1.522-.165-.397-.333-.343-.46-.35-.119-.006-.255-.007-.39-.007-.136 0-.358.05-.546.255-.188.205-.718.702-.718 1.712 0 1.01.733 1.986.835 2.124.103.137 1.442 2.202 3.493 3.085 1.21.522 1.64.6 2.23.51.353-.053 1.713-.7 1.953-1.378.24-.678.24-1.26.168-1.378-.072-.118-.265-.19-.554-.335z"/>
                          </svg>
                          <span>Enviar Pedido de Orçamento com IA</span>
                        </button>
                        <p className="text-[10px] text-center text-[#262624]/50 font-medium">A IA já redigiu uma mensagem profissional para você enviar ao engenheiro.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PERGUNTAS FREQUENTES & CHAT IA ✨ */}
      <section className="py-24 bg-white border-t border-[#262624]/10 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          <div className="text-center mb-16 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-[#23592B] block">
              DÚVIDAS &amp; RESPOSTAS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#262624]">
              O que você precisa saber
            </h2>
            <div className="w-12 h-1 bg-[#D95204] mx-auto rounded"></div>
          </div>

          <div className="space-y-4 mb-12">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="bg-white border border-[#262624]/10 rounded overflow-hidden shadow-sm transition-all duration-300 hover:border-[#D95204]">
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full text-left p-6 font-extrabold text-sm sm:text-base text-[#262624] flex justify-between items-center space-x-4 focus:outline-none"
                  >
                    <span>{faq.q}</span>
                    <span className="text-[#D95204] text-xl font-bold shrink-0">{isOpen ? '−' : '+'}</span>
                  </button>
                  
                  {isOpen && (
                    <div className="p-6 pt-0 text-xs sm:text-sm text-[#262624]/80 leading-relaxed font-medium bg-white animate-fade-in">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* CHAT IA PARA FAQ */}
          <div className="bg-[#F2F0EB]/30 border border-[#262624]/10 rounded-xl p-8 shadow-sm">
            <div className="flex items-center space-x-2 mb-4 text-[#262624]">
              <SparklesIcon className="w-6 h-6 text-[#23592B]" />
              <h3 className="font-extrabold text-lg uppercase tracking-wider">Ainda tem dúvidas? Pergunte à nossa IA ✨</h3>
            </div>
            <p className="text-sm text-[#262624]/70 font-medium mb-6">Nosso assistente virtual treinado pelo Eng. Keller está pronto para responder perguntas rápidas sobre patologias e serviços de engenharia.</p>
            
            <form onSubmit={handleAiFaq} className="flex flex-col sm:flex-row gap-3">
              <input 
                type="text"
                value={faqAiInput}
                onChange={(e) => setFaqAiInput(e.target.value)}
                placeholder="Ex: O que causa eflorescência na parede da garagem?"
                className="flex-grow px-4 py-3 bg-white border border-[#262624]/20 rounded text-sm text-[#262624] focus:outline-none focus:border-[#23592B] font-medium"
              />
              <button 
                type="submit"
                disabled={faqAiLoading || !faqAiInput.trim()}
                className={`py-3 px-6 rounded font-black text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center space-x-2 ${faqAiLoading || !faqAiInput.trim() ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-[#23592B] hover:bg-[#1c4722] text-white shadow-md hover:shadow-lg'}`}
              >
                {faqAiLoading ? <Spinner className="w-4 h-4 animate-spin" /> : <span>Perguntar</span>}
              </button>
            </form>

            {faqAiError && <p className="mt-4 text-xs font-bold text-red-600">{faqAiError}</p>}
            
            {faqAiAnswer && !faqAiLoading && (
              <div className="mt-6 bg-white p-5 rounded border-l-4 border-[#D95204] shadow-sm animate-fade-in space-y-2">
                <span className="text-[10px] font-black uppercase text-[#D95204] tracking-widest block">Resposta do Assistente Virtual ✨</span>
                <p className="text-sm font-medium text-[#262624]/80 leading-relaxed whitespace-pre-wrap">{faqAiAnswer}</p>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* CONTATO & FORMULÁRIO */}
      <section id="contato" className="py-24 bg-[#F2F0EB]/30 border-t border-[#262624]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <span className="text-xs font-black uppercase tracking-widest text-[#D95204] block">
                  CONTATO DIRETO
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#262624]">
                  Inicie o seu diagnóstico hoje.
                </h2>
                <p className="text-[#262624]/70 text-sm font-medium leading-relaxed">
                  Necessita de uma perícia técnica urgente em São José dos Campos ou precisa de um assistente para um processo complexo? Estamos disponíveis.
                </p>
              </div>

              <div className="space-y-4">
                
                <div className="flex items-center space-x-4 bg-white p-5 rounded border border-[#262624]/10 shadow-sm">
                  <div className="bg-[#F2F0EB] text-[#23592B] p-3 rounded shrink-0 border border-[#262624]/5">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                    </svg>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-widest text-[#262624]/60 font-extrabold">WhatsApp</span>
                    <a href="tel:5512991814607" className="font-extrabold text-sm text-[#262624] hover:text-[#D95204] transition-colors">(12) 99181-4607</a>
                  </div>
                </div>

                <div className="flex items-center space-x-4 bg-white p-5 rounded border border-[#262624]/10 shadow-sm">
                  <div className="bg-[#F2F0EB] text-[#23592B] p-3 rounded shrink-0 border border-[#262624]/5">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-widest text-[#262624]/60 font-extrabold">E-mail Técnico</span>
                    <a href="mailto:kellerkiiota@gmail.com" className="font-extrabold text-sm text-[#262624] hover:text-[#D95204] transition-colors">kellerkiiota@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-center space-x-4 bg-white p-5 rounded border border-[#262624]/10 shadow-sm">
                  <div className="bg-[#F2F0EB] text-[#23592B] p-3 rounded shrink-0 border border-[#262624]/5">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path>
                    </svg>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-widest text-[#262624]/60 font-extrabold">LinkedIn</span>
                    <a href="https://linkedin.com/in/kellerkiiota" target="_blank" rel="noopener noreferrer" className="font-extrabold text-sm text-[#262624] hover:text-[#D95204] transition-colors">/in/kellerkiiota</a>
                  </div>
                </div>

              </div>
            </div>

            <div className="lg:col-span-7 bg-white p-8 sm:p-12 rounded border border-[#262624]/10 shadow-xl">
              <h3 className="text-lg font-black text-[#262624] mb-6 border-b border-[#262624]/10 pb-4 uppercase tracking-wider">
                Envie uma mensagem instantânea
              </h3>

              <form onSubmit={handleGeneralContactSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-[#262624]/60 uppercase tracking-widest mb-1.5">Seu Nome</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-4 py-3.5 bg-[#F2F0EB]/50 border border-[#262624]/10 rounded text-sm text-[#262624] focus:outline-none focus:border-[#D95204] focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[#262624]/60 uppercase tracking-widest mb-1.5">WhatsApp</label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full px-4 py-3.5 bg-[#F2F0EB]/50 border border-[#262624]/10 rounded text-sm text-[#262624] focus:outline-none focus:border-[#D95204] focus:bg-white transition-all font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-[#262624]/60 uppercase tracking-widest mb-1.5">E-mail Principal</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-3.5 bg-[#F2F0EB]/50 border border-[#262624]/10 rounded text-sm text-[#262624] focus:outline-none focus:border-[#D95204] focus:bg-white transition-all font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-[#262624]/60 uppercase tracking-widest mb-1.5">Necessidade Técnica</label>
                  <textarea
                    rows="4"
                    required
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                    className="w-full px-4 py-3.5 bg-[#F2F0EB]/50 border border-[#262624]/10 rounded text-sm text-[#262624] focus:outline-none focus:border-[#D95204] focus:bg-white transition-all font-medium"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#D95204] hover:bg-[#D99255] text-white font-black py-4 px-6 rounded tracking-widest uppercase text-xs transition-all shadow-md hover:-translate-y-0.5"
                  >
                    Submeter Mensagem &amp; Conectar
                  </button>
                </div>
              </form>
            </div>

          </div>

        </div>
      </section>

      {/* FOOTER CLEAN E MINIMALISTA */}
      <footer className="bg-white text-[#262624]/80 border-t border-[#262624]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 items-start border-b border-[#262624]/10 pb-12">
            
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center space-x-3">
                <img src="logo_capa_google.png" alt="Keller Kiiota" className="h-10 w-auto" />
                <div className="border-l border-[#262624]/20 pl-3">
                  <span className="block font-black text-sm tracking-wider uppercase leading-none text-[#262624]">
                    Keller Kiiota
                  </span>
                  <span className="block text-[9px] uppercase tracking-widest text-[#23592B] font-black mt-1">
                    Engenharia Diagnóstica
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#262624]/70 max-w-sm leading-relaxed font-medium">
                Investigar para compreender, diagnosticar para resolver. Perícias e auditorias prediais com fundamento em ensaios rigorosos de engenharia civil.
              </p>
            </div>

            <div className="space-y-4">
              <h5 className="font-black text-[10px] uppercase text-[#D95204] tracking-widest">Serviços</h5>
              <ul className="text-xs text-[#262624]/70 space-y-2.5 font-medium">
                <li><a href="#servicos" className="hover:text-[#D95204] transition-colors">Recebimento de Imóveis</a></li>
                <li><a href="#servicos" className="hover:text-[#D95204] transition-colors">Laudos de Patologias</a></li>
                <li><a href="#servicos" className="hover:text-[#D95204] transition-colors">Inspeção Predial</a></li>
                <li><a href="#servicos" className="hover:text-[#D95204] transition-colors">Assistência Judicial</a></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h5 className="font-black text-[10px] uppercase text-[#D95204] tracking-widest">Localização</h5>
              <p className="text-xs text-[#262624]/70 leading-relaxed font-medium">
                São José dos Campos – SP<br />
                Vale do Paraíba &amp; Região<br />
                CREA-SP: 5070071085
              </p>
            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-[#262624]/60 font-bold uppercase tracking-widest">
            <div>
              &copy; {new Date().getFullYear()} Keller Kiiota.
            </div>
            <div className="flex space-x-6">
              <span className="text-[#23592B]">CREA-SP Ativo: 5070071085</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}