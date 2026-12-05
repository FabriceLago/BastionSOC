import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { CertificationTrack, SocModule } from '../types/soc';

export type Language = 'fr' | 'en' | 'es';

const STORAGE_KEY = 'bastion_soc_locale';

export const LANGUAGE_OPTIONS: Array<{ code: Language; shortLabel: string; nativeName: string }> = [
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español' }
];

function loadInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en' || saved === 'es') return saved;
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return 'fr';
}

const TRANSLATIONS = {
  fr: {
    localeTag: 'fr-FR',
    nav: {
      mainAria: 'Navigation principale',
      mobileAria: 'Navigation mobile',
      languageAria: 'Choisir la langue',
      parcours: 'Parcours SOC',
      labo: 'Labo Actif',
      terrain: 'Terrain SOC',
      certifications: 'Certifications',
      carnet: 'Carnet de Bord',
      securite: 'Compte & Sécurité',
      resumePrefix: 'Reprendre',
      labWord: 'Labo',
      moduleWord: 'Module'
    },
    mentor: {
      role: 'Maître de Stage SOC L3'
    },
    app: {
      lockedLabTitle: (num: string) => `Labo ${num} verrouillé par le Maître de Stage`,
      lockedLabDesc: (num: string, title: string, passPct: number) =>
        `Vous devez d’abord suivre le cours du Module ${num} (${title}) et réussir le contrôle théorique (minimum ${passPct}%) avant d’accéder à la simulation pratique.`,
      openModuleCourse: (num: string) => `Ouvrir le cours du Module ${num}`,
      footerBrand: 'Bastion SOC — Académie opérationnelle Analyste SOC L1 & L2',
      footerConnected: (name: string) => `Connecté : ${name} (synchronisé en base sécurisée)`,
      footerLocal: 'Progression sauvegardée localement · Connectez-vous pour synchroniser'
    },
    ranks: {
      l2Expert: 'Analyste SOC L2 Expert Validé',
      l2Confirmed: 'Analyste SOC L2 Confirmé',
      l1Ops: 'Analyste SOC L1 Opérationnel',
      preSoc: 'Junior Pré-SOC',
      preSocFull: 'Stagiaire Pré-SOC (Fondations acquises)',
      level0: 'Stagiaire Niveau 0'
    },
    curriculum: {
      eyebrow: 'Cursus intensif progressif · De zéro à Analyste SOC L2',
      heroTitle: 'Apprenez la cybersécurité en conditions réelles, un module validé à la fois.',
      heroDesc:
        'Chaque cours est immédiatement suivi d’un laboratoire interactif (terminal Linux, triage Phishing, console SIEM, analyse EDR, crise Ransomware, audit AWS CloudTrail). Tant que le cours et le labo ne sont pas réussis, la suite reste masquée et verrouillée.',
      currentRank: 'Grade actuel :',
      modulesCount: (done: number, total: number, pct: number) =>
        `${done} / ${total} modules (${pct}%)`,
      launchLabBtn: (n: number) => `Lancer le Labo ${n}`,
      openModuleBtn: (n: number) => `Ouvrir le Module ${n}`,
      prepCertsBtn: 'Préparer les certifications',
      heroRuleEyebrow: 'Règle stricte de progression',
      heroRuleText: '100% pratique · Zéro saut d’étape · 12 examens blancs de certifications inclus',
      openingDirective: 'Consigne d’ouverture',
      allDoneDirective:
        'Vous avez validé l’ensemble du programme SOC L1 et L2. Maintenez votre niveau en passant les examens blancs CompTIA A+, SC-900, Security+, CEH, OSCP, CISSP, ISO 27001, AWS, Azure et GCP en mode chronométré.',
      assignedDirective: (n: number, title: string) =>
        `Vous êtes actuellement assigné au Module ${n} (${title}). Tant que le contrôle théorique ET le laboratoire pratique ne sont pas validés, je refuse de vous afficher le module suivant.`,
      unlockedHeading: 'Programme débloqué',
      unlockedSub: 'Seuls vos modules validés et votre module actif sont visibles.',
      accessibleCount: (vis: number, total: number) => `${vis} sur ${total} modules accessibles`,
      statusValidated: 'Module validé (Cours + Labo)',
      statusLabNeeded: 'Cours validé — Labo requis',
      statusCourseNeeded: 'En cours — Cours requis',
      skillsLabel: 'Compétences :',
      reviewCourse: 'Revoir le cours',
      takeCourse: 'Suivre le cours',
      labLocked: 'Labo verrouillé',
      redoLab: 'Refaire le labo',
      launchRealLab: 'Lancer le labo réel',
      hiddenModulesTitle: (n: number) =>
        n > 1 ? `${n} modules suivants masqués et verrouillés` : `${n} module suivant masqué et verrouillé`,
      hiddenModulesDesc: (nextNum: number, curNum: number) =>
        `Conformément au règlement du stage, le contenu du module ${nextNum} ne s’affiche qu’après validation complète du cours théorique et du laboratoire pratique du module ${curNum}.`,
      prereqLabel: (num: string) => `Prérequis : Module ${num} (Cours + Labo)`
    },
    course: {
      backToCurriculum: 'Retour au parcours SOC',
      passThreshold: (pct: number) => `Seuil de réussite ${pct}%`,
      accessLab: 'Accéder au Labo pratique',
      labLockedHint: 'Labo verrouillé (validez le contrôle)',
      briefingTitle: (num: string) => `Briefing Module ${num}`,
      mentorNotePrefix: 'Note terrain du Maître de Stage : ',
      quizTitle: (num: string) => `Contrôle théorique obligatoire (Débloque le Labo ${num})`,
      minScoreRequired: 'Score minimum requis :',
      validatedBest: (score: number) => `Validé (Meilleur score : ${score}%)`,
      retryQuiz: 'Retenter le contrôle',
      exactPrefix: 'Exact : ',
      correctionPrefix: 'Correction du Maître de Stage : ',
      scoreObtained: (score: number, req: number) =>
        `Score obtenu : ${score}% (Seuil requis : ${req}%)`,
      quizPassedMsg:
        'Théorie validée. Passez immédiatement en simulation de laboratoire pour débloquer le module suivant.',
      quizFailedMsg:
        'Insuffisant. Je ne vous laisse pas toucher le serveur en production avec ces lacunes. Relisez les corrections et recommencez.',
      startLabBtn: (num: string) => `Démarrer le Labo ${num}`,
      restartQuizBtn: 'Recommencer le contrôle',
      selectedAnswers: (a: number, total: number) => `${a} / ${total} réponses sélectionnées`,
      submitQuizBtn: 'Soumettre le contrôle théorique'
    },
    lab: {
      mandatorySim: 'Simulation pratique obligatoire',
      reviewCourse: 'Revoir le cours',
      nextModuleUnlocked: 'Module suivant débloqué',
      validationTitle: 'Validation du Maître de Stage — Labo réussi',
      accessModule: (n: number) => `Accéder au module ${n}`,
      solutionAttemptCounter: (n: number, max: number) =>
        `Tentative incorrecte ${n}/${max} — Le corrigé officiel se débloquera après ${max} tentatives incorrectes.`,
      solutionUnlockedTitle: 'Corrigé officiel du labo débloqué',
      solutionUnlockedSubtitle:
        '3 tentatives incorrectes atteintes — consultez la démarche complète du Maître de Stage pour comprendre et valider l’exercice.',
      showSolutionBtn: 'Afficher le corrigé',
      hideSolutionBtn: 'Masquer le corrigé'
    },
    terrain: {
      eyebrow: 'Entraînement opérationnel continu · Réflexes SOC L1, L2, Red/Blue & Audit',
      title: 'Terrain SOC',
      desc: 'Entraînez vos réflexes sur 8 ateliers terrain : permanence SLA, détection KQL/SPL/Sigma, rédaction de rapports d’incident, mode Purple Team, Threat Hunting libre, mini-labos OSCP/CEH/ISO 27001, entretien technique et flashcards.',
      tabs: {
        garde: 'Garde de Nuit',
        detection: 'KQL / SPL / Sigma',
        tickets: 'Rapports & Escalade',
        purple: 'Mode Purple Team',
        chasse: 'Threat Hunting',
        certlabs: 'Labos OSCP / CEH / ISO',
        entretien: 'Entretien SOC',
        flashcards: 'Flashcards'
      }
    },
    certs: {
      eyebrow: 'Centre d’Examens Blancs · Cybersécurité & Cloud',
      heroTitle: 'Préparez vos certifications officielles en conditions d’examen.',
      heroDesc:
        'Entraînez-vous avec correction immédiate ou lancez un examen blanc chronométré sur CompTIA A+ V15, SC-900, CompTIA Security+ SY0-801/701, CEH v13, OSCP/OSCP+, CISSP, ISO 27001:2022 (+ Amd 1:2024), AWS, Azure et Google Cloud.',
      allProviders: 'Tous',
      availableCount: (n: number) => `${n} examens disponibles`,
      threshold: (pct: number) => `Seuil ${pct}%`,
      domainsLabel: 'Domaines :',
      scenarioQuestions: (n: number) => `${n} questions scénarisées`,
      officialDuration: 'Durée officielle',
      bestScore: (pct: number) => `Meilleur : ${pct}%`,
      timedExamBtn: 'Examen blanc chronométré',
      practiceBtn: 'Mode entraînement',
      backToCerts: 'Retour aux certifications',
      resultsPrefix: 'Résultats —',
      retakeBtn: 'Repasser l’examen',
      scoreObtained: 'Score obtenu',
      correctAnswers: (ok: number, total: number) => `${ok} / ${total} bonnes réponses`,
      officialThreshold: 'Seuil officiel requis',
      modeTimed: 'Examen blanc chronométré',
      modePractice: 'Entraînement guidé',
      modeLabel: 'Mode :',
      verdictLabel: 'Verdict d’admissibilité',
      passed: 'ADMIS',
      failed: 'AJOURNÉ',
      readyOfficial: 'Prêt pour l’examen officiel',
      reviewWeak: 'Révision ciblée requise sur les domaines faibles',
      debriefTitle: (code: string) => `Débriefing ${code}`,
      debriefPassed: (code: string, pct: number) =>
        `Résultat solide sur ${code} (${pct}%). Repassez quand même les questions où vous avez hésité pour garantir une marge de sécurité le jour de l’examen officiel.`,
      debriefFailed: (pct: number, req: number) =>
        `Score insuffisant (${pct}% contre ${req}% requis). Ne réservez pas encore votre voucher : étudiez chaque correction ci-dessous et relancez le mode examen blanc jusqu’à dépasser 85%.`,
      domainPerf: 'Performance par domaine officiel',
      detailedReview: 'Correction détaillée',
      correct: 'Correct',
      incorrect: 'Incorrect',
      contextPrefix: 'Contexte :',
      yourAnswer: 'Votre réponse :',
      noAnswer: 'Aucune réponse',
      rightAnswer: 'Bonne réponse :',
      quitSession: 'Quitter la session',
      modeTimedShort: 'Mode Examen Blanc Chronométré',
      modePracticeShort: 'Mode Entraînement (Correction immédiate)',
      finishAndGrade: (a: number, total: number) => `Terminer et corriger (${a}/${total})`,
      questionOf: (cur: number, total: number) => `Question ${cur} sur ${total}`,
      flagged: 'Marquée à revoir',
      flag: 'Marquer à revoir',
      scenarioPrefix: 'Mise en situation : ',
      goodAnswerPrefix: 'Bonne réponse : ',
      mentorExplainPrefix: 'Explication du Maître de Stage : ',
      prev: 'Précédente',
      next: 'Suivante',
      submitExam: 'Soumettre l’examen blanc',
      questionGrid: 'Grille des questions',
      answered: 'Répondues',
      toReview: 'À revoir (★)'
    },
    logbook: {
      eyebrow: 'Suivi individuel du stage',
      title: 'Carnet de Bord Opérationnel',
      resetBtn: 'Réinitialiser le stage',
      resetConfirmPrompt: 'Effacer toute votre progression ?',
      confirm: 'Confirmer',
      cancel: 'Annuler',
      kpiRank: 'Niveau SOC actuel',
      kpiModules: 'Modules validés (Cours + Labo)',
      kpiCerts: 'Certifications blanches réussies',
      kpiRules: 'Règles KQL / SPL / Sigma validées',
      nightShift: 'Garde de Nuit :',
      notEvaluated: 'Non évalué',
      incidentReports: 'Rapports d’incident :',
      purpleTeam: 'Purple Team :',
      threatHunting: 'Threat Hunting :',
      certLabs: 'Labos OSCP/CEH/ISO :',
      flashcards: 'Flashcards :',
      openTerrain: 'Ouvrir Terrain SOC',
      tutorEvalTitle: 'Évaluation du tuteur',
      tutorEval0:
        'Aucun module validé pour le moment. Commencez par le Module 01 sur les fondations réseau et validez votre premier contrôle théorique.',
      tutorEvalL1: (n: number) =>
        `Vous progressez vers la qualification SOC L1 (${n} module(s) validé(s)). Maintenez votre rigueur : ne négligez ni les en-têtes SMTP ni le filtrage SIEM.`,
      tutorEvalL2:
        'Qualification SOC L1 atteinte. Poursuivez sur les modules SOC L2 (MITRE ATT&CK, Ransomware, CloudTrail, PCAP Wireshark, Sentinel Entra ID et Threat Intel) et entraînez vos réflexes sur Terrain SOC.',
      tutorEvalDone:
        'Parcours complet SOC L1 et L2 Avancé intégralement validé. Votre profil est prêt pour le terrain, les entretiens techniques et les certifications officielles.',
      unlockedModulesJournal: 'Journal des modules débloqués',
      accessibleShort: (u: number, total: number) => `${u} / ${total} accessibles`,
      colModule: 'Module',
      colPhase: 'Phase',
      colTheory: 'Contrôle théorique',
      colLab: 'Laboratoire réel',
      validatedScore: (s: number) => `Validé (${s}%)`,
      toValidate: 'À valider',
      validated: 'Validé',
      readyToLaunch: 'Prêt à lancer',
      locked: 'Verrouillé',
      moreHidden: (rem: number, curNum: string) =>
        `${rem} module(s) supplémentaire(s) masqué(s) jusqu’à validation complète du module ${curNum}.`,
      examHistoryTitle: 'Historique des examens blancs de certifications',
      openExamCenter: 'Ouvrir le centre d’examens',
      noExamsYet:
        'Aucun examen blanc passé pour le moment (CompTIA A+, SC-900, Security+, CEH, OSCP, CISSP, ISO 27001, AWS, Azure, GCP).',
      launchFirstExam: 'Lancer mon premier examen blanc',
      colCert: 'Certification',
      colMode: 'Mode',
      colDate: 'Date',
      colScore: 'Score',
      colVerdict: 'Verdict',
      modeExamShort: 'Examen blanc',
      modePracticeShort: 'Entraînement'
    },
    radar: {
      eyebrow: 'Cartographie des compétences · Employabilité & Feuille de route',
      title: 'Radar de Compétences & Indice « Prêt pour le poste »',
      l1Index: 'Indice SOC L1 :',
      l2Index: 'Indice SOC L2 :',
      ariaLabel: 'Radar de compétences sur 6 domaines cybersécurité',
      verdictL1: 'Verdict Employabilité SOC L1',
      verdictL2: 'Verdict Employabilité SOC L2',
      l1High: 'Prêt pour entretiens L1',
      l1Mid: 'En progression active',
      l1Low: 'Fondations à consolider',
      l2High: 'Profil L2 / Purple confirmé',
      l2Mid: 'Transition L1 → L2',
      l2Low: 'Cible moyen terme',
      planHeading:
        'Plan de révision personnalisé 30 / 60 / 90 jours (ciblé sur vos domaines prioritaires)',
      day1: 'Jours 1 – 30 · Priorité absolue',
      day31: 'Jours 31 – 60 · Montée en puissance',
      day61: 'Jours 61 – 90 · Employabilité & Certification',
      day61Target:
        'Finalisez 2 rapports d’incident exportés (.md) pour votre portfolio, validez 2 gardes de nuit ≥ 80% et passez un examen blanc (Security+, SC-900, CEH ou ISO 27001).',
      currentToGoal: (cur: number, goal: number) => `Score actuel : ${cur}% → Objectif ≥ ${goal}%`,
      roleTarget: (l1: number, l2: number) => `Cible poste : SOC L1 (${l1}%) · SOC L2 (${l2}%)`,
      domains: {
        reseau: {
          label: 'Réseau & PCAP',
          rec: 'Validez les modules 01, 02 et 09 (PCAP Wireshark) + le mini-labo Nmap CEH.'
        },
        winad: {
          label: 'Windows & AD',
          rec: 'Complétez les modules SIEM/EDR/Kerberoasting (04–06) et les défis KQL/SPL/Sigma.'
        },
        cloud: {
          label: 'Cloud & IAM',
          rec: 'Travaillez les modules CloudTrail AWS (08), Sentinel/Entra ID (10) et SC-900 / SAA-C03.'
        },
        cti: {
          label: 'Threat Intel & IR',
          rec: 'Pratiquez le playbook Ransomware (07), le Threat Hunting libre et la rédaction de tickets.'
        },
        grc: {
          label: 'GRC & Audit',
          rec: 'Réalisez le mini-labo SoA ISO 27001, la note RSSI et les examens blancs ISO 27001 / CISSP.'
        },
        offensif: {
          label: 'Offensif & Purple',
          rec: 'Rejouez la Kill Chain Purple Team, le mini-labo OSCP Linux PrivEsc et les quiz OSCP / CEH.'
        }
      }
    },
    security: {
      eyebrow: 'Authentification · Preuves · Surveillance',
      title: 'Compte & Sécurité',
      logoutBtn: 'Déconnexion sécurisée',
      serverOffline:
        'Le serveur sécurisé d’authentification n’est pas joignable sur cet hébergement statique. Vos cours, labos et examens restent utilisables avec stockage local validé.',
      tabLogin: 'Connexion',
      tabRegister: 'Créer un compte',
      tabReset: 'Mot de passe oublié',
      emailLabel: 'Email professionnel ou personnel',
      pwdLabel: 'Mot de passe',
      totpPromptLabel: 'Double Facteur (2FA) — Code TOTP à 6 chiffres ou code de secours (XXXX-XXXX)',
      verifying: 'Vérification en cours…',
      validate2faLogin: 'Valider le code 2FA et se connecter',
      loginBtn: 'Se connecter',
      analystNameLabel: 'Nom d’analyste',
      strongPwdLabel: 'Mot de passe robuste (10+ car., majuscule, minuscule, chiffre, symbole)',
      creating: 'Création sécurisée…',
      createAccountBtn: 'Créer mon compte stagiaire',
      resetStep1: '1. Demander un jeton de réinitialisation (expiration stricte : 15 minutes)',
      generateLinkBtn: 'Générer le lien',
      resetStep2: '2. Définir un nouveau mot de passe (usage unique + révocation des sessions)',
      validateResetBtn: 'Valider la réinitialisation',
      protectionsTitle: 'Protections actives côté serveur',
      protections: [
        'Hachage robuste scrypt avec sel aléatoire et comparaison à temps constant.',
        'Verrouillage automatique 15 min après 5 tentatives échouées + limitation de débit par IP.',
        'Cookies de session HttpOnly sécurisés + jeton anti-CSRF par session.',
        'Base SQLite locale isolée avec 100 % de requêtes paramétrées.',
        'Liens de réinitialisation expirant automatiquement au bout de 15 minutes (usage unique).'
      ],
      roleAdmin: 'Administrateur SOC',
      roleTrainee: 'Stagiaire',
      totpActive: 'Actif',
      totpInactive: 'Non activé',
      syncNote: 'Progression synchronisée en base SQLite (requêtes paramétrées + protection CSRF)',
      twoFaTitle: 'Authentification à Double Facteur (2FA TOTP · RFC 6238)',
      twoFaDesc:
        'Compatible Google Authenticator, Aegis, Ente Auth, 1Password et Bitwarden. Clé secrète chiffrée au repos (AES-256-GCM) et 8 codes de secours à usage unique hachés (scrypt).',
      statusEnabled: 'Statut : Activé',
      statusRecommended: 'Statut : Recommandé',
      configure2faBtn: 'Configurer le double facteur (2FA TOTP)',
      generatingKey: 'Génération de la clé…',
      copyKey: 'Copier clé',
      enable2faBtn: 'Activer la 2FA',
      disable2faTitle: 'Désactiver la double authentification (mot de passe + code 2FA requis)',
      disable2faBtn: 'Désactiver la 2FA',
      recoveryTitle: 'Vos 8 codes de secours à usage unique (affichage unique — stockez-les hors ligne)',
      copyCodes: 'Copier les 8 codes',
      sessionsTitle: (n: number) => `Gestion des Sessions Actives (${n})`,
      sessionsDesc:
        'Visualisez tous les appareils connectés à votre compte et révoquez immédiatement toute session suspecte.',
      refresh: 'Actualiser',
      revokeOthers: 'Révoquer les autres sessions',
      currentSession: 'Session actuelle',
      openedAt: 'Ouverte :',
      closeCurrentSession: 'Fermer cette session',
      revokeRemote: 'Révoquer à distance',
      uploadTitle: 'Dépôt sécurisé de preuves d’investigation SOC',
      uploadDesc:
        'Validation serveur stricte : extensions .txt, .log, .json, .png, .jpg · 2 Mo max · vérification des signatures binaires (magic bytes) et empreinte SHA-256.',
      uploadBtn: 'Déposer une preuve',
      analyzing: 'Analyse en cours…',
      colFile: 'Fichier',
      colType: 'Type',
      colSize: 'Taille',
      adminLockedTitle: 'Console Administrateur SOC (Routes /api/admin/* verrouillées)',
      adminInitBtn: 'Initialiser le compte Admin',
      adminUnlockBtn: 'Déverrouiller Admin',
      adminConsoleTitle: 'Console Administrateur — Surveillance des Activités Suspectes',
      adminConsoleDesc:
        'Accès vérifié côté serveur (rôle admin requis). Journalisation temps réel des échecs de connexion, blocages CSRF/CORS, sondes de fichiers et dépôts bloqués.',
      metricUsers: 'Comptes inscrits',
      metricSessions: 'Sessions actives',
      metricUploads: 'Preuves vérifiées',
      metricAlerts: 'Alertes HIGH / CRITICAL',
      auditLogTitle: 'Journal d’audit de sécurité (50 derniers événements)',
      colSeverity: 'Sévérité',
      colEvent: 'Événement',
      colDetails: 'Détails'
    }
  },
  en: {
    localeTag: 'en-US',
    nav: {
      mainAria: 'Main navigation',
      mobileAria: 'Mobile navigation',
      languageAria: 'Select language',
      parcours: 'SOC Track',
      labo: 'Active Lab',
      terrain: 'SOC Field Ops',
      certifications: 'Certifications',
      carnet: 'Logbook',
      securite: 'Account & Security',
      resumePrefix: 'Resume',
      labWord: 'Lab',
      moduleWord: 'Module'
    },
    mentor: {
      role: 'SOC L3 Senior Mentor'
    },
    app: {
      lockedLabTitle: (num: string) => `Lab ${num} locked by Senior Mentor`,
      lockedLabDesc: (num: string, title: string, passPct: number) =>
        `You must first complete the Module ${num} lesson (${title}) and pass the theory checkpoint (minimum ${passPct}%) before accessing the hands-on simulation.`,
      openModuleCourse: (num: string) => `Open Module ${num} Lesson`,
      footerBrand: 'Bastion SOC — Operational SOC L1 & L2 Analyst Academy',
      footerConnected: (name: string) => `Signed in: ${name} (synced to secure database)`,
      footerLocal: 'Progress saved locally · Sign in to sync across sessions'
    },
    ranks: {
      l2Expert: 'Certified SOC L2 Expert Analyst',
      l2Confirmed: 'Confirmed SOC L2 Analyst',
      l1Ops: 'Operational SOC L1 Analyst',
      preSoc: 'Junior Pre-SOC',
      preSocFull: 'Pre-SOC Trainee (Foundations complete)',
      level0: 'Level 0 Trainee'
    },
    curriculum: {
      eyebrow: 'Progressive Hands-On Curriculum · From Zero to SOC L2 Analyst',
      heroTitle: 'Master cybersecurity in real operational conditions, one validated module at a time.',
      heroDesc:
        'Every lesson is immediately followed by an interactive lab (Linux terminal, phishing triage, SIEM console, EDR investigation, ransomware crisis, AWS CloudTrail audit). Until both lesson and lab are passed, upcoming modules remain hidden and locked.',
      currentRank: 'Current rank:',
      modulesCount: (done: number, total: number, pct: number) =>
        `${done} / ${total} modules (${pct}%)`,
      launchLabBtn: (n: number) => `Launch Lab ${n}`,
      openModuleBtn: (n: number) => `Open Module ${n}`,
      prepCertsBtn: 'Prepare certifications',
      heroRuleEyebrow: 'Strict gating policy',
      heroRuleText: '100% hands-on · Zero skipped steps · 12 certification mock exams included',
      openingDirective: 'Opening directive',
      allDoneDirective:
        'You have completed the full SOC L1 and L2 curriculum. Keep sharp by running timed mock exams for CompTIA A+ V15, SC-900, Security+ SY0-801/701, CEH v13, OSCP/OSCP+, CISSP, ISO 27001, AWS, Azure, and GCP.',
      assignedDirective: (n: number, title: string) =>
        `You are currently assigned to Module ${n} (${title}). Until both the theory checkpoint AND the hands-on lab are passed, I will not unlock the next module.`,
      unlockedHeading: 'Unlocked curriculum',
      unlockedSub: 'Only completed modules and your active module are displayed.',
      accessibleCount: (vis: number, total: number) => `${vis} of ${total} modules unlocked`,
      statusValidated: 'Module completed (Lesson + Lab)',
      statusLabNeeded: 'Lesson passed — Lab required',
      statusCourseNeeded: 'In progress — Lesson required',
      skillsLabel: 'Skills:',
      reviewCourse: 'Review lesson',
      takeCourse: 'Start lesson',
      labLocked: 'Lab locked',
      redoLab: 'Replay lab',
      launchRealLab: 'Launch hands-on lab',
      hiddenModulesTitle: (n: number) =>
        n > 1 ? `${n} upcoming modules hidden and locked` : `${n} upcoming module hidden and locked`,
      hiddenModulesDesc: (nextNum: number, curNum: number) =>
        `Per academy rules, Module ${nextNum} only appears after full validation of both the theory lesson and practical lab for Module ${curNum}.`,
      prereqLabel: (num: string) => `Prerequisite: Module ${num} (Lesson + Lab)`
    },
    course: {
      backToCurriculum: 'Back to SOC Track',
      passThreshold: (pct: number) => `Passing score ${pct}%`,
      accessLab: 'Go to Hands-On Lab',
      labLockedHint: 'Lab locked (pass theory quiz)',
      briefingTitle: (num: string) => `Module ${num} Briefing`,
      mentorNotePrefix: 'Senior Mentor Field Note: ',
      quizTitle: (num: string) => `Mandatory Theory Checkpoint (Unlocks Lab ${num})`,
      minScoreRequired: 'Minimum required score:',
      validatedBest: (score: number) => `Passed (Best score: ${score}%)`,
      retryQuiz: 'Retry checkpoint',
      exactPrefix: 'Correct: ',
      correctionPrefix: 'Mentor Correction: ',
      scoreObtained: (score: number, req: number) =>
        `Score achieved: ${score}% (Required: ${req}%)`,
      quizPassedMsg:
        'Theory validated. Proceed straight to the hands-on lab simulation to unlock the next module.',
      quizFailedMsg:
        'Insufficient score. You are not touching production systems with these gaps. Review the corrections and retry.',
      startLabBtn: (num: string) => `Start Lab ${num}`,
      restartQuizBtn: 'Restart checkpoint',
      selectedAnswers: (a: number, total: number) => `${a} / ${total} answers selected`,
      submitQuizBtn: 'Submit theory checkpoint'
    },
    lab: {
      mandatorySim: 'Mandatory hands-on simulation',
      reviewCourse: 'Review lesson',
      nextModuleUnlocked: 'Next module unlocked',
      validationTitle: 'Mentor Sign-Off — Lab Passed',
      accessModule: (n: number) => `Go to Module ${n}`,
      solutionAttemptCounter: (n: number, max: number) =>
        `Incorrect attempt ${n}/${max} — The official lab walkthrough unlocks after ${max} incorrect attempts.`,
      solutionUnlockedTitle: 'Official Lab Walkthrough Unlocked',
      solutionUnlockedSubtitle:
        '3 incorrect attempts reached — review the Senior Mentor step-by-step solution to understand and pass the lab.',
      showSolutionBtn: 'Show walkthrough',
      hideSolutionBtn: 'Hide walkthrough'
    },
    terrain: {
      eyebrow: 'Continuous Operational Training · SOC L1, L2, Red/Blue & Audit Drills',
      title: 'SOC Field Ops',
      desc: 'Sharpen your reflexes across 8 hands-on workshops: SLA night shift triage, KQL/SPL/Sigma detection engineering, incident ticket writing, Purple Team mode, unalerted Threat Hunting, OSCP/CEH/ISO 27001 practical labs, mock interviews, and flashcards.',
      tabs: {
        garde: 'Night Shift',
        detection: 'KQL / SPL / Sigma',
        tickets: 'Reports & Escalation',
        purple: 'Purple Team Mode',
        chasse: 'Threat Hunting',
        certlabs: 'OSCP / CEH / ISO Labs',
        entretien: 'SOC Interview',
        flashcards: 'Flashcards'
      }
    },
    certs: {
      eyebrow: 'Mock Exam Center · Cybersecurity & Cloud',
      heroTitle: 'Prepare for official certifications under real exam conditions.',
      heroDesc:
        'Practice with instant explanations or take timed mock exams across CompTIA A+ V15, SC-900, CompTIA Security+ SY0-801/701, CEH v13, OSCP/OSCP+, CISSP, ISO 27001:2022 (+ Amd 1:2024), AWS, Azure, and Google Cloud.',
      allProviders: 'All',
      availableCount: (n: number) => `${n} exams available`,
      threshold: (pct: number) => `Pass ${pct}%`,
      domainsLabel: 'Domains:',
      scenarioQuestions: (n: number) => `${n} scenario questions`,
      officialDuration: 'Official duration',
      bestScore: (pct: number) => `Best: ${pct}%`,
      timedExamBtn: 'Timed mock exam',
      practiceBtn: 'Practice mode',
      backToCerts: 'Back to certifications',
      resultsPrefix: 'Results —',
      retakeBtn: 'Retake exam',
      scoreObtained: 'Score achieved',
      correctAnswers: (ok: number, total: number) => `${ok} / ${total} correct answers`,
      officialThreshold: 'Official passing score',
      modeTimed: 'Timed mock exam',
      modePractice: 'Guided practice',
      modeLabel: 'Mode:',
      verdictLabel: 'Pass verdict',
      passed: 'PASSED',
      failed: 'FAILED',
      readyOfficial: 'Ready for the official exam',
      reviewWeak: 'Targeted review required on weak domains',
      debriefTitle: (code: string) => `${code} Debrief`,
      debriefPassed: (code: string, pct: number) =>
        `Strong result on ${code} (${pct}%). Still review every question you hesitated on to keep a comfortable safety margin on exam day.`,
      debriefFailed: (pct: number, req: number) =>
        `Below threshold (${pct}% vs ${req}% required). Hold off on booking your voucher: study every explanation below and re-run timed mode until consistently above 85%.`,
      domainPerf: 'Performance by official domain',
      detailedReview: 'Detailed review',
      correct: 'Correct',
      incorrect: 'Incorrect',
      contextPrefix: 'Context:',
      yourAnswer: 'Your answer:',
      noAnswer: 'No answer',
      rightAnswer: 'Correct answer:',
      quitSession: 'Exit session',
      modeTimedShort: 'Timed Mock Exam Mode',
      modePracticeShort: 'Practice Mode (Instant feedback)',
      finishAndGrade: (a: number, total: number) => `Finish & grade (${a}/${total})`,
      questionOf: (cur: number, total: number) => `Question ${cur} of ${total}`,
      flagged: 'Flagged for review',
      flag: 'Flag for review',
      scenarioPrefix: 'Scenario: ',
      goodAnswerPrefix: 'Correct answer: ',
      mentorExplainPrefix: 'Mentor Explanation: ',
      prev: 'Previous',
      next: 'Next',
      submitExam: 'Submit mock exam',
      questionGrid: 'Question navigator',
      answered: 'Answered',
      toReview: 'Flagged (★)'
    },
    logbook: {
      eyebrow: 'Individual training record',
      title: 'Operational Logbook',
      resetBtn: 'Reset progress',
      resetConfirmPrompt: 'Erase all your progress?',
      confirm: 'Confirm',
      cancel: 'Cancel',
      kpiRank: 'Current SOC Rank',
      kpiModules: 'Completed Modules (Lesson + Lab)',
      kpiCerts: 'Mock Certifications Passed',
      kpiRules: 'KQL / SPL / Sigma Rules Passed',
      nightShift: 'Night Shift:',
      notEvaluated: 'Not evaluated',
      incidentReports: 'Incident Reports:',
      purpleTeam: 'Purple Team:',
      threatHunting: 'Threat Hunting:',
      certLabs: 'OSCP/CEH/ISO Labs:',
      flashcards: 'Flashcards:',
      openTerrain: 'Open SOC Field Ops',
      tutorEvalTitle: 'Mentor Assessment',
      tutorEval0:
        'No module validated yet. Start with Module 01 on networking foundations and pass your first theory checkpoint.',
      tutorEvalL1: (n: number) =>
        `You are progressing toward SOC L1 qualification (${n} module(s) validated). Stay rigorous on SMTP headers and SIEM filtering.`,
      tutorEvalL2:
        'SOC L1 qualification reached. Continue into SOC L2 modules (MITRE ATT&CK, Ransomware, CloudTrail, Wireshark PCAP, Sentinel Entra ID, Threat Intel) and sharpen reflexes in SOC Field Ops.',
      tutorEvalDone:
        'Full SOC L1 & Advanced L2 curriculum completed. Your profile is ready for production shifts, technical interviews, and official certifications.',
      unlockedModulesJournal: 'Unlocked modules register',
      accessibleShort: (u: number, total: number) => `${u} / ${total} unlocked`,
      colModule: 'Module',
      colPhase: 'Phase',
      colTheory: 'Theory checkpoint',
      colLab: 'Hands-on lab',
      validatedScore: (s: number) => `Passed (${s}%)`,
      toValidate: 'Pending',
      validated: 'Passed',
      readyToLaunch: 'Ready to launch',
      locked: 'Locked',
      moreHidden: (rem: number, curNum: string) =>
        `${rem} additional module(s) hidden until Module ${curNum} is fully validated.`,
      examHistoryTitle: 'Certification mock exam history',
      openExamCenter: 'Open exam center',
      noExamsYet:
        'No mock exam taken yet (CompTIA A+, SC-900, Security+, CEH, OSCP, CISSP, ISO 27001, AWS, Azure, GCP).',
      launchFirstExam: 'Take my first mock exam',
      colCert: 'Certification',
      colMode: 'Mode',
      colDate: 'Date',
      colScore: 'Score',
      colVerdict: 'Verdict',
      modeExamShort: 'Mock exam',
      modePracticeShort: 'Practice'
    },
    radar: {
      eyebrow: 'Skills Mapping · Employability & Roadmap',
      title: 'Competency Radar & Job-Readiness Index',
      l1Index: 'SOC L1 Index:',
      l2Index: 'SOC L2 Index:',
      ariaLabel: '6-domain cybersecurity competency radar chart',
      verdictL1: 'SOC L1 Employability Verdict',
      verdictL2: 'SOC L2 Employability Verdict',
      l1High: 'Ready for L1 interviews',
      l1Mid: 'Actively progressing',
      l1Low: 'Foundations to strengthen',
      l2High: 'Confirmed L2 / Purple profile',
      l2Mid: 'L1 → L2 transition',
      l2Low: 'Medium-term target',
      planHeading: 'Personalized 30 / 60 / 90-Day Revision Plan (focused on priority gaps)',
      day1: 'Days 1 – 30 · Top priority',
      day31: 'Days 31 – 60 · Skill acceleration',
      day61: 'Days 61 – 90 · Employability & Certification',
      day61Target:
        'Export 2 incident reports (.md) for your portfolio, score ≥ 80% on 2 night shifts, and pass a timed mock exam (Security+, SC-900, CEH, or ISO 27001).',
      currentToGoal: (cur: number, goal: number) => `Current score: ${cur}% → Target ≥ ${goal}%`,
      roleTarget: (l1: number, l2: number) => `Role readiness: SOC L1 (${l1}%) · SOC L2 (${l2}%)`,
      domains: {
        reseau: {
          label: 'Network & PCAP',
          rec: 'Complete Modules 01, 02, and 09 (Wireshark PCAP) plus the CEH Nmap mini-lab.'
        },
        winad: {
          label: 'Windows & AD',
          rec: 'Complete SIEM/EDR/Kerberoasting modules (04–06) and KQL/SPL/Sigma challenges.'
        },
        cloud: {
          label: 'Cloud & IAM',
          rec: 'Work through AWS CloudTrail (08), Sentinel/Entra ID (10), and SC-900 / SAA-C03.'
        },
        cti: {
          label: 'Threat Intel & IR',
          rec: 'Practice the Ransomware playbook (07), unalerted Threat Hunting, and ticket writing.'
        },
        grc: {
          label: 'GRC & Audit',
          rec: 'Complete the ISO 27001 SoA mini-lab, CISO brief, and ISO 27001 / CISSP mock exams.'
        },
        offensif: {
          label: 'Offensive & Purple',
          rec: 'Run the Purple Team Kill Chain, OSCP Linux PrivEsc mini-lab, and OSCP / CEH quizzes.'
        }
      }
    },
    security: {
      eyebrow: 'Authentication · Evidence · Monitoring',
      title: 'Account & Security',
      logoutBtn: 'Secure sign out',
      serverOffline:
        'The secure authentication backend is unreachable on this static host. Your courses, labs, and mock exams remain usable with validated local storage.',
      tabLogin: 'Sign in',
      tabRegister: 'Create account',
      tabReset: 'Forgot password',
      emailLabel: 'Work or personal email',
      pwdLabel: 'Password',
      totpPromptLabel: 'Two-Factor Auth (2FA) — 6-digit TOTP code or recovery code (XXXX-XXXX)',
      verifying: 'Verifying…',
      validate2faLogin: 'Verify 2FA code & sign in',
      loginBtn: 'Sign in',
      analystNameLabel: 'Analyst display name',
      strongPwdLabel: 'Strong password (10+ chars, upper, lower, digit, symbol)',
      creating: 'Creating account…',
      createAccountBtn: 'Create trainee account',
      resetStep1: '1. Request a password reset token (strict 15-minute expiry)',
      generateLinkBtn: 'Generate token',
      resetStep2: '2. Set a new password (single-use + revokes all sessions)',
      validateResetBtn: 'Confirm reset',
      protectionsTitle: 'Active server-side protections',
      protections: [
        'Strong scrypt password hashing with random salt and constant-time comparison.',
        'Automatic 15-minute lockout after 5 failed attempts + per-IP rate limiting.',
        'Hardened HttpOnly session cookies + per-session anti-CSRF token.',
        'Isolated local SQLite database using 100% parameterized queries.',
        'Single-use password reset tokens expiring automatically after 15 minutes.'
      ],
      roleAdmin: 'SOC Administrator',
      roleTrainee: 'Trainee',
      totpActive: 'Enabled',
      totpInactive: 'Disabled',
      syncNote: 'Progress synced to SQLite database (parameterized queries + CSRF protection)',
      twoFaTitle: 'Two-Factor Authentication (2FA TOTP · RFC 6238)',
      twoFaDesc:
        'Compatible with Google Authenticator, Aegis, Ente Auth, 1Password, and Bitwarden. Secret encrypted at rest (AES-256-GCM) with 8 single-use scrypt-hashed recovery codes.',
      statusEnabled: 'Status: Enabled',
      statusRecommended: 'Status: Recommended',
      configure2faBtn: 'Set up Two-Factor Auth (2FA TOTP)',
      generatingKey: 'Generating secret…',
      copyKey: 'Copy key',
      enable2faBtn: 'Enable 2FA',
      disable2faTitle: 'Disable Two-Factor Auth (current password + 2FA code required)',
      disable2faBtn: 'Disable 2FA',
      recoveryTitle: 'Your 8 single-use recovery codes (shown once — store offline)',
      copyCodes: 'Copy all 8 codes',
      sessionsTitle: (n: number) => `Active Sessions Manager (${n})`,
      sessionsDesc:
        'Inspect every device currently signed in to your account and immediately revoke any suspicious session.',
      refresh: 'Refresh',
      revokeOthers: 'Revoke other sessions',
      currentSession: 'Current session',
      openedAt: 'Opened:',
      closeCurrentSession: 'Close this session',
      revokeRemote: 'Revoke remotely',
      uploadTitle: 'Secure SOC Investigation Evidence Upload',
      uploadDesc:
        'Strict server validation: .txt, .log, .json, .png, .jpg · 2 MB max · magic-bytes verification and SHA-256 integrity digest.',
      uploadBtn: 'Upload evidence',
      analyzing: 'Scanning…',
      colFile: 'File',
      colType: 'Type',
      colSize: 'Size',
      adminLockedTitle: 'SOC Admin Console (/api/admin/* routes locked)',
      adminInitBtn: 'Initialize Admin account',
      adminUnlockBtn: 'Unlock Admin',
      adminConsoleTitle: 'Admin Console — Suspicious Activity Monitor',
      adminConsoleDesc:
        'Server-verified access (admin role required). Real-time audit log of failed logins, CSRF/CORS blocks, file probes, and rejected uploads.',
      metricUsers: 'Registered accounts',
      metricSessions: 'Active sessions',
      metricUploads: 'Verified evidence',
      metricAlerts: 'HIGH / CRITICAL alerts',
      auditLogTitle: 'Security audit log (latest 50 events)',
      colSeverity: 'Severity',
      colEvent: 'Event',
      colDetails: 'Details'
    }
  },
  es: {
    localeTag: 'es-ES',
    nav: {
      mainAria: 'Navegación principal',
      mobileAria: 'Navegación móvil',
      languageAria: 'Seleccionar idioma',
      parcours: 'Ruta SOC',
      labo: 'Lab Activo',
      terrain: 'Terreno SOC',
      certifications: 'Certificaciones',
      carnet: 'Bitácora',
      securite: 'Cuenta y Seguridad',
      resumePrefix: 'Continuar',
      labWord: 'Lab',
      moduleWord: 'Módulo'
    },
    mentor: {
      role: 'Mentor Sénior SOC L3'
    },
    app: {
      lockedLabTitle: (num: string) => `Lab ${num} bloqueado por el Mentor Sénior`,
      lockedLabDesc: (num: string, title: string, passPct: number) =>
        `Primero debes completar la lección del Módulo ${num} (${title}) y aprobar el control teórico (mínimo ${passPct}%) antes de acceder a la simulación práctica.`,
      openModuleCourse: (num: string) => `Abrir lección del Módulo ${num}`,
      footerBrand: 'Bastion SOC — Academia Operativa de Analistas SOC L1 y L2',
      footerConnected: (name: string) => `Conectado: ${name} (sincronizado en base segura)`,
      footerLocal: 'Progreso guardado localmente · Inicia sesión para sincronizar'
    },
    ranks: {
      l2Expert: 'Analista SOC L2 Experto Validado',
      l2Confirmed: 'Analista SOC L2 Confirmado',
      l1Ops: 'Analista SOC L1 Operativo',
      preSoc: 'Junior Pre-SOC',
      preSocFull: 'Aprendiz Pre-SOC (Fundamentos completados)',
      level0: 'Aprendiz Nivel 0'
    },
    curriculum: {
      eyebrow: 'Plan progresivo práctico · De cero a Analista SOC L2',
      heroTitle: 'Aprende ciberseguridad en condiciones reales, un módulo validado a la vez.',
      heroDesc:
        'Cada curso va seguido inmediatamente de un laboratorio interactivo (terminal Linux, triaje de phishing, consola SIEM, análisis EDR, crisis ransomware y auditoría AWS CloudTrail). Hasta superar ambos, los siguientes módulos permanecen ocultos y bloqueados.',
      currentRank: 'Rango actual:',
      modulesCount: (done: number, total: number, pct: number) =>
        `${done} / ${total} módulos (${pct}%)`,
      launchLabBtn: (n: number) => `Iniciar Lab ${n}`,
      openModuleBtn: (n: number) => `Abrir Módulo ${n}`,
      prepCertsBtn: 'Preparar certificaciones',
      heroRuleEyebrow: 'Regla estricta de progresión',
      heroRuleText: '100% práctico · Sin saltos de etapa · 12 exámenes de certificación incluidos',
      openingDirective: 'Directiva inicial',
      allDoneDirective:
        'Has validado todo el programa SOC L1 y L2. Mantén tu nivel realizando simulacros cronometrados de CompTIA A+ V15, SC-900, Security+ SY0-801/701, CEH v13, OSCP/OSCP+, CISSP, ISO 27001, AWS, Azure y GCP.',
      assignedDirective: (n: number, title: string) =>
        `Actualmente estás asignado al Módulo ${n} (${title}). Hasta validar el control teórico Y el laboratorio práctico, no desbloquearé el siguiente módulo.`,
      unlockedHeading: 'Programa desbloqueado',
      unlockedSub: 'Solo se muestran tus módulos aprobados y tu módulo activo.',
      accessibleCount: (vis: number, total: number) => `${vis} de ${total} módulos accesibles`,
      statusValidated: 'Módulo aprobado (Curso + Lab)',
      statusLabNeeded: 'Curso aprobado — Lab requerido',
      statusCourseNeeded: 'En curso — Lección requerida',
      skillsLabel: 'Competencias:',
      reviewCourse: 'Repasar curso',
      takeCourse: 'Seguir curso',
      labLocked: 'Lab bloqueado',
      redoLab: 'Repetir lab',
      launchRealLab: 'Iniciar lab real',
      hiddenModulesTitle: (n: number) =>
        n > 1 ? `${n} módulos siguientes ocultos y bloqueados` : `${n} módulo siguiente oculto y bloqueado`,
      hiddenModulesDesc: (nextNum: number, curNum: number) =>
        `Según el reglamento de la academia, el Módulo ${nextNum} solo se muestra tras validar completamente el curso teórico y el laboratorio práctico del Módulo ${curNum}.`,
      prereqLabel: (num: string) => `Prerrequisito: Módulo ${num} (Curso + Lab)`
    },
    course: {
      backToCurriculum: 'Volver a la Ruta SOC',
      passThreshold: (pct: number) => `Umbral de aprobación ${pct}%`,
      accessLab: 'Acceder al Lab práctico',
      labLockedHint: 'Lab bloqueado (aprueba el control)',
      briefingTitle: (num: string) => `Briefing Módulo ${num}`,
      mentorNotePrefix: 'Nota de campo del Mentor Sénior: ',
      quizTitle: (num: string) => `Control teórico obligatorio (Desbloquea el Lab ${num})`,
      minScoreRequired: 'Puntuación mínima requerida:',
      validatedBest: (score: number) => `Aprobado (Mejor nota: ${score}%)`,
      retryQuiz: 'Reintentar control',
      exactPrefix: 'Correcto: ',
      correctionPrefix: 'Corrección del Mentor: ',
      scoreObtained: (score: number, req: number) =>
        `Puntuación obtenida: ${score}% (Requerido: ${req}%)`,
      quizPassedMsg:
        'Teoría validada. Pasa de inmediato a la simulación práctica para desbloquear el siguiente módulo.',
      quizFailedMsg:
        'Insuficiente. No tocarás servidores en producción con estas lagunas. Revisa las correcciones y vuelve a intentarlo.',
      startLabBtn: (num: string) => `Iniciar Lab ${num}`,
      restartQuizBtn: 'Reiniciar control',
      selectedAnswers: (a: number, total: number) => `${a} / ${total} respuestas seleccionadas`,
      submitQuizBtn: 'Enviar control teórico'
    },
    lab: {
      mandatorySim: 'Simulación práctica obligatoria',
      reviewCourse: 'Repasar curso',
      nextModuleUnlocked: 'Siguiente módulo desbloqueado',
      validationTitle: 'Validación del Mentor — Lab aprobado',
      accessModule: (n: number) => `Ir al Módulo ${n}`,
      solutionAttemptCounter: (n: number, max: number) =>
        `Intento incorrecto ${n}/${max} — La solución oficial se desbloqueará tras ${max} intentos incorrectos.`,
      solutionUnlockedTitle: 'Solución oficial del laboratorio desbloqueada',
      solutionUnlockedSubtitle:
        'Se alcanzaron 3 intentos incorrectos — consulta la guía paso a paso del Mentor Sénior para comprender y aprobar el ejercicio.',
      showSolutionBtn: 'Ver solución',
      hideSolutionBtn: 'Ocultar solución'
    },
    terrain: {
      eyebrow: 'Entrenamiento operativo continuo · Reflejos SOC L1, L2, Red/Blue y Auditoría',
      title: 'Terreno SOC',
      desc: 'Entrena tus reflejos en 8 talleres prácticos: guardia nocturna SLA, detección KQL/SPL/Sigma, redacción de informes de incidentes, modo Purple Team, Threat Hunting libre, mini-labs OSCP/CEH/ISO 27001, entrevista técnica y flashcards.',
      tabs: {
        garde: 'Guardia Nocturna',
        detection: 'KQL / SPL / Sigma',
        tickets: 'Informes y Escalado',
        purple: 'Modo Purple Team',
        chasse: 'Threat Hunting',
        certlabs: 'Labs OSCP / CEH / ISO',
        entretien: 'Entrevista SOC',
        flashcards: 'Flashcards'
      }
    },
    certs: {
      eyebrow: 'Centro de Simulacros · Ciberseguridad y Cloud',
      heroTitle: 'Prepara tus certificaciones oficiales en condiciones de examen.',
      heroDesc:
        'Practica con corrección inmediata o lanza un examen cronometrado de CompTIA A+ V15, SC-900, CompTIA Security+ SY0-801/701, CEH v13, OSCP/OSCP+, CISSP, ISO 27001:2022 (+ Amd 1:2024), AWS, Azure y Google Cloud.',
      allProviders: 'Todos',
      availableCount: (n: number) => `${n} exámenes disponibles`,
      threshold: (pct: number) => `Mínimo ${pct}%`,
      domainsLabel: 'Dominios:',
      scenarioQuestions: (n: number) => `${n} preguntas con escenario`,
      officialDuration: 'Duración oficial',
      bestScore: (pct: number) => `Mejor: ${pct}%`,
      timedExamBtn: 'Simulacro cronometrado',
      practiceBtn: 'Modo práctica',
      backToCerts: 'Volver a certificaciones',
      resultsPrefix: 'Resultados —',
      retakeBtn: 'Repetir examen',
      scoreObtained: 'Puntuación obtenida',
      correctAnswers: (ok: number, total: number) => `${ok} / ${total} respuestas correctas`,
      officialThreshold: 'Umbral oficial requerido',
      modeTimed: 'Simulacro cronometrado',
      modePractice: 'Práctica guiada',
      modeLabel: 'Modo:',
      verdictLabel: 'Veredicto',
      passed: 'APROBADO',
      failed: 'SUSPENDIDO',
      readyOfficial: 'Listo para el examen oficial',
      reviewWeak: 'Requiere repaso focalizado en dominios débiles',
      debriefTitle: (code: string) => `Debriefing ${code}`,
      debriefPassed: (code: string, pct: number) =>
        `Resultado sólido en ${code} (${pct}%). Repasa las preguntas en las que dudaste para asegurar margen en el examen oficial.`,
      debriefFailed: (pct: number, req: number) =>
        `Puntuación insuficiente (${pct}% frente a ${req}% requerido). Aún no reserves tu voucher: estudia las explicaciones y repite el simulacro hasta superar el 85%.`,
      domainPerf: 'Rendimiento por dominio oficial',
      detailedReview: 'Corrección detallada',
      correct: 'Correcta',
      incorrect: 'Incorrecta',
      contextPrefix: 'Contexto:',
      yourAnswer: 'Tu respuesta:',
      noAnswer: 'Sin respuesta',
      rightAnswer: 'Respuesta correcta:',
      quitSession: 'Salir de la sesión',
      modeTimedShort: 'Modo Simulacro Cronometrado',
      modePracticeShort: 'Modo Práctica (Corrección inmediata)',
      finishAndGrade: (a: number, total: number) => `Finalizar y corregir (${a}/${total})`,
      questionOf: (cur: number, total: number) => `Pregunta ${cur} de ${total}`,
      flagged: 'Marcada para revisar',
      flag: 'Marcar para revisar',
      scenarioPrefix: 'Escenario: ',
      goodAnswerPrefix: 'Respuesta correcta: ',
      mentorExplainPrefix: 'Explicación del Mentor: ',
      prev: 'Anterior',
      next: 'Siguiente',
      submitExam: 'Enviar examen',
      questionGrid: 'Panel de preguntas',
      answered: 'Respondidas',
      toReview: 'Por revisar (★)'
    },
    logbook: {
      eyebrow: 'Seguimiento individual',
      title: 'Bitácora Operativa',
      resetBtn: 'Reiniciar progreso',
      resetConfirmPrompt: '¿Borrar todo tu progreso?',
      confirm: 'Confirmar',
      cancel: 'Cancelar',
      kpiRank: 'Nivel SOC actual',
      kpiModules: 'Módulos aprobados (Curso + Lab)',
      kpiCerts: 'Simulacros aprobados',
      kpiRules: 'Reglas KQL / SPL / Sigma validadas',
      nightShift: 'Guardia Nocturna:',
      notEvaluated: 'Sin evaluar',
      incidentReports: 'Informes de incidente:',
      purpleTeam: 'Purple Team:',
      threatHunting: 'Threat Hunting:',
      certLabs: 'Labs OSCP/CEH/ISO:',
      flashcards: 'Flashcards:',
      openTerrain: 'Abrir Terreno SOC',
      tutorEvalTitle: 'Evaluación del mentor',
      tutorEval0:
        'Aún no has aprobado ningún módulo. Comienza con el Módulo 01 sobre fundamentos de red y aprueba tu primer control teórico.',
      tutorEvalL1: (n: number) =>
        `Avanzas hacia la cualificación SOC L1 (${n} módulo(s) validado(s)). Mantén el rigor en cabeceras SMTP y filtrado SIEM.`,
      tutorEvalL2:
        'Cualificación SOC L1 alcanzada. Continúa con los módulos SOC L2 (MITRE ATT&CK, Ransomware, CloudTrail, PCAP Wireshark, Sentinel Entra ID y Threat Intel) y entrena en Terreno SOC.',
      tutorEvalDone:
        'Plan completo SOC L1 y L2 Avanzado validado. Tu perfil está preparado para turnos reales, entrevistas técnicas y certificaciones oficiales.',
      unlockedModulesJournal: 'Registro de módulos desbloqueados',
      accessibleShort: (u: number, total: number) => `${u} / ${total} accesibles`,
      colModule: 'Módulo',
      colPhase: 'Fase',
      colTheory: 'Control teórico',
      colLab: 'Laboratorio real',
      validatedScore: (s: number) => `Aprobado (${s}%)`,
      toValidate: 'Pendiente',
      validated: 'Aprobado',
      readyToLaunch: 'Listo para iniciar',
      locked: 'Bloqueado',
      moreHidden: (rem: number, curNum: string) =>
        `${rem} módulo(s) adicional(es) oculto(s) hasta completar el Módulo ${curNum}.`,
      examHistoryTitle: 'Historial de simulacros de certificación',
      openExamCenter: 'Abrir centro de exámenes',
      noExamsYet:
        'Ningún simulacro realizado aún (CompTIA A+, SC-900, Security+, CEH, OSCP, CISSP, ISO 27001, AWS, Azure, GCP).',
      launchFirstExam: 'Iniciar mi primer simulacro',
      colCert: 'Certificación',
      colMode: 'Modo',
      colDate: 'Fecha',
      colScore: 'Nota',
      colVerdict: 'Veredicto',
      modeExamShort: 'Simulacro',
      modePracticeShort: 'Práctica'
    },
    radar: {
      eyebrow: 'Mapa de competencias · Empleabilidad y Hoja de ruta',
      title: 'Radar de Competencias e Índice de Empleabilidad',
      l1Index: 'Índice SOC L1:',
      l2Index: 'Índice SOC L2:',
      ariaLabel: 'Gráfico radar de competencias en 6 dominios de ciberseguridad',
      verdictL1: 'Veredicto Empleabilidad SOC L1',
      verdictL2: 'Veredicto Empleabilidad SOC L2',
      l1High: 'Listo para entrevistas L1',
      l1Mid: 'En progreso activo',
      l1Low: 'Reforzar fundamentos',
      l2High: 'Perfil L2 / Purple confirmado',
      l2Mid: 'Transición L1 → L2',
      l2Low: 'Objetivo a medio plazo',
      planHeading: 'Plan personalizado 30 / 60 / 90 días (enfocado en áreas prioritarias)',
      day1: 'Días 1 – 30 · Prioridad absoluta',
      day31: 'Días 31 – 60 · Aceleración técnica',
      day61: 'Días 61 – 90 · Empleabilidad y Certificación',
      day61Target:
        'Exporta 2 informes de incidentes (.md) para tu portafolio, supera 2 guardias nocturnas ≥ 80% y aprueba un simulacro oficial (Security+, SC-900, CEH o ISO 27001).',
      currentToGoal: (cur: number, goal: number) => `Nota actual: ${cur}% → Objetivo ≥ ${goal}%`,
      roleTarget: (l1: number, l2: number) => `Nivel puesto: SOC L1 (${l1}%) · SOC L2 (${l2}%)`,
      domains: {
        reseau: {
          label: 'Red y PCAP',
          rec: 'Aprueba los módulos 01, 02 y 09 (PCAP Wireshark) + el mini-lab Nmap CEH.'
        },
        winad: {
          label: 'Windows y AD',
          rec: 'Completa los módulos SIEM/EDR/Kerberoasting (04–06) y los retos KQL/SPL/Sigma.'
        },
        cloud: {
          label: 'Cloud e IAM',
          rec: 'Trabaja AWS CloudTrail (08), Sentinel/Entra ID (10) y SC-900 / SAA-C03.'
        },
        cti: {
          label: 'Threat Intel e IR',
          rec: 'Practica el playbook Ransomware (07), Threat Hunting libre y redacción de tickets.'
        },
        grc: {
          label: 'GRC y Auditoría',
          rec: 'Realiza el mini-lab SoA ISO 27001, la nota CISO y los simulacros ISO 27001 / CISSP.'
        },
        offensif: {
          label: 'Ofensivo y Purple',
          rec: 'Ejecuta la Kill Chain Purple Team, el mini-lab OSCP Linux PrivEsc y quizzes OSCP / CEH.'
        }
      }
    },
    security: {
      eyebrow: 'Autenticación · Evidencias · Supervisión',
      title: 'Cuenta y Seguridad',
      logoutBtn: 'Cerrar sesión segura',
      serverOffline:
        'El servidor seguro de autenticación no está disponible en este alojamiento estático. Tus cursos, labs y exámenes siguen funcionando con almacenamiento local validado.',
      tabLogin: 'Iniciar sesión',
      tabRegister: 'Crear cuenta',
      tabReset: 'Olvidé mi contraseña',
      emailLabel: 'Correo profesional o personal',
      pwdLabel: 'Contraseña',
      totpPromptLabel: 'Doble Factor (2FA) — Código TOTP de 6 dígitos o código de respaldo (XXXX-XXXX)',
      verifying: 'Verificando…',
      validate2faLogin: 'Validar código 2FA e iniciar sesión',
      loginBtn: 'Iniciar sesión',
      analystNameLabel: 'Nombre de analista',
      strongPwdLabel: 'Contraseña segura (10+ car., mayúscula, minúscula, número, símbolo)',
      creating: 'Creando cuenta…',
      createAccountBtn: 'Crear cuenta de aprendiz',
      resetStep1: '1. Solicitar token de restablecimiento (caducidad estricta: 15 minutos)',
      generateLinkBtn: 'Generar enlace',
      resetStep2: '2. Definir nueva contraseña (uso único + revocación de sesiones)',
      validateResetBtn: 'Confirmar restablecimiento',
      protectionsTitle: 'Protecciones activas en servidor',
      protections: [
        'Hash robusto scrypt con sal aleatoria y comparación en tiempo constante.',
        'Bloqueo automático de 15 min tras 5 intentos fallidos + límite de tasa por IP.',
        'Cookies de sesión HttpOnly seguras + token anti-CSRF por sesión.',
        'Base de datos SQLite local con 100 % de consultas parametrizadas.',
        'Tokens de restablecimiento de un solo uso con caducidad automática de 15 minutos.'
      ],
      roleAdmin: 'Administrador SOC',
      roleTrainee: 'Aprendiz',
      totpActive: 'Activo',
      totpInactive: 'Inactivo',
      syncNote: 'Progreso sincronizado en SQLite (consultas parametrizadas + protección CSRF)',
      twoFaTitle: 'Autenticación de Doble Factor (2FA TOTP · RFC 6238)',
      twoFaDesc:
        'Compatible con Google Authenticator, Aegis, Ente Auth, 1Password y Bitwarden. Secreto cifrado en reposo (AES-256-GCM) y 8 códigos de respaldo únicos con hash scrypt.',
      statusEnabled: 'Estado: Activado',
      statusRecommended: 'Estado: Recomendado',
      configure2faBtn: 'Configurar doble factor (2FA TOTP)',
      generatingKey: 'Generando clave…',
      copyKey: 'Copiar clave',
      enable2faBtn: 'Activar 2FA',
      disable2faTitle: 'Desactivar doble factor (requiere contraseña actual + código 2FA)',
      disable2faBtn: 'Desactivar 2FA',
      recoveryTitle: 'Tus 8 códigos de respaldo de un solo uso (se muestran una vez — guárdalos offline)',
      copyCodes: 'Copiar los 8 códigos',
      sessionsTitle: (n: number) => `Gestión de Sesiones Activas (${n})`,
      sessionsDesc:
        'Consulta todos los dispositivos conectados a tu cuenta y revoca de inmediato cualquier sesión sospechosa.',
      refresh: 'Actualizar',
      revokeOthers: 'Revocar otras sesiones',
      currentSession: 'Sesión actual',
      openedAt: 'Abierta:',
      closeCurrentSession: 'Cerrar esta sesión',
      revokeRemote: 'Revocar a distancia',
      uploadTitle: 'Carga segura de evidencias SOC',
      uploadDesc:
        'Validación estricta en servidor: .txt, .log, .json, .png, .jpg · máx. 2 MB · verificación de magic bytes y huella SHA-256.',
      uploadBtn: 'Subir evidencia',
      analyzing: 'Analizando…',
      colFile: 'Archivo',
      colType: 'Tipo',
      colSize: 'Tamaño',
      adminLockedTitle: 'Consola de Administrador SOC (Rutas /api/admin/* bloqueadas)',
      adminInitBtn: 'Inicializar cuenta Admin',
      adminUnlockBtn: 'Desbloquear Admin',
      adminConsoleTitle: 'Consola Admin — Monitor de Actividades Sospechosas',
      adminConsoleDesc:
        'Acceso verificado en servidor (rol admin requerido). Registro en tiempo real de inicios fallidos, bloqueos CSRF/CORS y cargas rechazadas.',
      metricUsers: 'Cuentas registradas',
      metricSessions: 'Sesiones activas',
      metricUploads: 'Evidencias verificadas',
      metricAlerts: 'Alertas HIGH / CRITICAL',
      auditLogTitle: 'Registro de auditoría de seguridad (últimos 50 eventos)',
      colSeverity: 'Severidad',
      colEvent: 'Evento',
      colDetails: 'Detalles'
    }
  }
} as const;

