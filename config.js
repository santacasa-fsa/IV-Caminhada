// ============================================================
// CONFIGURAÇÃO — cole aqui a URL do App da Web do Google Apps Script
// (termina em /exec). Veja o passo a passo no LEIA-ME.
// ============================================================
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxoxZzQ-OI1ezX0vmb8I8RooOPEQG4PnIis_Jht_QOEBadaK-Ug-W1FLvqcaNFfzijBkw/exec";

const INTRO = "Queremos saber o que você pensa sobre a Caminhada do Amor. A pesquisa é anônima, leva cerca de 2 minutos e não há respostas certas ou erradas.";

// Regras de desvio usadas abaixo
function conhece(a){ return a.conhece && a.conhece !== "Não conheço"; }
function nuncaParticipou(a){ return Array.isArray(a.edicoes) && a.edicoes.indexOf("Nunca participei") >= 0; }
function participou(a){ return conhece(a) && Array.isArray(a.edicoes) && a.edicoes.length > 0 && !nuncaParticipou(a); }

// type: "choice" (uma opção) | "multi" (várias) | "scale" (1 a 5) | "text" (aberta)
// other: true → mostra um campo "Qual?" quando "Outro" é marcado
// exclusive: opção que desmarca as demais (e vice-versa)
// showIf: a pergunta só aparece quando a regra é verdadeira
const QUESTIONS = [
  { id: "setor", type: "choice", label: "Setor", other: true,
    text: "Setor onde atua",
    options: ["Unacon", "Hospital Dom Pedro", "Centro Ambulatorial Benício Cavalcanti", "HCardio",
              "Outros ambulatórios", "Residência Médica", "Áreas administrativas / apoio", "Outro"] },

  { id: "conhece", type: "choice", label: "Conhecimento",
    text: "Você conhece a Caminhada do Amor?",
    options: ["Conheço bem", "Conheço um pouco", "Só ouvi falar", "Não conheço"] },

  { id: "como_soube", type: "multi", label: "Divulgação", other: true, showIf: conhece,
    text: "Como ficou sabendo dela?", hint: "Marque todas que se aplicam.",
    options: ["Colegas ou liderança", "WhatsApp ou comunicados internos", "Cartazes ou murais",
              "Redes sociais", "Imprensa", "Outro"] },

  { id: "objetivo", type: "choice", label: "Objetivo", other: true, showIf: conhece,
    text: "Na sua opinião, qual é o principal objetivo da Caminhada?",
    options: ["Conscientizar sobre a prevenção e o diagnóstico precoce do câncer", "Arrecadar recursos",
              "Incentivar a atividade física", "Integrar os colaboradores", "Não sei", "Outro"] },

  { id: "edicoes", type: "multi", label: "Participação", showIf: conhece,
    text: "De quais edições você participou?", hint: "Marque todas que se aplicam.",
    exclusive: "Nunca participei",
    options: ["2023", "2024", "2025", "2026", "Participei, mas não lembro o ano", "Nunca participei"] },

  { id: "como_participou", type: "multi", label: "Forma de participação", other: true, showIf: participou,
    text: "Como participou?", hint: "Marque todas que se aplicam.",
    options: ["Caminhando pela causa", "Na organização ou apoio", "Outro"] },

  { id: "experiencia", type: "scale", label: "Experiência", showIf: participou,
    text: "Como você avalia a sua experiência na Caminhada?" },
  
  { id: "nota_2026", type: "nps", label: "Nota 2026",
    showIf: function(a){ return conhece(a) && Array.isArray(a.edicoes) && a.edicoes.indexOf("2026") >= 0; },
    text: "De 0 a 10, que nota você daria para a Caminhada do Amor 2026?" },
  
  { id: "por_que_nao", type: "multi", label: "Motivos", other: true,
    showIf: function(a){ return conhece(a) && nuncaParticipou(a); },
    text: "Por que ainda não participou?", hint: "Marque todas que se aplicam.",
    options: ["Estava de plantão ou trabalhando", "Dia ou horário", "Transporte ou distância",
              "Não fiquei sabendo a tempo", "Ainda não trabalhava aqui", "Não tenho interesse", "Outro"] },

  { id: "apoio", type: "choice", label: "Apoio à causa",
    pre: "A Caminhada do Amor é promovida pela Santa Casa e une as campanhas Outubro Rosa e Novembro Azul.",
    text: "Quanto você apoia essa causa?",
    options: ["Totalmente", "Em parte", "Sou indiferente", "Não apoio"] },

  { id: "importancia", type: "choice", label: "Participação dos colaboradores",
    text: "Quão importante é, para você, a participação dos colaboradores?",
    options: ["Muito importante", "Importante", "Pouco importante", "Nada importante", "Não sei opinar"] },

  { id: "pretende", type: "choice", label: "2027",
    text: "Pretende participar em 2027?",
    options: ["Sim", "Talvez", "Não"] },

  { id: "o_que_faria", type: "multi", label: "O que faria participar", other: true,
    showIf: function(a){ return a.pretende === "Talvez" || a.pretende === "Não"; },
    text: "O que faria você participar?", hint: "Marque todas que se aplicam.",
    options: ["Liberação ou ajuste do plantão", "Outro dia ou horário", "Transporte",
              "Divulgação com mais antecedência", "Atividades para a família", "Outro"] },

  { id: "canais", type: "multi", label: "Canais de informação",
    text: "Por onde você prefere receber informações sobre as próximas edições?", hint: "Marque todas que se aplicam.",
    options: ["WhatsApp", "Comunicados internos", "Murais", "Redes sociais", "Liderança"] },

  { id: "sugestao", type: "text", label: "Sugestão", optional: true,
    text: "Quer deixar uma sugestão?" }
];

const SCALE_LABELS = { 1: "Muito ruim", 2: "Ruim", 3: "Regular", 4: "Boa", 5: "Excelente" };
