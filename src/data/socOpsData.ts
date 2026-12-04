import {
  NightShiftAlert,
  DetectionChallenge,
  InterviewQuestion,
  FlashcardItem
} from '../types/soc';

export const NIGHT_SHIFT_ALERTS: NightShiftAlert[] = [
  {
    id: 'ns-01',
    ticketCode: 'INC-NS-101',
    arrivalOffsetSec: 0,
    slaMinutes: 15,
    severity: 'CRITICAL',
    title: 'Exécution PsExec + dump LSASS sur serveur Finance',
    sourceTool: 'EDR',
    hostOrAccount: 'SRV-FIN-02',
    srcIp: '10.10.22.41',
    rawEvidence:
      'Parent: PSEXESVC.exe -> Child: rundll32.exe comsvcs.dll, MiniDump 624 C:\\Temp\\lsass.dmp full',
    contextNote: 'Aucun changement ITSM prévu cette nuit sur SRV-FIN-02.',
    correctAction: 'escalate_l2',
    explanation:
      'Vrai Positif critique : dump mémoire LSASS via comsvcs.dll (MITRE T1003.001) après mouvement latéral PsExec. Escalade L2 + isolation immédiate.'
  },
  {
    id: 'ns-02',
    ticketCode: 'INC-NS-102',
    arrivalOffsetSec: 12,
    slaMinutes: 30,
    severity: 'MEDIUM',
    title: 'Scan de ports TCP interne depuis 10.10.5.20',
    sourceTool: 'SIEM',
    hostOrAccount: 'VLAN-SERVEURS',
    srcIp: '10.10.5.20',
    rawEvidence: '4800 SYN packets / 2 min from 10.10.5.20 (nessus-prod-01.bastion.local)',
    contextNote: 'Ticket CHG-4410 approuvé : campagne mensuelle de scan de vulnérabilités Qualys/Nessus de 02h00 à 04h00.',
    correctAction: 'close_bp',
    explanation:
      'Bénin Positif : activité réelle mais légitime, corrélée au scanner autorisé nessus-prod-01 et au ticket de changement CHG-4410.'
  },
  {
    id: 'ns-03',
    ticketCode: 'INC-NS-103',
    arrivalOffsetSec: 25,
    slaMinutes: 15,
    severity: 'HIGH',
    title: 'Création de clé IAM hors heures ouvrées',
    sourceTool: 'CloudTrail',
    hostOrAccount: 'aws-prod / svc-billing',
    srcIp: '185.220.101.99',
    rawEvidence: 'eventName=CreateAccessKey userIdentity=svc-billing sourceIP=185.220.101.99 (Tor Exit Node)',
    contextNote: 'svc-billing n’est censé tourner que depuis eu-west-3 via un rôle IAM.',
    correctAction: 'escalate_l2',
    explanation:
      'Vrai Positif : persistance IAM depuis un nœud de sortie Tor. Escalade L2 immédiate et révocation de clé.'
  },
  {
    id: 'ns-04',
    ticketCode: 'INC-NS-104',
    arrivalOffsetSec: 38,
    slaMinutes: 30,
    severity: 'MEDIUM',
    title: 'Alerte SQL Injection sur formulaire de recherche',
    sourceTool: 'SIEM',
    hostOrAccount: 'WAF-PROD-01',
    srcIp: '82.64.112.19',
    rawEvidence: 'GET /catalogue?q=Cote+d%27Or+Chocolat -> Rule 942100 triggered (apostrophe simple)',
    contextNote: 'Client légitime cherchant le produit "Côte d’Or Chocolat" ; aucune syntaxe SQL malveillante.',
    correctAction: 'close_fp',
    explanation:
      'Faux Positif : règle WAF trop sensible déclenchée par une apostrophe française dans un nom de produit.'
  },
  {
    id: 'ns-05',
    ticketCode: 'INC-NS-105',
    arrivalOffsetSec: 52,
    slaMinutes: 15,
    severity: 'CRITICAL',
    title: 'Voyage impossible + règle de transfert Outlook',
    sourceTool: 'Entra ID',
    hostOrAccount: 'c.dubois@bastion-corp.fr',
    srcIp: '91.199.212.52',
    rawEvidence:
      '02:05 Paris (FR) -> 02:14 Lagos (NG) + New-InboxRule ForwardTo=drop-mail@proton-secure.xyz',
    contextNote: 'Aucun déplacement professionnel déclaré ; IP appartenant à un hébergeur VPN.',
    correctAction: 'escalate_l2',
    explanation:
      'Vrai Positif : compromission de boîte Microsoft 365 avec persistance par règle de transfert. Révoquer les sessions et escalader.'
  },
  {
    id: 'ns-06',
    ticketCode: 'INC-NS-106',
    arrivalOffsetSec: 66,
    slaMinutes: 30,
    severity: 'HIGH',
    title: 'Déploiement script PowerShell signé par l’équipe IT',
    sourceTool: 'EDR',
    hostOrAccount: 'WKS-PAR-114',
    srcIp: '10.10.12.114',
    rawEvidence:
      'Parent: IntuneManagementExtension.exe -> Child: powershell.exe -File C:\\ProgramData\\BastionIT\\inventory_signed.ps1 (Signed: Bastion Corp CA)',
    contextNote: 'Déploiement planifié via Microsoft Intune validé par la DSI (CHG-4418).',
    correctAction: 'close_bp',
    explanation:
      'Bénin Positif : script signé en interne et déployé par Intune dans le cadre d’un changement approuvé.'
  }
];

