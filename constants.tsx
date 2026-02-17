
import React from 'react';
import { 
  Radar, 
  Lightbulb, 
  HelpCircle, 
  Users, 
  Briefcase, 
  Zap, 
  ShoppingBag, 
  Layout, 
  FileText,
  Image as ImageIcon,
  Camera,
  Palette,
  Sparkles
} from 'lucide-react';
import { TaskDefinition } from './types';

export const TASK_DEFINITIONS: TaskDefinition[] = [
  {
    id: 1,
    name: "Radar Trend",
    icon: "Radar",
    description: "Trova 5 novità e trend quotidiani nel tuo settore per cavalcare l'attualità.",
    frequency: "Ogni mattina",
    suggestedDay: -1, // Every day
    prompt: "Trend Radar Daily: Ogni mattina, trova 5 novità calde o trend emergenti specifici per il settore [SETTORE] nella zona [ZONA]. Spiega perché sono rilevanti per il [CLIENTE_IDEALE] e come collegarli alla [OFFERTA_PRINCIPALE]."
  },
  {
    id: 2,
    name: "Angoli Bozze",
    icon: "Lightbulb",
    description: "Proponi 5 angoli comunicativi diversi per i tuoi post di domani.",
    frequency: "Ogni sera",
    suggestedDay: -1,
    prompt: "Content Angle Generator Daily: Ogni sera proponi 5 angoli d'attacco diversi per post social o blog. Includi un angolo basato sulla paura di perdere un vantaggio, uno basato sulla curiosità e uno basato sull'autorità nel settore [SETTORE]."
  },
  {
    id: 12,
    name: "Visual Istantaneo",
    icon: "Sparkles",
    description: "Genera immediatamente un'immagine professionale basata sulla strategia e un'idea veloce.",
    frequency: "Istantaneo",
    suggestedDay: -1,
    prompt: "Instant Visual Generator: Crea un'immagine fotorealistica di alta qualità per il settore [SETTORE] che catturi l'essenza di: [EXTRA_INPUT]. L'immagine deve essere ottimizzata per attirare il [CLIENTE_IDEALE] e mostrare i valori di [OFFERTA_PRINCIPALE]. IMPORTANTE: Fornisci SOLO un PROMPT DETTAGLIATO IN INGLESE preceduto da 'IMAGE_PROMPT:'."
  },
  {
    id: 11,
    name: "Visual Designer AI",
    icon: "Camera",
    description: "Genera prompt e immagini fotorealistiche professionali per i tuoi annunci e landing page.",
    frequency: "Strategico",
    suggestedDay: -1,
    prompt: "Visual Strategy Creator: Genera [NUM_POST] concept visuali potenti per il settore [SETTORE]. Per ogni concept: 1) Descrivi l'emozione che deve suscitare nel [CLIENTE_IDEALE], 2) Fornisci un PROMPT DETTAGLIATO IN INGLESE per l'immagine. IMPORTANTE: Scrivi il prompt esattamente dopo il tag 'IMAGE_PROMPT:'. Esempio: IMAGE_PROMPT: A cinematic shot of a professional dentist office... Focalizzati su [OFFERTA_PRINCIPALE]."
  },
  {
    id: 10,
    name: "Post Social & Immagini",
    icon: "Image",
    description: "Genera da 1 a 5 post social completi di caption magnetica e prompt per immagini AI basati sulle tue offerte.",
    frequency: "Settimanale",
    suggestedDay: 1,
    prompt: "Social Media Master: Genera [NUM_POST] post social (Instagram/Facebook) per il settore [SETTORE]. Per ogni post fornisci: 1) Una caption magnetica che includa l'offerta [OFFERTA_PRINCIPALE], 2) Una lista di hashtag pertinenti, 3) Un PROMPT DETTAGLIATO IN INGLESE per l'immagine. IMPORTANTE: Scrivi il prompt per l'immagine esattamente dopo il tag 'IMAGE_PROMPT:'. Esempio: IMAGE_PROMPT: A high quality photo of a modern restaurant... Formatta ogni post chiaramente."
  },
  {
    id: 3,
    name: "Obiezioni e Domande",
    icon: "HelpCircle",
    description: "Raccogli le 15 obiezioni più comuni e trasformale in contenuti educativi.",
    frequency: "Ogni mercoledì",
    suggestedDay: 3,
    prompt: "Objection and Question Mining Weekly: Raccogli 15 domande frequenti o obiezioni che il [CLIENTE_IDEALE] potrebbe avere riguardo alla [OFFERTA_PRINCIPALE]. Per ogni obiezione, fornisci una risposta che posizioni l'azienda come la soluzione definitiva."
  },
  {
    id: 4,
    name: "Competitor Intel",
    icon: "Users",
    description: "Analizza cosa fanno i tuoi concorrenti e trova il tuo angolo di attacco.",
    frequency: "Ogni giovedì",
    suggestedDay: 4,
    prompt: "Competitor Intel Weekly: Analizza i competitor [COMPETITOR]. Individua i loro punti deboli e suggerisci come l'azienda può differenziarsi focalizzandosi sull'obiettivo: [OBIETTIVO]."
  },
  {
    id: 5,
    name: "Casi Studio",
    icon: "Briefcase",
    description: "Trova 3 storie di successo o scenari ipotetici per dimostrare risultati reali.",
    frequency: "Ogni martedì",
    suggestedDay: 2,
    prompt: "Case Study Collection Weekly: Trova 3 casi studio o scenari di trasformazione reale per il settore [SETTORE]. Mostra il 'prima' (problema) e il 'dopo' (risultato ottenuto con l'offerta [OFFERTA_PRINCIPALE])."
  },
  {
    id: 6,
    name: "Hook & Headlines",
    icon: "Zap",
    description: "Genera 10 titoli magnetici che fermano lo scroll e attirano l'attenzione.",
    frequency: "Ogni lunedì",
    suggestedDay: 1,
    prompt: "Hook and Headline Swipe File Weekly: Genera 10 titoli/hook irresistibili per contenuti marketing. Usa formule provate come 'Come [RISULTATO] senza [DOLORE]' o 'Il segreto di [ZONA] per [OBIETTIVO]'."
  },
  {
    id: 7,
    name: "Generatore Offerte",
    icon: "ShoppingBag",
    description: "Idee per promozioni flash o pacchetti irresistibili per i tuoi clienti.",
    frequency: "Ogni venerdì",
    suggestedDay: 5,
    prompt: "Offer and Promo Generator Weekly: Proponi 5 idee di offerta irresistibile per la [OFFERTA_PRINCIPALE]. Includi bonus, garanzie e un elemento di urgenza/scarsità per massimizzare le [OBIETTIVO]."
  },
  {
    id: 8,
    name: "Framework Research",
    icon: "Layout",
    description: "Trova un framework di marketing applicabile al tuo business questa settimana.",
    frequency: "Ogni venerdì",
    suggestedDay: 5,
    prompt: "Framework Research Weekly: Individua un framework di marketing (es. AIDA, PAS, BAB) e applicalo integralmente per creare una sequenza di 3 email o post per vendere la [OFFERTA_PRINCIPALE]."
  },
  {
    id: 9,
    name: "Brief Settimanale",
    icon: "FileText",
    description: "Memo riassuntivo per la tua strategia di marketing della settimana.",
    frequency: "Ogni lunedì",
    suggestedDay: 1,
    prompt: "Weekly Executive Brief: Crea un memo strategico per la settimana. Riassumi i 3 pilastri su cui focalizzare la comunicazione nel settore [SETTORE] per attirare il [CLIENTE_IDEALE] e raggiungere l'obiettivo: [OBIETTIVO]."
  }
];

export const getIcon = (iconName: string, className?: string) => {
  switch (iconName) {
    case "Radar": return <Radar className={className} />;
    case "Lightbulb": return <Lightbulb className={className} />;
    case "HelpCircle": return <HelpCircle className={className} />;
    case "Users": return <Users className={className} />;
    case "Briefcase": return <Briefcase className={className} />;
    case "Zap": return <Zap className={className} />;
    case "ShoppingBag": return <ShoppingBag className={className} />;
    case "Layout": return <Layout className={className} />;
    case "FileText": return <FileText className={className} />;
    case "Image": return <ImageIcon className={className} />;
    case "Camera": return <Camera className={className} />;
    case "Palette": return <Palette className={className} />;
    case "Sparkles": return <Sparkles className={className} />;
    default: return <FileText className={className} />;
  }
};