const MODULE_META_TRANSLATIONS: Record<
  Exclude<Language, 'fr'>,
  Record<string, { title: string; subtitle: string; phase: string }>
> = {
  en: {
    'mod-01-reseau': {
      phase: 'Foundations (Level 0)',
      title: 'Networking Foundations, TCP/IP & Linux Diagnostics',
      subtitle: 'Critical ports, DNS, active sockets, and baseline network traffic triage on Linux.'
    },
    'mod-02-linux-logs': {
      phase: 'Foundations (Level 0)',
      title: 'Linux Logs, SSH Authentication & Hardening',
      subtitle: 'Analyze /var/log/auth.log, spot successful brute-force logins, and audit SSH persistence.'
    },
    'mod-03-phishing': {
      phase: 'SOC L1 Analyst',
      title: 'Phishing Analysis, SMTP Headers & Attachments',
      subtitle: 'SPF, DKIM, DMARC, quishing, IOC defanging, and email gateway containment.'
    },
    'mod-04-siem': {
      phase: 'SOC L1 Analyst',
      title: 'SIEM Triage, Correlation & False Positives',
      subtitle: 'Correlate Windows Event IDs 4625/4624/4672 in a SIEM and qualify alerts.'
    },
    'mod-05-edr': {
      phase: 'SOC L1 Analyst',
      title: 'EDR Investigation, Process Trees & PowerShell',
      subtitle: 'Suspicious parent-child chains (WINWORD → PowerShell -enc), Base64 decoding, and host isolation.'
    },
    'mod-06-mitre-ad': {
      phase: 'SOC L2 Analyst',
      title: 'MITRE ATT&CK, Active Directory & Kerberoasting',
      subtitle: 'Detect Kerberoasting (Event ID 4769 RC4), LSASS dumping, and AD lateral movement.'
    },
    'mod-07-ir-ransomware': {
      phase: 'SOC L2 Analyst',
      title: 'Ransomware Incident Response (PICERL Playbook)',
      subtitle: 'Execute Identification, Containment, Eradication, and Recovery without triggering traps.'
    },
    'mod-08-cloud-aws': {
      phase: 'SOC L2 Analyst',
      title: 'AWS CloudTrail, IAM & S3 Investigation',
      subtitle: 'Detect compromised IAM keys, suspicious CreateAccessKey calls, and exposed S3 buckets.'
    },
    'mod-09-pcap': {
      phase: 'SOC L2 Analyst',
      title: 'PCAP Network Forensics & Wireshark Analysis',
      subtitle: 'Reconstruct TCP streams, spot DNS tunneling, and extract exfiltrated files.'
    },
    'mod-10-sentinel-entra': {
      phase: 'SOC L2 Analyst',
      title: 'Microsoft Sentinel, Entra ID & MFA Bypass',
      subtitle: 'Detect impossible travel, MFA fatigue, and AiTM session hijacking across Microsoft 365.'
    },
    'mod-11-threat-intel': {
      phase: 'SOC L2 Analyst',
      title: 'Cyber Threat Intelligence (CTI) & C2 Infrastructure Pivoting',
      subtitle: 'Enrich malware hashes, pivot across C2 domains and IPs, and map adversary TTPs.'
    }
  },
  es: {
    'mod-01-reseau': {
      phase: 'Fundamentos (Nivel 0)',
      title: 'Fundamentos de Red, TCP/IP y Diagnóstico Linux',
      subtitle: 'Puertos críticos, DNS, sockets activos y triaje básico de tráfico en Linux.'
    },
    'mod-02-linux-logs': {
      phase: 'Fundamentos (Nivel 0)',
      title: 'Registros Linux, Autenticación SSH y Endurecimiento',
      subtitle: 'Analizar /var/log/auth.log, detectar fuerza bruta exitosa y revisar persistencia SSH.'
    },
    'mod-03-phishing': {
      phase: 'Analista SOC L1',
      title: 'Análisis de Phishing, Cabeceras SMTP y Adjuntos',
      subtitle: 'SPF, DKIM, DMARC, quishing, defanging de IOC y contención en correo.'
    },
    'mod-04-siem': {
      phase: 'Analista SOC L1',
      title: 'Triaje SIEM, Correlación y Falsos Positivos',
      subtitle: 'Correlacionar Event IDs de Windows 4625/4624/4672 en el SIEM y calificar alertas.'
    },
    'mod-05-edr': {
      phase: 'Analista SOC L1',
      title: 'Investigación EDR, Árbol de Procesos y PowerShell',
      subtitle: 'Cadenas padre-hijo sospechosas (WINWORD → PowerShell -enc), decodificación Base64 y aislamiento.'
    },
    'mod-06-mitre-ad': {
      phase: 'Analista SOC L2',
      title: 'MITRE ATT&CK, Active Directory y Kerberoasting',
      subtitle: 'Detectar Kerberoasting (Event ID 4769 RC4), volcado LSASS y movimiento lateral AD.'
    },
    'mod-07-ir-ransomware': {
      phase: 'Analista SOC L2',
      title: 'Respuesta ante Incidentes Ransomware (Playbook PICERL)',
      subtitle: 'Ejecutar Identificación, Contención, Erradicación y Recuperación evitando errores críticos.'
    },
    'mod-08-cloud-aws': {
      phase: 'Analista SOC L2',
      title: 'Investigación Cloud AWS CloudTrail, IAM y S3',
      subtitle: 'Detectar claves IAM comprometidas, llamadas CreateAccessKey sospechosas y buckets S3 públicos.'
    },
    'mod-09-pcap': {
      phase: 'Analista SOC L2',
      title: 'Análisis de Red PCAP y Forense con Wireshark',
      subtitle: 'Reconstruir flujos TCP, detectar tunneling DNS y extraer archivos exfiltrados.'
    },
    'mod-10-sentinel-entra': {
      phase: 'Analista SOC L2',
      title: 'Microsoft Sentinel, Entra ID y Evasión de MFA',
      subtitle: 'Detectar viajes imposibles, fatiga MFA y robo de sesión AiTM en Microsoft 365.'
    },
    'mod-11-threat-intel': {
      phase: 'Analista SOC L2',
      title: 'Cyber Threat Intelligence (CTI) y Pivoting C2',
      subtitle: 'Enriquecer hashes maliciosos, pivotar por infraestructura C2 y mapear TTPs.'
    }
  }
};