export const DETECTION_CHALLENGES: DetectionChallenge[] = [
  {
    id: 'det-kql-ps-enc',
    language: 'KQL',
    title: 'Détecter PowerShell encodé lancé par Microsoft Office',
    mitreId: 'T1059.001',
    difficulty: 'SOC L1',
    brief:
      'Écrivez une requête KQL Microsoft Sentinel / Defender sur la table DeviceProcessEvents qui isole les lancements de powershell.exe depuis WINWORD.EXE ou EXCEL.EXE avec l’argument -enc (ou -EncodedCommand).',
    starterCode: 'DeviceProcessEvents\n| where TimeGenerated > ago(24h)\n',
    solutionExample:
      'DeviceProcessEvents\n| where TimeGenerated > ago(24h)\n| where InitiatingProcessFileName in~ ("WINWORD.EXE", "EXCEL.EXE")\n| where FileName =~ "powershell.exe"\n| where ProcessCommandLine has "-enc"\n| project TimeGenerated, DeviceName, AccountName, ProcessCommandLine',
    sampleLogs: [
      {
        id: 'kql-1',
        isAttack: true,
        summary: 'WINWORD.EXE -> powershell.exe -nop -w hidden -enc SQBFAFgA...',
        fields: { InitiatingProcessFileName: 'WINWORD.EXE', FileName: 'powershell.exe', ProcessCommandLine: '-enc' }
      },
      {
        id: 'kql-2',
        isAttack: false,
        summary: 'explorer.exe -> powershell.exe Get-Service (script admin normal)',
        fields: { InitiatingProcessFileName: 'explorer.exe', FileName: 'powershell.exe', ProcessCommandLine: 'Get-Service' }
      },
      {
        id: 'kql-3',
        isAttack: false,
        summary: 'WINWORD.EXE -> splwow64.exe (impression document)',
        fields: { InitiatingProcessFileName: 'WINWORD.EXE', FileName: 'splwow64.exe', ProcessCommandLine: 'print' }
      }
    ],
    requiredTokens: ['DeviceProcessEvents', 'WINWORD', 'powershell', '-enc'],
    mentorFeedbackSuccess:
      'Requête KQL précise : vous captez le vrai positif Office → PowerShell encodé tout en éliminant le bruit d’administration.'
  },
  {
    id: 'det-spl-spray',
    language: 'SPL',
    title: 'Détecter un Password Spraying Windows (Event ID 4625)',
    mitreId: 'T1110.003',
    difficulty: 'SOC L1',
    brief:
      'Complétez la requête Splunk SPL pour repérer une adresse source (src_ip) ayant généré des échecs EventCode=4625 sur au moins 5 comptes distincts (dc(user)).',
    starterCode: 'index=wineventlog EventCode=4625\n',
    solutionExample:
      'index=wineventlog EventCode=4625\n| stats dc(user) as targeted_users count by src_ip\n| where targeted_users >= 5',
    sampleLogs: [
      {
        id: 'spl-1',
        isAttack: true,
        summary: 'src_ip=45.134.26.91 -> 14 utilisateurs distincts en échec 4625 sur 3 minutes',
        fields: { EventCode: '4625', src_ip: '45.134.26.91', targeted_users: '14' }
      },
      {
        id: 'spl-2',
        isAttack: false,
        summary: 'src_ip=10.10.30.11 -> 1 seul utilisateur (mot de passe oublié après congés)',
        fields: { EventCode: '4625', src_ip: '10.10.30.11', targeted_users: '1' }
      }
    ],
    requiredTokens: ['4625', 'stats', 'dc(', 'src_ip', 'where'],
    mentorFeedbackSuccess:
      'Excellente agrégation SPL : stats dc(user) by src_ip évite les faux positifs d’un utilisateur qui rate son propre mot de passe.'
  },
  {
    id: 'det-sigma-lsass',
    language: 'Sigma',
    title: 'Règle Sigma : Dump mémoire LSASS via comsvcs.dll',
    mitreId: 'T1003.001',
    difficulty: 'SOC L2',
    brief:
      'Complétez cette règle Sigma (logsource process_creation Windows) pour détecter rundll32.exe invoquant comsvcs.dll et MiniDump.',
    starterCode:
      'title: LSASS Memory Dump via Comsvcs\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n',
    solutionExample:
      'title: LSASS Memory Dump via Comsvcs\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    Image|endswith: "\\\\rundll32.exe"\n    CommandLine|contains|all:\n      - "comsvcs"\n      - "MiniDump"\n  condition: selection',
    sampleLogs: [
      {
        id: 'sig-1',
        isAttack: true,
        summary: 'rundll32.exe C:\\Windows\\System32\\comsvcs.dll, MiniDump 624 lsass.dmp full',
        fields: { Image: 'rundll32.exe', CommandLine: 'comsvcs.dll MiniDump' }
      },
      {
        id: 'sig-2',
        isAttack: false,
        summary: 'rundll32.exe printui.dll,PrintUIEntry (configuration imprimante)',
        fields: { Image: 'rundll32.exe', CommandLine: 'printui.dll' }
      }
    ],
    requiredTokens: ['rundll32', 'comsvcs', 'MiniDump', 'condition'],
    mentorFeedbackSuccess:
      'Règle Sigma portable et chirurgicale : directement convertible vers Sentinel KQL, Splunk ou Elastic.'
  },
  {
    id: 'det-kql-kerb',
    language: 'KQL',
    title: 'Chasse Kerberoasting (Event ID 4769 RC4)',
    mitreId: 'T1558.003',
    difficulty: 'SOC L2',
    brief:
      'Rédigez une requête KQL sur SecurityEvent qui détecte les tickets TGS (EventID 4769) chiffrés en RC4 (0x17) en excluant les comptes machines se terminant par $.',
    starterCode: 'SecurityEvent\n| where EventID == 4769\n',
    solutionExample:
      'SecurityEvent\n| where EventID == 4769\n| where EventData has "0x17"\n| where TargetUserName !endswith "$"\n| summarize TgsCount=count() by IpAddress, TargetUserName',
    sampleLogs: [
      {
        id: 'kerb-1',
        isAttack: true,
        summary: 'EventID=4769 TicketEncryptionType=0x17 ServiceName=svc_sql_prod User=t.morel',
        fields: { EventID: '4769', Enc: '0x17', User: 't.morel' }
      },
      {
        id: 'kerb-2',
        isAttack: false,
        summary: 'EventID=4769 TicketEncryptionType=0x12 (AES256) User=PC-RH-04$',
        fields: { EventID: '4769', Enc: '0x12', User: 'PC-RH-04$' }
      }
    ],
    requiredTokens: ['4769', '0x17', '$'],
    mentorFeedbackSuccess:
      'Détection L2 impeccable : le filtre RC4 (0x17) + exclusion des comptes machines ($) réduit drastiquement le bruit.'
  }
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'int-01',
    roleLevel: 'SOC L1',
    category: 'Triage & Phishing',
    timeLimitSec: 45,
    question:
      'Un utilisateur signale avoir cliqué sur un lien de phishing et saisi son mot de passe Microsoft 365 il y a 5 minutes. Quelle séquence d’actions annoncez-vous au recruteur ?',
    followUpTrap: 'Si vous dites seulement « je change le mot de passe », le recruteur vous demande pourquoi l’attaquant reste connecté.',
    options: [
      'Révoquer toutes les sessions/Refresh Tokens Entra ID, réinitialiser le mot de passe, vérifier les règles Inbox & MFA ajoutées, purger le mail et bloquer l’URL',
      'Demander à l’utilisateur de supprimer le mail de sa corbeille et attendre demain',
      'Redémarrer le contrôleur de domaine',
      'Répondre à l’expéditeur pour lui demander de supprimer le mot de passe'
    ],
    correctIndex: 0,
    recruiterRubric:
      'Un bon candidat L1 pense systématiquement à la révocation des jetons de session, à la recherche de persistance (règles Inbox / appareils MFA) et à la purge globale.'
  },
  {
    id: 'int-02',
    roleLevel: 'SOC L1',
    category: 'Réseau & Logs',
    timeLimitSec: 45,
    question:
      'Quelle est la différence entre un Faux Positif, un Bénin Positif et un Vrai Positif en SOC ?',
    followUpTrap: 'Beaucoup de juniors confondent Bénin Positif (scan autorisé) et Faux Positif (erreur de détection).',
    options: [
      'Faux Positif = détection erronée sans activité réelle ; Bénin Positif = activité bien réelle mais légitime/autorisée ; Vrai Positif = activité malveillante confirmée',
      'Bénin Positif signifie un ransomware lent',
      'Faux Positif signifie une attaque manquée',
      'Les trois termes sont synonymes'
    ],
    correctIndex: 0,
    recruiterRubric:
      'La distinction précise entre FP et BP montre que vous avez déjà travaillé sur la qualité des règles SIEM et la réduction de la fatigue d’alerte.'
  },
  {
    id: 'int-03',
    roleLevel: 'SOC L1',
    category: 'Windows & SIEM',
    timeLimitSec: 40,
    question:
      'Vous voyez 300 Event ID 4625 sur 300 comptes différents en 2 minutes depuis la même IP, suivis d’un Event ID 4624. Quelle attaque suspectez-vous ?',
    followUpTrap: 'Le recruteur vérifie que vous n’appelez pas ça un simple brute-force sur un seul compte.',
    options: [
      'Un Password Spraying réussi (T1110.003)',
      'Une attaque XSS réfléchie',
      'Un ARP Spoofing',
      'Une panne matérielle disque'
    ],
    correctIndex: 0,
    recruiterRubric:
      'Reconnaître le pattern 1 IP → N comptes (1 essai par compte) + 1 succès 4624 est un incontournable des entretiens SOC L1.'
  },
  {
    id: 'int-04',
    roleLevel: 'SOC L2',
    category: 'EDR & Mémoire',
    timeLimitSec: 50,
    question:
      'Pourquoi la détection d’accès au processus lsass.exe (Sysmon Event ID 10) est-elle critique en SOC L2 ?',
    followUpTrap: 'Le recruteur demande aussi quel outil légitime peut provoquer des faux positifs sur LSASS.',
    options: [
      'LSASS stocke en mémoire les identifiants/hashes NTLM et tickets Kerberos ; y accéder (Mimikatz, comsvcs.dll) permet le vol de credentials (hors accès légitimes AV/EDR)',
      'LSASS gère uniquement le fond d’écran Windows',
      'LSASS est le serveur DNS de Windows',
      'LSASS ne contient aucune information sensible'
    ],
    correctIndex: 0,
    recruiterRubric:
      'Citer Credential Dumping (T1003.001), Sysmon 10 et mentionner les faux positifs d’antivirus/EDR impressionne toujours un manager SOC L2.'
  },
  {
    id: 'int-05',
    roleLevel: 'SOC L2',
    category: 'Cloud & IAM',
    timeLimitSec: 50,
    question:
      'Une clé AWS AKIA a été poussée par erreur sur un dépôt GitHub public. Quelle est votre réaction SOC immédiate ?',
    followUpTrap: 'Supprimer le commit Git ne révoque PAS la clé — les bots la moissonnent en moins de 60 secondes.',
    options: [
      'Désactiver/révoquer immédiatement la clé dans IAM, auditer CloudTrail sur toute la fenêtre d’exposition (CreateAccessKey, nouveaux rôles, instances lancées) et faire tourner les secrets liés',
      'Faire un git force-push et clôturer le ticket',
      'Attendre la facture AWS de fin de mois',
      'Supprimer le compte AWS entier sans audit'
    ],
    correctIndex: 0,
    recruiterRubric:
      'Savoir que les bots scannent GitHub en temps réel et qu’il faut chasser les persistances secondaires dans CloudTrail est essentiel en L2.'
  },
  {
    id: 'int-06',
    roleLevel: 'SOC L2',
    category: 'Active Directory',
    timeLimitSec: 50,
    question:
      'Comment différencier un Golden Ticket d’un Silver Ticket dans Active Directory ?',
    followUpTrap: 'On attend le compte compromis et le type de ticket Kerberos forgé.',
    options: [
      'Golden Ticket = forge d’un TGT grâce au hash KRBTGT (accès global au domaine) ; Silver Ticket = forge d’un TGS grâce au hash d’un compte de service précis (accès à ce service uniquement)',
      'Silver Ticket donne accès à tout le cloud Azure',
      'Golden Ticket utilise uniquement SSH',
      'Les deux nécessitent uniquement le mot de passe du Wi-Fi'
    ],
    correctIndex: 0,
    recruiterRubric:
      'Maîtriser TGT vs TGS et KRBTGT vs compte de service prouve une compréhension solide de Kerberos en SOC L2.'
  }
];

