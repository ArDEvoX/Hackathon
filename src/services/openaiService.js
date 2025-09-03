import OpenAI from 'openai';

class OpenAIService {
  constructor() {
    this.client = null;
    this.isInitialized = false;
  }

  initialize(apiKey) {
    if (!apiKey) {
      console.warn('OpenAI API key not provided');
      return false;
    }

    try {
      this.client = new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true // Pour utilisation côté client
      });
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize OpenAI:', error);
      return false;
    }
  }

  async generateCompletion(messages, options = {}) {
    if (!this.isInitialized) {
      throw new Error('OpenAI service not initialized');
    }

    const defaultOptions = {
      model: 'gpt-4',
      temperature: 0.7,
      max_tokens: 1000,
      ...options
    };

    try {
      const response = await this.client.chat.completions.create({
        messages,
        ...defaultOptions
      });

      return {
        success: true,
        content: response.choices[0].message.content,
        usage: response.usage
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async analyzeData(data, context = '') {
    const prompt = `
Analyse les données suivantes dans le contexte d'une application Daily Kaizen pour consultants :

Contexte: ${context}

Données: ${JSON.stringify(data, null, 2)}

Fournis une analyse structurée avec :
1. Insights clés (3-5 points)
2. Tendances identifiées
3. Recommandations d'actions (3-5 suggestions concrètes)
4. Alertes ou points d'attention

Réponds en français et sois concis mais précis.
`;

    return await this.generateCompletion([
      { role: 'system', content: 'Tu es un assistant IA spécialisé dans l\'analyse de données business et l\'amélioration continue (Kaizen). Tu aides les consultants à analyser les performances et suggérer des améliorations.' },
      { role: 'user', content: prompt }
    ]);
  }

  async generateTasks(context, objectives = []) {
    const prompt = `
Génère un plan d'action avec des tâches concrètes basé sur :

Contexte: ${context}
Objectifs: ${objectives.join(', ')}

Crée 5-8 tâches avec pour chacune :
- Titre clair et actionnable
- Description détaillée
- Priorité (Haute/Moyenne/Basse)
- Durée estimée en jours
- Responsable suggéré (rôle)
- Critères de succès

Format de réponse en JSON :
{
  "tasks": [
    {
      "title": "...",
      "description": "...",
      "priority": "Haute|Moyenne|Basse",
      "estimatedDays": number,
      "assignee": "...",
      "successCriteria": "..."
    }
  ]
}
`;

    return await this.generateCompletion([
      { role: 'system', content: 'Tu es un expert en gestion de projet et amélioration continue. Tu génères des plans d\'action structurés et réalisables.' },
      { role: 'user', content: prompt }
    ], { temperature: 0.5 });
  }

  async generateKPISuggestions(industry, businessType) {
    const prompt = `
Suggère des KPIs pertinents pour une entreprise :
- Secteur: ${industry}
- Type: ${businessType}

Propose 8-12 KPIs organisés par catégories :
1. Performance opérationnelle
2. Qualité
3. Satisfaction client
4. Efficacité

Pour chaque KPI, fournis :
- Nom du KPI
- Description
- Unité de mesure
- Fréquence de mesure recommandée
- Objectif type

Format JSON attendu.
`;

    return await this.generateCompletion([
      { role: 'system', content: 'Tu es un consultant en performance business spécialisé dans la définition de KPIs sectoriels.' },
      { role: 'user', content: prompt }
    ], { temperature: 0.3 });
  }

  async chatWithContext(message, context = {}) {
    const systemPrompt = `
Tu es l'assistant IA de l'application Daily Kaizen. Tu aides les consultants dans leur travail quotidien.

Contexte actuel:
- Module: ${context.module || 'Non spécifié'}
- Client: ${context.client || 'Non spécifié'}
- Données disponibles: ${JSON.stringify(context.data || {}, null, 2)}

Tu peux :
- Analyser des données
- Suggérer des améliorations
- Générer des tâches
- Créer des graphiques (en décrivant le type et les données)
- Répondre aux questions sur les KPIs et la performance

Réponds toujours en français, sois concis mais utile.
`;

    return await this.generateCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ]);
  }

  async summarizeMeeting(agendaItems, notes = '') {
    const prompt = `
Résume cette réunion Daily Kaizen :

Points à l'agenda:
${agendaItems.map((item, index) => `${index + 1}. ${item.text} (${item.duration}min) - ${item.completed ? 'Traité' : 'Non traité'}`).join('\n')}

Notes additionnelles: ${notes}

Fournis un résumé structuré avec :
1. Points clés discutés
2. Décisions prises
3. Actions à suivre (avec responsables si mentionnés)
4. Points reportés ou non traités
5. Recommandations pour la prochaine réunion

Sois concis mais complet.
`;

    return await this.generateCompletion([
      { role: 'system', content: 'Tu es un assistant spécialisé dans la synthèse de réunions et le suivi d\'actions.' },
      { role: 'user', content: prompt }
    ]);
  }
}

// Instance singleton
const openaiService = new OpenAIService();

export default openaiService;