const CERT_META_TRANSLATIONS: Record<
  Exclude<Language, 'fr'>,
  Record<string, { level: string; description: string }>
> = {
  en: {
    'sc-900': {
      level: 'Foundational',
      description: 'Zero Trust, Microsoft Entra ID, Defender XDR, Microsoft Sentinel, and Purview governance.'
    },
    'security-plus': {
      level: 'Intermediate · SOC L1 Benchmark',
      description:
        'SY0-801 edition (launched Nov 2026; SY0-701 overlap through June 2027): AI/deepfake threats, quishing, Zero Trust, cryptography, SOC operations, and governance.'
    },
    'comptia-a-plus': {
      level: 'Foundational · IT, Systems & Support',
      description:
        'Active V15 series (220-1201 / 220-1202): modern hardware, UEFI/TPM 2.0, SOHO networking, Windows 11/Linux/macOS, cloud, endpoint security, and troubleshooting.'
    },
    'aws-sa': {
      level: 'Intermediate · Cloud Architecture',
      description: 'Resilient architectures, VPC, IAM, KMS, multi-AZ high availability, and AWS security.'
    },
    'az-900': {
      level: 'Foundational · Azure Cloud',
      description: 'Cloud concepts, Azure architecture, virtual networking, RBAC/Policy governance, and core security.'
    },
    'az-305': {
      level: 'Advanced · Azure Architect',
      description:
        'Designing secure Azure architectures, Landing Zones, Private Link, identity, and resilience (AZ-104 prerequisite required for Expert certification).'
    },
    'aws-clf': {
      level: 'Foundational · AWS Cloud',
      description: 'AWS fundamentals, IAM security, GuardDuty, CloudTrail, billing, and Well-Architected Framework.'
    },
    'gcp-cdl': {
      level: 'Foundational · Google Cloud',
      description: 'GCP fundamentals, Security Command Center, Google SecOps (Chronicle), IAM, VPC Service Controls, and Zero Trust.'
    },
    oscp: {
      level: 'Advanced · 100% Practical · Pentest / Red Team',
      description:
        'Current PEN-200 format: 24h practical exam (scaled 400/500 scoring, bonus points removed, Active Directory Assumed Compromise). Awards OSCP (lifetime) + OSCP+ (3-year renewal).'
    },
    ceh: {
      level: 'Intermediate · Ethical Hacking & AI',
      description:
        'CEH v13 (AI Edge): reconnaissance, Nmap scanning, enumeration, sniffing, OWASP vulnerabilities, AI attacks/defenses (LLM/prompt injection), and IDS evasion.'
    },
    cissp: {
      level: 'Expert · Governance, Architecture & Management',
      description:
        'CAT format (100–150 Q, 3h) & current ISC2 weights (Domain 1: 16%, Domain 8: 10%): governance, risk, AI governance / Shadow AI, security models, IAM, operations, and SDLC.'
    },
    'iso-27001': {
      level: 'Advanced · ISMS, GRC & Audit',
      description:
        'ISMS Clauses 4–10 including Amendment 1:2024 (climate change 4.1 & 4.2), Annex A (93 controls in 4 themes), Statement of Applicability (SoA), and ISO 19011 auditing.'
    }
  },
  es: {
    'sc-900': {
      level: 'Fundamental',
      description: 'Zero Trust, Microsoft Entra ID, Defender XDR, Microsoft Sentinel y gobierno Microsoft Purview.'
    },
    'security-plus': {
      level: 'Intermedio · Referencia SOC L1',
      description:
        'Edición SY0-801 (lanzada en nov. 2026; transición SY0-701 hasta junio 2027): amenazas IA/deepfakes, quishing, Zero Trust, criptografía, operaciones SOC y gobierno.'
    },
    'comptia-a-plus': {
      level: 'Fundamental · TI, Sistemas y Soporte',
      description:
        'Serie activa V15 (220-1201 / 220-1202): hardware moderno, UEFI/TPM 2.0, redes SOHO, Windows 11/Linux/macOS, cloud, seguridad de endpoints y resolución metódica.'
    },
    'aws-sa': {
      level: 'Intermedio · Arquitectura Cloud',
      description: 'Arquitecturas resilientes, VPC, IAM, KMS, alta disponibilidad multi-AZ y seguridad en AWS.'
    },
    'az-900': {
      level: 'Fundamental · Cloud Azure',
      description: 'Conceptos Cloud, arquitectura Azure, redes virtuales, gobierno RBAC/Policy y seguridad base.'
    },
    'az-305': {
      level: 'Avanzado · Arquitecto Azure',
      description:
        'Diseño de arquitecturas Azure seguras, Landing Zones, Private Link, identidad y resiliencia (requiere AZ-104 para el título Solutions Architect Expert).'
    },
    'aws-clf': {
      level: 'Fundamental · Cloud AWS',
      description: 'Fundamentos AWS, seguridad IAM, GuardDuty, CloudTrail, facturación y Well-Architected Framework.'
    },
    'gcp-cdl': {
      level: 'Fundamental · Google Cloud',
      description: 'Fundamentos GCP, Security Command Center, Google SecOps (Chronicle), IAM, VPC Service Controls y Zero Trust.'
    },
    oscp: {
      level: 'Avanzado · 100 % Práctico · Pentest / Red Team',
      description:
        'Formato actual PEN-200: examen práctico de 24h (puntuación escalada 400/500, sin puntos bonus, Active Directory en «Assumed Compromise»). Otorga OSCP (vitalicio) + OSCP+ (3 años).'
    },
    ceh: {
      level: 'Intermedio · Hacking Ético e IA',
      description:
        'CEH v13 (AI Edge): reconocimiento, escaneo Nmap, enumeración, sniffing, vulnerabilidades OWASP, ataques/defensas de IA (LLM/prompt injection) y evasión de IDS.'
    },
    cissp: {
      level: 'Experto · Gobierno, Arquitectura y Gestión',
      description:
        'Formato CAT (100–150 P, 3h) y pesos ISC2 actuales (Dominio 1: 16 %, Dominio 8: 10 %): gobierno, riesgos, gobierno de IA / Shadow AI, modelos de seguridad, IAM, operaciones y SDLC.'
    },
    'iso-27001': {
      level: 'Avanzado · SGSI, GRC y Auditoría',
      description:
        'Cláusulas 4 a 10 del SGSI con la Enmienda 1:2024 (cambio climático 4.1 y 4.2), Anexo A (93 controles en 4 temas), SoA y auditoría ISO 19011.'
    }
  }
};