export const FLASHCARD_DECK: FlashcardItem[] = [
  {
    id: 'fc-win-4624',
    deck: 'Windows Event IDs',
    front: 'Windows Event ID 4624 & 4625',
    back: '4624 = Ouverture de session réussie · 4625 = Échec d’ouverture de session. Toujours corréler le Logon Type (3 = Réseau, 10 = RDP).',
    mnemonic: '4624 = OK (pair), 4625 = Échec (impair juste après).'
  },
  {
    id: 'fc-win-4688',
    deck: 'Windows Event IDs',
    front: 'Windows Event ID 4688 vs Sysmon Event ID 1',
    back: 'Création d’un nouveau processus. Sysmon 1 enrichit avec les hashes (SHA256), ParentCommandLine et métadonnées signées.',
    mnemonic: 'Sysmon 1 = Numéro 1 de l’investigation EDR.'
  },
  {
    id: 'fc-win-4769',
    deck: 'Windows Event IDs',
    front: 'Windows Event ID 4769 (0x17)',
    back: 'Demande de ticket de service Kerberos (TGS). En chiffrement 0x17 (RC4) sur plusieurs SPN = alerte Kerberoasting.',
    mnemonic: '4769 + 0x17 = Kerberoasting.'
  },
  {
    id: 'fc-win-1102',
    deck: 'Windows Event IDs',
    front: 'Windows Event ID 1102',
    back: 'Le journal d’audit Security a été effacé (Defense Evasion — MITRE T1070.001). Toujours critique en SOC.',
    mnemonic: '1102 = Quelqu’un efface ses traces.'
  },
  {
    id: 'fc-net-smb',
    deck: 'Ports & Réseau',
    front: 'Ports 445 / 3389 / 5985',
    back: '445 = SMB (partages & mouvement latéral), 3389 = RDP (bureau à distance), 5985/5986 = WinRM (administration PowerShell distante).',
    mnemonic: 'Le trio d’or du mouvement latéral Windows.'
  },
  {
    id: 'fc-net-kerb',
    deck: 'Ports & Réseau',
    front: 'Ports 88 / 389 / 636',
    back: '88 = Kerberos, 389 = LDAP en clair, 636 = LDAPS (chiffré TLS). Indispensables autour d’Active Directory.',
    mnemonic: '88 Kerb, 389/636 Annuaire LDAP.'
  },
  {
    id: 'fc-net-dns',
    deck: 'Ports & Réseau',
    front: 'Port 53 (UDP vs TCP)',
    back: 'UDP 53 = requêtes DNS classiques ; TCP 53 = transfert de zone (AXFR) ou réponses volumineuses (>512 octets / DNSSEC).',
    mnemonic: 'TCP 53 suspect = risque de Zone Transfer.'
  },
  {
    id: 'fc-mitre-t1003',
    deck: 'MITRE ATT&CK',
    front: 'MITRE T1003.001 — LSASS Memory',
    back: 'Extraction des identifiants depuis la mémoire du processus lsass.exe (Mimikatz, comsvcs.dll, procdump).',
    mnemonic: '1003.001 = Vol de credentials dans LSASS.'
  },
  {
    id: 'fc-mitre-t1059',
    deck: 'MITRE ATT&CK',
    front: 'MITRE T1059.001 — PowerShell',
    back: 'Exécution de commandes et scripts PowerShell malveillants (souvent -nop -w hidden -enc).',
    mnemonic: 'T1059 = Interpréteurs de commandes.'
  },
  {
    id: 'fc-mitre-t1110',
    deck: 'MITRE ATT&CK',
    front: 'MITRE T1110.003 — Password Spraying',
    back: 'Tester 1 ou 2 mots de passe courants sur des centaines de comptes pour contourner la politique de verrouillage.',
    mnemonic: 'Large mais peu profond = pas de lockout.'
  },
  {
    id: 'fc-cloud-aws',
    deck: 'Cloud AWS / Azure / GCP',
    front: 'AWS CloudTrail vs GuardDuty',
    back: 'CloudTrail = journal brut de tous les appels API AWS · GuardDuty = moteur de détection de menaces analysant CloudTrail, VPC Flow et DNS.',
    mnemonic: 'Trail = les traces ; Guard = la détection.'
  },
  {
    id: 'fc-cloud-az',
    deck: 'Cloud AWS / Azure / GCP',
    front: 'Azure Entra ID PIM & Managed Identity',
    back: 'PIM = élévation admin Just-In-Time temporaire · Managed Identity = authentification applicative sans secret statique.',
    mnemonic: 'Zéro privilège permanent, zéro secret dans le code.'
  }
];