export type TranslationDict = (typeof TRANSLATIONS)[Language];

interface I18nContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  t: TranslationDict;
  localizeModule: (mod: SocModule) => { title: string; subtitle: string; phase: string };
  localizeCert: (track: CertificationTrack) => { level: string; description: string };
  localizeDifficulty: (difficulty: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(loadInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const setLang = (next: Language) => {
    if (next === 'fr' || next === 'en' || next === 'es') {
      setLangState(next);
    }
  };

  const value = useMemo<I18nContextValue>(() => {
    const t = TRANSLATIONS[lang];
    return {
      lang,
      setLang,
      t,
      localizeModule: (mod: SocModule) => {
        if (lang === 'fr') {
          return { title: mod.title, subtitle: mod.subtitle, phase: mod.phase };
        }
        const entry = MODULE_META_TRANSLATIONS[lang][mod.id];
        return entry || { title: mod.title, subtitle: mod.subtitle, phase: mod.phase };
      },
      localizeCert: (track: CertificationTrack) => {
        if (lang === 'fr') {
          return { level: track.level, description: track.description };
        }
        const entry = CERT_META_TRANSLATIONS[lang][track.id];
        return entry || { level: track.level, description: track.description };
      },
      localizeDifficulty: (difficulty: string) => {
        if (lang === 'fr') return difficulty;
        const map: Record<Exclude<Language, 'fr'>, Record<string, string>> = {
          en: {
            Fondamental: 'Foundational',
            Intermédiaire: 'Intermediate',
            Avancé: 'Advanced'
          },
          es: {
            Fondamental: 'Fundamental',
            Intermédiaire: 'Intermedio',
            Avancé: 'Avanzado'
          }
        };
        return map[lang][difficulty] || difficulty;
      }
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
