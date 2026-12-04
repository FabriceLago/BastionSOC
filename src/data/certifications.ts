import { CertificationTrack } from '../types/soc';

export const CERTIFICATION_TRACKS: CertificationTrack[] = [
  {
    id: 'sc-900',
    code: 'SC-900',
    title: 'Microsoft Security, Compliance, and Identity Fundamentals',
    provider: 'Microsoft',
    level: 'Fondamental',
    passingScorePercent: 70,
    examDurationMinutes: 45,
    description: 'Zero Trust, Microsoft Entra ID, Defender XDR, Sentinel et gouvernance Microsoft Purview.',
    domains: ['Concepts Sécurité & Zero Trust', 'Microsoft Entra ID', 'Defender & Sentinel', 'Microsoft Purview'],
    questions: [
      {
        id: 'sc900-1',
        domain: 'Concepts Sécurité & Zero Trust',
        difficulty: 'Fondamental',
        prompt: 'Quels sont les trois principes fondateurs de l’architecture Zero Trust chez Microsoft ?',
        options: [
          'Vérifier explicitement, appliquer le moindre privilège, supposer la compromission',
          'Périmètre VPN unique, confiance interne, chiffrement optionnel',
          'Mots de passe longs, antivirus seul, pare-feu périmétrique',
          'Accès ouvert en interne, MFA uniquement hors Europe, logs mensuels'
        ],
        correctIndex: 0,
        explanation: 'Zero Trust repose sur Verify explicitly, Use least privilege access et Assume breach.'
      },
      {
        id: 'sc900-2',
        domain: 'Microsoft Entra ID',
        difficulty: 'Fondamental',
        prompt: 'Quel outil Microsoft Entra ID évalue le risque d’une connexion (IP anonyme, appareil conforme) avant d’autoriser l’accès ?',
        options: ['Conditional Access (Accès conditionnel)', 'Azure DNS', 'Microsoft Intune Wipe', 'Azure Monitor Metrics'],
        correctIndex: 0,
        explanation: 'Conditional Access applique des règles Si-Alors (signal → décision → enforcement).'
      },
      {
        id: 'sc900-3',
        domain: 'Defender & Sentinel',
        difficulty: 'Fondamental',
        prompt: 'Quelle solution Microsoft combine SIEM cloud-native et automatisation SOAR ?',
        options: ['Microsoft Sentinel', 'Microsoft Purview', 'Azure Bastion', 'Windows Firewall'],
        correctIndex: 0,
        explanation: 'Microsoft Sentinel est la plateforme SIEM/SOAR cloud de Microsoft basée sur Log Analytics et KQL.'
      },
      {
        id: 'sc900-4',
        domain: 'Microsoft Entra ID',
        difficulty: 'Intermédiaire',
        prompt: 'Quel service Entra ID accorde des privilèges administrateur « Just-In-Time » avec approbation et audit ?',
        options: ['Privileged Identity Management (PIM)', 'Entra Connect Sync', 'Azure Key Vault', 'Self-Service Password Reset'],
        correctIndex: 0,
        explanation: 'PIM réduit la surface d’attaque en évitant les rôles Global Admin permanents.'
      },
      {
        id: 'sc900-5',
        domain: 'Microsoft Purview',
        difficulty: 'Fondamental',
        prompt: 'Quelle fonctionnalité Microsoft Purview empêche l’envoi par e-mail de numéros de cartes bancaires ou de RIB ?',
        options: ['Data Loss Prevention (DLP)', 'Microsoft Defender for IoT', 'Azure DDoS Protection', 'Entra B2B'],
        correctIndex: 0,
        explanation: 'Les stratégies DLP détectent et bloquent la fuite d’informations sensibles en transit ou au repos.'
      },
      {
        id: 'sc900-6',
        domain: 'Defender & Sentinel',
        difficulty: 'Intermédiaire',
        prompt: 'Quel module protège spécifiquement contre le phishing, les liens malveillants (Safe Links) et pièces jointes dans Exchange Online ?',
        options: ['Microsoft Defender for Office 365', 'Microsoft Defender for Storage', 'Azure Firewall', 'Entra Domain Services'],
        correctIndex: 0,
        explanation: 'Defender for Office 365 sécurise la messagerie et les outils collaboratifs (Teams, SharePoint).'
      },
      {
        id: 'sc900-7',
        domain: 'Concepts Sécurité & Zero Trust',
        difficulty: 'Fondamental',
        prompt: 'Dans le modèle de responsabilité partagée Cloud, que conserve TOUJOURS le client quel que soit le modèle (IaaS, PaaS, SaaS) ?',
        options: [
          'Ses données, ses comptes/identités et ses appareils terminaux',
          'La sécurité physique des datacenters',
          'Le câblage réseau sous-jacent',
          'Les hyperviseurs matériels'
        ],
        correctIndex: 0,
        explanation: 'Le client reste toujours responsable de ses données, de la gouvernance des identités et de ses endpoints.'
      },
      {
        id: 'sc900-8',
        domain: 'Defender & Sentinel',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle solution évalue la posture de sécurité multi-cloud (AWS, GCP, Azure) et calcule un Secure Score ?',
        options: ['Microsoft Defender for Cloud', 'Azure DevOps Boards', 'Microsoft Forms', 'Azure Traffic Manager'],
        correctIndex: 0,
        explanation: 'Defender for Cloud fournit du CSPM (Cloud Security Posture Management) et CWPP multi-cloud.'
      }
    ]
  },
  {
    id: 'security-plus',
    code: 'SY0-801 / SY0-701',
    title: 'CompTIA Security+ (SY0-801 V8 / SY0-701)',
    provider: 'CompTIA',
    level: 'Intermédiaire · Référence SOC L1',
    passingScorePercent: 75,
    examDurationMinutes: 90,
    description: 'Édition SY0-801 (lancement nov. 2026, chevauchement SY0-701 jusqu’en juin 2027) : menaces IA/deepfakes, quishing, Zero Trust, cryptographie, opérations SOC et gouvernance.',
    domains: ['Menaces & Vulnérabilités', 'Architecture Sécurisée', 'Opérations SOC', 'Gouvernance & Risques'],
    questions: [
      {
        id: 'secp-1',
        domain: 'Menaces & Vulnérabilités',
        difficulty: 'Intermédiaire',
        prompt: 'Une application web insère une entrée utilisateur non échappée directement dans une requête SQL. Quelle est la parade principale ?',
        options: [
          'Utiliser des requêtes paramétrées (prepared statements)',
          'Cacher le champ dans le formulaire HTML',
          'Passer de HTTP à FTP',
          'Désactiver les cookies'
        ],
        correctIndex: 0,
        explanation: 'Les requêtes paramétrées séparent strictement le code SQL des données fournies par l’utilisateur.'
      },
      {
        id: 'secp-2',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle propriété cryptographique garantit que l’auteur d’un document signé ne peut pas nier l’avoir signé ?',
        options: ['Non-répudiation', 'Disponibilité', 'Obfuscation', 'Compression'],
        correctIndex: 0,
        explanation: 'La signature numérique avec clé privée assure l’intégrité, l’authenticité et la non-répudiation.'
      },
      {
        id: 'secp-3',
        domain: 'Opérations SOC',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle différence sépare un IDS d’un IPS ?',
        options: [
          'L’IDS détecte et alerte passivement ; l’IPS est en coupure et peut bloquer le trafic en temps réel',
          'L’IDS fonctionne uniquement en Cloud',
          'L’IPS ne lit pas les paquets réseau',
          'Il n’y a aucune différence'
        ],
        correctIndex: 0,
        explanation: 'Intrusion Detection System = passif ; Intrusion Prevention System = actif en ligne (inline).'
      },
      {
        id: 'secp-4',
        domain: 'Gouvernance & Risques',
        difficulty: 'Intermédiaire',
        prompt: 'Souscrire une cyber-assurance pour couvrir les pertes financières d’un sinistre correspond à quelle stratégie de traitement du risque ?',
        options: ['Transfert du risque', 'Évitement du risque', 'Acceptation du risque', 'Éradication technique'],
        correctIndex: 0,
        explanation: 'Le transfert déplace une partie de l’impact financier vers un tiers (assureur).'
      },
      {
        id: 'secp-5',
        domain: 'Opérations SOC',
        difficulty: 'Intermédiaire',
        prompt: 'Lors d’une collecte forensique selon l’ordre de volatilité (RFC 3227), que collecte-t-on en premier ?',
        options: ['Les registres CPU, le cache et la mémoire vive (RAM)', 'Les bandes de sauvegarde hors site', 'Les disques durs archivés', 'Les impressions papier'],
        correctIndex: 0,
        explanation: 'Les données les plus volatiles (RAM, état réseau actif) disparaissent dès l’extinction.'
      },
      {
        id: 'secp-6',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle technologie permet de détecter des menaces via des serveurs leurres délibérément exposés en interne ?',
        options: ['Honeypot / Deception Technology', 'Load Balancer', 'NAT Overload', 'RAID 5'],
        correctIndex: 0,
        explanation: 'Tout contact avec un honeypot interne signale une reconnaissance ou un mouvement latéral avec quasi-zéro faux positif.'
      },
      {
        id: 'secp-7',
        domain: 'Gouvernance & Risques',
        difficulty: 'Intermédiaire',
        prompt: 'Que mesure le RTO (Recovery Time Objective) dans un PRA ?',
        options: [
          'La durée maximale tolérable d’interruption d’un service avant reprise',
          'La quantité maximale de données pouvant être perdue',
          'Le coût annuel de la licence SIEM',
          'Le nombre de mots de passe expirés'
        ],
        correctIndex: 0,
        explanation: 'RTO = temps maximal d’arrêt toléré ; RPO = perte de données maximale tolérée.'
      },
      {
        id: 'secp-8',
        domain: 'Menaces & Vulnérabilités',
        difficulty: 'Intermédiaire',
        prompt: 'Un script malveillant persiste dans la base de données d’un forum et s’exécute dans le navigateur de chaque visiteur. De quelle faille s’agit-il ?',
        options: ['Stored XSS (Cross-Site Scripting persistant)', 'ARP Spoofing', 'Buffer Underflow', 'BGP Hijacking'],
        correctIndex: 0,
        explanation: 'Le Stored XSS injecte du JavaScript malveillant stocké côté serveur et exécuté chez les victimes.'
      },
      {
        id: 'secp-9',
        domain: 'Menaces & Vulnérabilités',
        difficulty: 'Intermédiaire',
        prompt: 'Un e-mail interne piégé contient un QR code invitant les employés à scanner leur smartphone pour « renouveler leur MFA Microsoft 365 », contournant ainsi l’inspection d’URL de la passerelle mail. Comment nomme-t-on cette attaque mise en avant dans Security+ SY0-801 ?',
        options: [
          'Quishing (QR-code phishing)',
          'ARP Poisoning',
          'VLAN Hopping',
          'Buffer Overflow'
        ],
        correctIndex: 0,
        explanation: 'Le quishing (QR-code phishing) déplace la victime du poste contrôlé vers son mobile personnel et contourne les filtres textuels d’URL.'
      },
      {
        id: 'secp-10',
        domain: 'Menaces & Vulnérabilités',
        difficulty: 'Avancé',
        prompt: 'Dans le cadre des nouveaux risques IA/ML de Security+ SY0-801, un attaquant corrompt le jeu de données d’entraînement d’un modèle de détection de fraude pour qu’il ignore ses transactions. Quelle attaque est décrite ?',
        options: [
          'Data Poisoning (empoisonnement des données d’entraînement)',
          'DNS Zone Transfer',
          'BGP Hijacking',
          'Pass-the-Hash'
        ],
        correctIndex: 0,
        explanation: 'Le Data Poisoning manipule les données d’apprentissage d’un modèle IA/ML afin d’introduire un biais ou une porte dérobée comportementale.'
      }
    ]
  },
  {
    id: 'comptia-a-plus',
    code: '220-1201/1202',
    title: 'CompTIA A+ V15 (Core 1 & Core 2)',
    provider: 'CompTIA',
    level: 'Fondamental · IT, Systèmes & Support',
    passingScorePercent: 75,
    examDurationMinutes: 90,
    description: 'Série active V15 (220-1201 / 220-1202) : matériel moderne, UEFI/TPM 2.0, réseaux SOHO, Windows 11/Linux/macOS, cloud, sécurité poste et dépannage méthodique.',
    domains: ['Matériel & BIOS/UEFI', 'Réseaux & Ports', 'OS Windows & Linux', 'Sécurité Poste & Dépannage'],
    questions: [
      {
        id: 'aplus-1',
        domain: 'Matériel & BIOS/UEFI',
        difficulty: 'Fondamental',
        prompt: 'Quelle puce matérielle sur la carte mère stocke de façon sécurisée les clés BitLocker et vérifie l’intégrité du démarrage ?',
        options: ['TPM 2.0 (Trusted Platform Module)', 'CMOS Battery', 'Northbridge', 'PCIe Riser'],
        correctIndex: 0,
        explanation: 'Le TPM 2.0 est requis par Windows 11 et protège les clés de chiffrement disque BitLocker.'
      },
      {
        id: 'aplus-2',
        domain: 'Réseaux & Ports',
        difficulty: 'Fondamental',
        prompt: 'Un poste affiche une adresse IP 169.254.48.12 et ne peut plus accéder au réseau d’entreprise. Quelle est la cause la plus probable ?',
        options: [
          'Le poste n’a pas réussi à joindre le serveur DHCP (adresse APIPA auto-assignée)',
          'Le câble HDMI est débranché',
          'Le DNS public Google est en panne',
          'Le disque SSD est plein'
        ],
        correctIndex: 0,
        explanation: '169.254.0.0/16 est la plage APIPA attribuée automatiquement lorsque DHCP ne répond pas.'
      },
      {
        id: 'aplus-3',
        domain: 'OS Windows & Linux',
        difficulty: 'Fondamental',
        prompt: 'Quelle commande Windows vérifie et répare l’intégrité des fichiers système corrompus ?',
        options: ['sfc /scannow', 'ipconfig /flushdns', 'tasklist', 'tracert'],
        correctIndex: 0,
        explanation: 'System File Checker (sfc /scannow) compare et restaure les fichiers système protégés.'
      },
      {
        id: 'aplus-4',
        domain: 'Sécurité Poste & Dépannage',
        difficulty: 'Fondamental',
        prompt: 'Dans la méthodologie de dépannage CompTIA, quelle est la toute première étape lors d’un incident utilisateur ?',
        options: [
          'Identifier le problème (questionner l’utilisateur, vérifier les changements récents et sauvegarder si critique)',
          'Réinstaller immédiatement le système d’exploitation',
          'Remplacer la carte mère',
          'Clôturer le ticket'
        ],
        correctIndex: 0,
        explanation: 'La méthodologie CompTIA commence toujours par l’identification précise du symptôme et du contexte.'
      },
      {
        id: 'aplus-5',
        domain: 'Matériel & BIOS/UEFI',
        difficulty: 'Intermédiaire',
        prompt: 'Quel niveau RAID combine stripping et parité répartie sur un minimum de 3 disques tout en tolérant la panne d’un disque ?',
        options: ['RAID 5', 'RAID 0', 'RAID 1', 'JBOD'],
        correctIndex: 0,
        explanation: 'RAID 5 répartit données et parité sur ≥3 disques et survit à la perte d’un disque.'
      },
      {
        id: 'aplus-6',
        domain: 'Réseaux & Ports',
        difficulty: 'Fondamental',
        prompt: 'Quel port utilise le protocole IMAP sécurisé (IMAPS) pour la réception d’e-mails ?',
        options: ['993/TCP', '25/TCP', '110/TCP', '69/UDP'],
        correctIndex: 0,
        explanation: 'IMAPS fonctionne sur 993/TCP (IMAP clair = 143, POP3S = 995).'
      },
      {
        id: 'aplus-7',
        domain: 'OS Windows & Linux',
        difficulty: 'Intermédiaire',
        prompt: 'Sous Linux, que signifie la commande chmod 750 deploy.sh ?',
        options: [
          'Propriétaire : rwx (7), Groupe : r-x (5), Autres : aucun droit (0)',
          'Tout le monde peut lire et écrire',
          'Le fichier est chiffré en 750 bits',
          'Le fichier est supprimé après 750 secondes'
        ],
        correctIndex: 0,
        explanation: '7 = 4+2+1 (rwx), 5 = 4+0+1 (r-x), 0 = ---.'
      },
      {
        id: 'aplus-8',
        domain: 'Sécurité Poste & Dépannage',
        difficulty: 'Fondamental',
        prompt: 'Quelle étape est critique lors de la suppression d’un malware tenace sur un poste Windows ?',
        options: [
          'Désactiver temporairement la Restauration Système, scanner en mode sans échec et réactiver la restauration propre',
          'Partager le poste sur le réseau Wi-Fi invité',
          'Désactiver le pare-feu Windows définitivement',
          'Augmenter la luminosité de l’écran'
        ],
        correctIndex: 0,
        explanation: 'Les malwares peuvent se cacher dans les points de restauration Windows s’ils ne sont pas purgés.'
      },
      {
        id: 'aplus-9',
        domain: 'OS Windows & Linux',
        difficulty: 'Fondamental',
        prompt: 'Selon les exigences matérielles et sécurité de Windows 11 évaluées dans CompTIA A+ V15 (220-1202), quel duo firmware/puce empêche le chargement de rootkits avant le noyau OS ?',
        options: [
          'UEFI Secure Boot + TPM 2.0',
          'Legacy BIOS + MBR sans chiffrement',
          'Telnet + SMBv1',
          'PXE ouvert + désactivation du pare-feu'
        ],
        correctIndex: 0,
        explanation: 'UEFI Secure Boot vérifie la signature cryptographique du chargeur de démarrage et TPM 2.0 sécurise l’attestation et les clés BitLocker.'
      },
      {
        id: 'aplus-10',
        domain: 'Sécurité Poste & Dépannage',
        difficulty: 'Intermédiaire',
        prompt: 'Un utilisateur reçoit un appel téléphonique imitant parfaitement la voix de son directeur grâce à un clonage vocal IA lui demandant de réinitialiser un mot de passe au helpdesk. Quel réflexe CompTIA A+ V15 appliquer ?',
        options: [
          'Suivre strictement la procédure de vérification d’identité hors-bande (callback sur numéro officiel ou ticket authentifié) avant toute action',
          'Réinitialiser le mot de passe immédiatement car la voix semble authentique',
          'Envoyer un nouveau mot de passe par SMS sans vérification',
          'Désactiver la MFA pour accélérer le dépannage'
        ],
        correctIndex: 0,
        explanation: 'Face au vishing / deepfake vocal, la seule parade fiable au support IT est la vérification d’identité stricte via un canal officiel indépendant.'
      }
    ]
  },
  {
    id: 'aws-sa',
    code: 'SAA-C03',
    title: 'AWS Certified Solutions Architect – Associate',
    provider: 'AWS',
    level: 'Intermédiaire · Architecture Cloud',
    passingScorePercent: 72,
    examDurationMinutes: 130,
    description: 'Architectures résilientes, VPC, IAM, KMS, haute disponibilité multi-AZ et sécurité AWS.',
    domains: ['Architecture Sécurisée', 'Résilience Multi-AZ', 'Haute Performance', 'Optimisation Coûts'],
    questions: [
      {
        id: 'awssa-1',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Une application sur EC2 doit lire des objets dans S3 sans stocker de clés d’accès statiques sur l’instance. Quelle est la bonne pratique AWS ?',
        options: [
          'Attacher un rôle IAM (Instance Profile) avec les permissions S3 minimales à l’instance EC2',
          'Placer les clés root dans /etc/environment',
          'Rendre le bucket S3 public',
          'Partager un mot de passe IAM entre toutes les instances'
        ],
        correctIndex: 0,
        explanation: 'Les rôles IAM fournissent des identifiants temporaires renouvelés automatiquement via le service de métadonnées IMDSv2.'
      },
      {
        id: 'awssa-2',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Comment permettre à des instances EC2 dans un sous-réseau privé d’accéder à S3 sans traverser Internet public ni payer une NAT Gateway ?',
        options: ['VPC Gateway Endpoint pour S3', 'Internet Gateway publique', 'Route 53 Failover', 'CloudFront Distribution'],
        correctIndex: 0,
        explanation: 'Un Gateway VPC Endpoint pour S3 est gratuit et garde le trafic sur le backbone privé AWS.'
      },
      {
        id: 'awssa-3',
        domain: 'Résilience Multi-AZ',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle option Amazon RDS assure une bascule automatique en cas de panne d’une Zone de Disponibilité ?',
        options: ['RDS Multi-AZ Deployment', 'Read Replica dans la même AZ', 'Snapshot manuel hebdomadaire', 'Elastic IP'],
        correctIndex: 0,
        explanation: 'RDS Multi-AZ maintient une réplication synchrone vers une instance de secours dans une autre AZ avec bascule DNS automatique.'
      },
      {
        id: 'awssa-4',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle différence sépare un Security Group d’une Network ACL (NACL) dans un VPC AWS ?',
        options: [
          'Le Security Group est stateful (niveau instance, règles Allow uniquement) ; la NACL est stateless (niveau subnet, Allow et Deny)',
          'La NACL remplace IAM',
          'Le Security Group bloque uniquement DNS',
          'Les deux sont strictement identiques'
        ],
        correctIndex: 0,
        explanation: 'Les Security Groups suivent l’état des connexions ; les NACL évaluent les règles numérotées entrant/sortant séparément.'
      },
      {
        id: 'awssa-5',
        domain: 'Architecture Sécurisée',
        difficulty: 'Avancé',
        prompt: 'Comment protéger une instance EC2 contre le vol de jeton IAM via une faille SSRF sur l’application web ?',
        options: [
          'Imposer IMDSv2 (requête PUT avec jeton de session obligatoire) et désactiver IMDSv1',
          'Ouvrir le port 22 sur 0.0.0.0/0',
          'Passer en HTTP simple',
          'Désactiver CloudTrail'
        ],
        correctIndex: 0,
        explanation: 'IMDSv2 bloque la majorité des exploitations SSRF classiques qui n’effectuent que des requêtes GET simples.'
      },
      {
        id: 'awssa-6',
        domain: 'Haute Performance',
        difficulty: 'Intermédiaire',
        prompt: 'Quel service protège un Application Load Balancer contre les attaques applicatives SQLi/XSS et le rate-limiting IP ?',
        options: ['AWS WAF', 'AWS Artifact', 'AWS Glue', 'Amazon Macie'],
        correctIndex: 0,
        explanation: 'AWS WAF filtre le trafic HTTP/HTTPS devant CloudFront, ALB ou API Gateway.'
      },
      {
        id: 'awssa-7',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Quel service AWS gère la rotation automatique des identifiants de base de données RDS ?',
        options: ['AWS Secrets Manager', 'AWS Organizations', 'Amazon SQS', 'AWS CloudFormation'],
        correctIndex: 0,
        explanation: 'Secrets Manager chiffre les secrets via KMS et les fait tourner automatiquement sur RDS/Aurora.'
      },
      {
        id: 'awssa-8',
        domain: 'Optimisation Coûts',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle classe de stockage S3 convient aux journaux de conformité rarement consultés mais devant être archivés 7 ans au coût le plus bas ?',
        options: ['S3 Glacier Deep Archive', 'S3 Standard', 'S3 Express One Zone', 'EBS io2'],
        correctIndex: 0,
        explanation: 'Glacier Deep Archive offre le tarif le plus bas pour l’archivage réglementaire long terme.'
      }
    ]
  },
  {
    id: 'az-900',
    code: 'AZ-900',
    title: 'Microsoft Azure Fundamentals',
    provider: 'Microsoft',
    level: 'Fondamental · Cloud Azure',
    passingScorePercent: 70,
    examDurationMinutes: 45,
    description: 'Concepts Cloud, architecture Azure, réseau virtuel, gouvernance RBAC/Policy et sécurité de base.',
    domains: ['Concepts Cloud', 'Architecture Azure', 'Gestion & Gouvernance', 'Sécurité & Coûts'],
    questions: [
      {
        id: 'az900-1',
        domain: 'Concepts Cloud',
        difficulty: 'Fondamental',
        prompt: 'Dans quel modèle cloud le client gère-t-il le système d’exploitation des machines virtuelles mais pas le matériel physique ?',
        options: ['IaaS (Infrastructure as a Service)', 'SaaS', 'PaaS', 'FaaS'],
        correctIndex: 0,
        explanation: 'En IaaS (Azure VMs), le client gère l’OS, les patchs et les applications ; Microsoft gère les serveurs physiques.'
      },
      {
        id: 'az900-2',
        domain: 'Gestion & Gouvernance',
        difficulty: 'Fondamental',
        prompt: 'Quel service Azure empêche la création de ressources hors des régions européennes autorisées ?',
        options: ['Azure Policy', 'Azure Bastion', 'Azure Functions', 'Azure Queue Storage'],
        correctIndex: 0,
        explanation: 'Azure Policy applique des garde-fous de conformité (ex: régions autorisées, tags obligatoires).'
      },
      {
        id: 'az900-3',
        domain: 'Architecture Azure',
        difficulty: 'Fondamental',
        prompt: 'Qu’est-ce qu’une Zone de Disponibilité (Availability Zone) dans Azure ?',
        options: [
          'Un ou plusieurs datacenters physiquement séparés au sein d’une même région Azure (alimentation/réseau indépendants)',
          'Un pays entier',
          'Un groupe de ressources',
          'Un compte de stockage'
        ],
        correctIndex: 0,
        explanation: 'Les Availability Zones protègent contre la panne complète d’un datacenter dans une région.'
      },
      {
        id: 'az900-4',
        domain: 'Sécurité & Coûts',
        difficulty: 'Fondamental',
        prompt: 'Quel service permet d’administrer des VM Azure en RDP/SSH via le portail en HTTPS sans exposer d’IP publique ?',
        options: ['Azure Bastion', 'Azure CDN', 'Azure Logic Apps', 'Azure DevTest'],
        correctIndex: 0,
        explanation: 'Azure Bastion élimine le besoin d’exposer les ports 22 ou 3389 sur Internet.'
      },
      {
        id: 'az900-5',
        domain: 'Gestion & Gouvernance',
        difficulty: 'Fondamental',
        prompt: 'Quel verrou Azure empêche la suppression accidentelle d’un compte de stockage critique tout en autorisant son utilisation ?',
        options: ['Resource Lock (CanNotDelete)', 'ReadOnly Policy', 'NSG Deny All', 'Soft Reset'],
        correctIndex: 0,
        explanation: 'Un verrou CanNotDelete bloque la suppression de la ressource même par un Owner tant que le verrou n’est pas levé.'
      },
      {
        id: 'az900-6',
        domain: 'Sécurité & Coûts',
        difficulty: 'Fondamental',
        prompt: 'Quel outil stocke les secrets, clés cryptographiques et certificats TLS de manière centralisée dans Azure ?',
        options: ['Azure Key Vault', 'Azure Files', 'Azure Monitor', 'Azure Repos'],
        correctIndex: 0,
        explanation: 'Azure Key Vault centralise et audite l’accès aux secrets et certificats.'
      },
      {
        id: 'az900-7',
        domain: 'Gestion & Gouvernance',
        difficulty: 'Fondamental',
        prompt: 'Quel mécanisme contrôle finement « qui peut faire quoi sur quelle ressource » dans Azure ?',
        options: ['Azure RBAC (Role-Based Access Control)', 'Azure DNS', 'Azure ExpressRoute', 'Azure Synapse'],
        correctIndex: 0,
        explanation: 'RBAC assigne des rôles précis (Reader, Contributor, Owner) à une portée donnée.'
      },
      {
        id: 'az900-8',
        domain: 'Architecture Azure',
        difficulty: 'Fondamental',
        prompt: 'Quelle est la portée hiérarchique correcte d’organisation dans Azure (du plus haut au plus bas) ?',
        options: [
          'Management Groups → Subscriptions → Resource Groups → Resources',
          'Resources → Subscriptions → Management Groups',
          'Resource Groups → Management Groups → Subscriptions',
          'Subscriptions → Resources → Resource Groups'
        ],
        correctIndex: 0,
        explanation: 'Les politiques et rôles RBAC héritent de haut en bas dans cet ordre précis.'
      }
    ]
  },
  {
    id: 'az-305',
    code: 'AZ-305',
    title: 'Designing Microsoft Azure Infrastructure Solutions',
    provider: 'Microsoft',
    level: 'Avancé · Architecte Azure',
    passingScorePercent: 70,
    examDurationMinutes: 120,
    description: 'Conception d’architectures Azure sécurisées, Landing Zones, Private Link, identité et résilience (prérequis AZ-104 requis pour le titre Solutions Architect Expert).',
    domains: ['Identité & Gouvernance', 'Données & Stockage', 'Continuité d’activité', 'Infrastructure & Réseau'],
    questions: [
      {
        id: 'az305-1',
        domain: 'Infrastructure & Réseau',
        difficulty: 'Avancé',
        prompt: 'Comment exposer un Azure SQL Database à une application VNet sans aucun accès via endpoint public Internet ?',
        options: [
          'Déployer un Azure Private Endpoint (Private Link) dans le VNet et désactiver l’accès réseau public',
          'Utiliser une règle pare-feu 0.0.0.0/0',
          'Passer par un proxy HTTP public',
          'Activer le port 1433 sur Internet'
        ],
        correctIndex: 0,
        explanation: 'Azure Private Endpoint projette le service PaaS sur une IP privée du VNet.'
      },
      {
        id: 'az305-2',
        domain: 'Identité & Gouvernance',
        difficulty: 'Avancé',
        prompt: 'Une Web App Azure doit lire un secret dans Azure Key Vault sans aucun mot de passe ni certificat stocké dans son code. Que recommandez-vous ?',
        options: [
          'Activer une Managed Identity (System-Assigned) et lui accorder le rôle RBAC Key Vault Secrets User',
          'Inscrire le secret dans appsettings.json',
          'Créer un compte admin partagé',
          'Utiliser SAS token illimité'
        ],
        correctIndex: 0,
        explanation: 'Les Managed Identities suppriment toute gestion manuelle de secrets côté application.'
      },
      {
        id: 'az305-3',
        domain: 'Continuité d’activité',
        difficulty: 'Avancé',
        prompt: 'Quelle redondance Azure Storage protège simultanément contre la perte d’une zone ET contre un sinistre régional majeur ?',
        options: ['GZRS (Geo-Zone-Redundant Storage)', 'LRS', 'ZRS seul', 'RAID 0'],
        correctIndex: 0,
        explanation: 'GZRS combine réplication synchrone sur 3 zones locales (ZRS) et réplication asynchrone vers une région jumelée.'
      },
      {
        id: 'az305-4',
        domain: 'Infrastructure & Réseau',
        difficulty: 'Avancé',
        prompt: 'Quelle topologie réseau est recommandée par Microsoft Cloud Adoption Framework pour centraliser Azure Firewall et l’inspection du trafic ?',
        options: ['Hub-and-Spoke avec Azure Firewall dans le VNet Hub', 'Maillage public sans pare-feu', 'Un seul gros sous-réseau plat', 'Tunnel PPTP'],
        correctIndex: 0,
        explanation: 'Hub-and-Spoke mutualise le pare-feu, Bastion et les passerelles VPN/ExpressRoute dans le Hub.'
      },
      {
        id: 'az305-5',
        domain: 'Identité & Gouvernance',
        difficulty: 'Avancé',
        prompt: 'Comment garantir que chaque nouvelle souscription d’entreprise reçoive automatiquement les policies de sécurité, logs Sentinel et RBAC standards ?',
        options: ['Azure Landing Zones avec Management Groups et Azure Policy Initiatives', 'Configuration manuelle par e-mail', 'Partage du compte Owner', 'Désactivation d’Activity Log'],
        correctIndex: 0,
        explanation: 'Les Landing Zones industrialisent la gouvernance et la sécurité dès la création de la souscription.'
      },
      {
        id: 'az305-6',
        domain: 'Infrastructure & Réseau',
        difficulty: 'Avancé',
        prompt: 'Quel service assure un équilibrage HTTP/HTTPS mondial (L7) avec WAF intégré devant plusieurs régions Azure ?',
        options: ['Azure Front Door', 'Azure Internal Load Balancer', 'Azure Bastion', 'Azure Private DNS'],
        correctIndex: 0,
        explanation: 'Azure Front Door est un reverse proxy L7 global Anycast doté d’un WAF.'
      },
      {
        id: 'az305-7',
        domain: 'Données & Stockage',
        difficulty: 'Avancé',
        prompt: 'Une banque exige de pouvoir révoquer elle-même la clé de chiffrement de ses disques et bases Azure. Quelle option choisir ?',
        options: ['Customer-Managed Keys (CMK) dans Azure Key Vault HSM', 'Clés gérées uniquement par défaut sans contrôle', 'Chiffrement désactivé', 'Compression ZIP'],
        correctIndex: 0,
        explanation: 'Les CMK donnent au client le contrôle complet du cycle de vie et de la révocation des clés.'
      },
      {
        id: 'az305-8',
        domain: 'Continuité d’activité',
        difficulty: 'Avancé',
        prompt: 'Quel service orchestre la réplication continue et les tests de PRA sans impact pour des VM Azure ?',
        options: ['Azure Site Recovery (ASR)', 'Azure Advisor', 'Azure DevOps Pipelines', 'Azure Boards'],
        correctIndex: 0,
        explanation: 'ASR automatise la réplication inter-régions et les bascules de reprise d’activité.'
      }
    ]
  },
  {
    id: 'aws-clf',
    code: 'CLF-C02',
    title: 'AWS Certified Cloud Practitioner',
    provider: 'AWS',
    level: 'Fondamental · Cloud AWS',
    passingScorePercent: 70,
    examDurationMinutes: 90,
    description: 'Fondamentaux AWS, sécurité IAM, GuardDuty, CloudTrail, facturation et Well-Architected Framework.',
    domains: ['Concepts Cloud', 'Sécurité & Conformité', 'Services Core AWS', 'Facturation & Support'],
    questions: [
      {
        id: 'clf-1',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quel service AWS détecte automatiquement les menaces (cryptominage, clé IAM compromise) grâce à l’analyse des logs CloudTrail, VPC Flow et DNS ?',
        options: ['Amazon GuardDuty', 'Amazon Polly', 'AWS Budgets', 'Amazon Athena'],
        correctIndex: 0,
        explanation: 'GuardDuty est le service managé de détection de menaces sur AWS.'
      },
      {
        id: 'clf-2',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quel service permet de télécharger les rapports de conformité AWS (ISO 27001, SOC 2) pour vos auditeurs ?',
        options: ['AWS Artifact', 'AWS Shield', 'Amazon Inspector', 'AWS Config'],
        correctIndex: 0,
        explanation: 'AWS Artifact est le portail en libre-service donnant accès aux attestations d’audit et conformité AWS.'
      },
      {
        id: 'clf-3',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quelle est la recommandation immédiate concernant le compte Root d’un compte AWS ?',
        options: [
          'Activer la MFA, supprimer ses clés d’accès et ne jamais l’utiliser au quotidien',
          'Le partager avec tous les développeurs',
          'Désactiver son mot de passe',
          'L’utiliser pour les scripts CI/CD'
        ],
        correctIndex: 0,
        explanation: 'Le compte Root a un pouvoir illimité et doit rester verrouillé avec MFA.'
      },
      {
        id: 'clf-4',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quel service protège automatiquement contre les attaques DDoS volumétriques (L3/L4) sans surcoût ?',
        options: ['AWS Shield Standard', 'Amazon Macie', 'AWS KMS', 'AWS Cognito'],
        correctIndex: 0,
        explanation: 'AWS Shield Standard est inclus automatiquement pour tous les clients AWS.'
      },
      {
        id: 'clf-5',
        domain: 'Services Core AWS',
        difficulty: 'Fondamental',
        prompt: 'Quel service enregistre l’historique de tous les appels API effectués sur un compte AWS ?',
        options: ['AWS CloudTrail', 'Amazon CloudWatch Alarm', 'Amazon SNS', 'AWS CodeBuild'],
        correctIndex: 0,
        explanation: 'CloudTrail assure l’auditabilité et la gouvernance des appels API.'
      },
      {
        id: 'clf-6',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quel service analyse les buckets S3 pour découvrir automatiquement des données personnelles (PII) exposées ?',
        options: ['Amazon Macie', 'AWS Step Functions', 'Amazon ECR', 'AWS Lightsail'],
        correctIndex: 0,
        explanation: 'Macie utilise le ML et des motifs pour localiser les données sensibles dans S3.'
      },
      {
        id: 'clf-7',
        domain: 'Concepts Cloud',
        difficulty: 'Fondamental',
        prompt: 'Combien de piliers compte le AWS Well-Architected Framework ?',
        options: ['6 piliers (inclut Sécurité et Durabilité)', '2 piliers', '12 piliers', '3 piliers'],
        correctIndex: 0,
        explanation: 'Excellence opérationnelle, Sécurité, Fiabilité, Efficacité des performances, Optimisation des coûts, Durabilité.'
      },
      {
        id: 'clf-8',
        domain: 'Facturation & Support',
        difficulty: 'Fondamental',
        prompt: 'Quel outil permet de consolider la facturation et d’appliquer des SCP (Service Control Policies) sur plusieurs comptes AWS ?',
        options: ['AWS Organizations', 'AWS IAM Identity Center seul', 'Amazon Route 53', 'AWS Backup'],
        correctIndex: 0,
        explanation: 'AWS Organizations gère la structure multi-comptes, la facturation consolidée et les garde-fous SCP.'
      }
    ]
  },
  {
    id: 'gcp-cdl',
    code: 'GCP-CDL',
    title: 'Google Cloud Digital Leader',
    provider: 'Google Cloud',
    level: 'Fondamental · Google Cloud',
    passingScorePercent: 70,
    examDurationMinutes: 90,
    description: 'Fondamentaux GCP, Security Command Center, Chronicle SIEM, IAM, VPC Service Controls et Zero Trust.',
    domains: ['Transformation Cloud', 'Données & IA', 'Infrastructure GCP', 'Sécurité & Confiance GCP'],
    questions: [
      {
        id: 'gcp-1',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Fondamental',
        prompt: 'Quelle plateforme Google Cloud centralise la posture de sécurité (CSPM), les vulnérabilités et la détection de menaces sur GCP ?',
        options: ['Security Command Center (SCC)', 'Cloud Scheduler', 'BigQuery BI', 'Cloud Run'],
        correctIndex: 0,
        explanation: 'Security Command Center est le tableau de bord de sécurité et gestion des risques natif de GCP.'
      },
      {
        id: 'gcp-2',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Fondamental',
        prompt: 'Quel service protège les applications exposées derrière un Load Balancer GCP contre les attaques DDoS et OWASP Top 10 ?',
        options: ['Google Cloud Armor', 'Cloud Spanner', 'Cloud Pub/Sub', 'Cloud Build'],
        correctIndex: 0,
        explanation: 'Cloud Armor combine protection DDoS à la périphérie Google et WAF.'
      },
      {
        id: 'gcp-3',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Fondamental',
        prompt: 'Quel modèle Zero Trust inventé par Google remplace le VPN traditionnel par un accès contextuel vérifiant appareil et identité ?',
        options: ['BeyondCorp (BeyondCorp Enterprise)', 'PerimeterFirst', 'FlatLAN', 'OpenTrust'],
        correctIndex: 0,
        explanation: 'BeyondCorp est l’implémentation pionnière du Zero Trust par Google.'
      },
      {
        id: 'gcp-4',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Fondamental',
        prompt: 'Par défaut sur Google Cloud, comment sont chiffrées les données stockées dans Cloud Storage ?',
        options: [
          'Chiffrées automatiquement au repos (AES-256) avant même d’être écrites sur disque',
          'Stockées en clair sauf option payante',
          'Chiffrées uniquement si le fichier dépasse 1 Go',
          'Chiffrées en Base64'
        ],
        correctIndex: 0,
        explanation: 'Google Cloud chiffre toutes les données au repos et en transit par défaut.'
      },
      {
        id: 'gcp-5',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Intermédiaire',
        prompt: 'Quel contrôle GCP définit un périmètre de sécurité autour de services managés (BigQuery, Cloud Storage) pour bloquer l’exfiltration de données ?',
        options: ['VPC Service Controls', 'Cloud CDN', 'Cloud DNS', 'Cloud Tasks'],
        correctIndex: 0,
        explanation: 'VPC Service Controls prévient l’exfiltration même en cas de vol d’identifiants IAM.'
      },
      {
        id: 'gcp-6',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Fondamental',
        prompt: 'Quelle plateforme Google SecOps permet l’ingestion massive de télémétrie SIEM/SOAR avec recherche rapide sur 12 mois ?',
        options: ['Google Security Operations (ex-Chronicle)', 'Google Workspace Docs', 'Cloud Trace', 'Cloud Profiler'],
        correctIndex: 0,
        explanation: 'Google SecOps (Chronicle) est le SIEM/SOAR cloud-scale de Google utilisant YARA-L.'
      },
      {
        id: 'gcp-7',
        domain: 'Infrastructure GCP',
        difficulty: 'Fondamental',
        prompt: 'Dans la hiérarchie des ressources GCP, les permissions IAM accordées au niveau Organisation :',
        options: [
          'Sont héritées par tous les dossiers et projets enfants (principe additif)',
          'Ne s’appliquent à aucun projet',
          'Sont supprimées après 24h',
          'Ne concernent que la facturation'
        ],
        correctIndex: 0,
        explanation: 'Les politiques IAM GCP sont héritées de haut en bas (Organisation → Dossiers → Projets → Ressources).'
      },
      {
        id: 'gcp-8',
        domain: 'Sécurité & Confiance GCP',
        difficulty: 'Fondamental',
        prompt: 'Quel service GCP conserve l’audit complet des actions administratives et accès aux données ?',
        options: ['Cloud Audit Logs', 'Cloud Filestore', 'Cloud Memorystore', 'Cloud Composer'],
        correctIndex: 0,
        explanation: 'Cloud Audit Logs enregistre les Admin Activity, Data Access et System Event logs.'
      }
    ]
  },
  {
    id: 'oscp',
    code: 'OSCP / OSCP+ (PEN-200)',
    title: 'OffSec Certified Professional — OSCP & OSCP+',
    provider: 'OffSec',
    level: 'Avancé · 100 % Pratique · Pentest / Red Team',
    passingScorePercent: 70,
    examDurationMinutes: 180,
    description: 'Format actuel PEN-200 : examen pratique 24h (score échelonné 400/500, suppression des points bonus, Active Directory en « Assumed Compromise »). Délivre OSCP (à vie) + OSCP+ (renouvelable tous les 3 ans).',
    domains: ['Énumération & Recon', 'Exploitation Web & Services', 'Élévation de Privilèges', 'Active Directory & Pivoting'],
    questions: [
      {
        id: 'oscp-1',
        domain: 'Élévation de Privilèges',
        difficulty: 'Avancé',
        scenario: 'Vous obtenez un shell basse permission (www-data) sur une cible Linux. sudo -l affiche : (root) NOPASSWD: /usr/bin/find.',
        prompt: 'Quelle commande exploite proprement cette mauvaise configuration pour obtenir un shell root ?',
        options: [
          'sudo /usr/bin/find . -exec /bin/sh \\; -quit',
          'chmod +x /etc/passwd',
          'ping -c 1 127.0.0.1',
          'cat /var/log/syslog'
        ],
        correctIndex: 0,
        explanation: 'Référencé sur GTFOBins, find exécuté via sudo sans mot de passe permet de lancer /bin/sh en tant que root.'
      },
      {
        id: 'oscp-2',
        domain: 'Active Directory & Pivoting',
        difficulty: 'Avancé',
        scenario: 'Après compromission d’un poste Linux en DMZ, vous devez atteindre un contrôleur de domaine 10.10.99.10 inaccessible depuis votre Kali.',
        prompt: 'Quelle technique permet de faire passer vos outils (Impacket, NetExec) à travers la machine pivot en SOCKS5 ?',
        options: [
          'Tunnel SOCKS5 dynamique (Ligolo-ng ou Chisel / ssh -D 1080) couplé à proxychains',
          'Modifier /etc/hostname sur Kali',
          'Lancer nmap -sU sur 127.0.0.1',
          'Vider le cache DNS local'
        ],
        correctIndex: 0,
        explanation: 'Ligolo-ng ou un proxy SOCKS5 (ssh -D / Chisel) route le trafic offensif vers le sous-réseau interne.'
      },
      {
        id: 'oscp-3',
        domain: 'Élévation de Privilèges',
        difficulty: 'Avancé',
        prompt: 'Sur une cible Windows, whoami /priv révèle SeImpersonatePrivilege activé sur un compte IIS/SQL. Quelle famille d’outils exploite ce privilège pour devenir SYSTEM ?',
        options: ['GodPotato / PrintSpoofer / JuicyPotato', 'Wireshark', 'Nslookup', 'Robocopy'],
        correctIndex: 0,
        explanation: 'SeImpersonatePrivilege permet d’usurper un jeton NT AUTHORITY\\SYSTEM via les techniques Potato ou PrintSpoofer.'
      },
      {
        id: 'oscp-4',
        domain: 'Active Directory & Pivoting',
        difficulty: 'Avancé',
        prompt: 'Quelle attaque Active Directory récupère un hash AS-REP cassable hors ligne sans authentification préalable si DONT_REQ_PREAUTH est activé ?',
        options: ['AS-REP Roasting (T1558.004)', 'Pass-the-Ticket', 'ARP Spoofing', 'Zone Transfer AXFR'],
        correctIndex: 0,
        explanation: 'AS-REP Roasting exploite les comptes AD n’exigeant pas la pré-authentification Kerberos.'
      },
      {
        id: 'oscp-5',
        domain: 'Exploitation Web & Services',
        difficulty: 'Avancé',
        prompt: 'Un script PHP inclut un paramètre GET non filtré : include($_GET["page"]);. Comment transformer cette LFI en lecture du code source PHP sans qu’il soit exécuté ?',
        options: [
          'Utiliser le wrapper php://filter/convert.base64-encode/resource=config.php',
          'Envoyer un paquet ICMP Echo',
          'Ajouter un commentaire HTML',
          'Changer le User-Agent en Chrome'
        ],
        correctIndex: 0,
        explanation: 'Le filtre Base64 PHP force l’affichage encodé du code source au lieu de son exécution serveur.'
      },
      {
        id: 'oscp-6',
        domain: 'Énumération & Recon',
        difficulty: 'Intermédiaire',
        prompt: 'Pourquoi l’énumération de tous les ports TCP (nmap -p-) est-elle décisive en examen OSCP ?',
        options: [
          'Les services vulnérables sont fréquemment placés sur des ports hauts non couverts par le top 1000 par défaut',
          'Parce que le port 80 n’existe jamais en OSCP',
          'Pour éviter d’utiliser TCP',
          'Pour accélérer le scan en 1 seconde'
        ],
        correctIndex: 0,
        explanation: 'Un scan complet -p- évite de rater un panneau web ou un service vulnérable sur le port 8081, 9090 ou 49664.'
      },
      {
        id: 'oscp-7',
        domain: 'Active Directory & Pivoting',
        difficulty: 'Avancé',
        prompt: 'Vous disposez du hash NTLM d’un administrateur local (sans le mot de passe en clair) et SMB Signing n’est pas requis. Quelle technique permet d’exécuter des commandes sans casser le hash ?',
        options: ['Pass-the-Hash (PtH) via NetExec / Impacket psexec/wmiexec', 'Brute-force SSH', 'DNS Cache Poisoning', 'SSL Strip'],
        correctIndex: 0,
        explanation: 'L’authentification NTLM accepte directement le hash NT dans le challenge-response (Pass-the-Hash).'
      },
      {
        id: 'oscp-8',
        domain: 'Élévation de Privilèges',
        difficulty: 'Avancé',
        prompt: 'Comment repérer rapidement tous les binaires Linux disposant du bit SUID activé ?',
        options: [
          'find / -perm -4000 -type f 2>/dev/null',
          'ls -la /tmp',
          'grep root /etc/hosts',
          'ps -ef | grep suid'
        ],
        correctIndex: 0,
        explanation: 'Le masque -4000 recherche les fichiers exécutables dotés du bit SUID.'
      },
      {
        id: 'oscp-9',
        domain: 'Active Directory & Pivoting',
        difficulty: 'Intermédiaire',
        prompt: 'Dans le format actuel de l’examen PEN-200 (OSCP / OSCP+), quelle affirmation décrit exactement les règles de notation et du scénario Active Directory ?',
        options: [
          'Les 10 points bonus ont été supprimés, l’AD démarre en « Assumed Compromise » (identifiants initiaux fournis) avec points partiels, et réussir l’examen délivre OSCP (à vie) + OSCP+ (valide 3 ans)',
          'Les 10 points bonus restent obligatoires et l’AD vaut 0 point sans compromission complète',
          'L’examen est désormais un QCM théorique de 2 heures sans machines pratiques',
          'Active Directory a été retiré de l’examen OSCP'
        ],
        correctIndex: 0,
        explanation: 'OffSec a supprimé les 10 points bonus, introduit le modèle Assumed Compromise sur le set AD (points partiels possibles), la notation échelonnée (seuil 400/500) et le titre OSCP+ renouvelable tous les 3 ans.'
      },
      {
        id: 'oscp-10',
        domain: 'Active Directory & Pivoting',
        difficulty: 'Avancé',
        scenario: 'En scénario « Assumed Compromise » OSCP, vous disposez d’un compte domaine standard et lancez BloodHound (SharpHound / bloodhound-python).',
        prompt: 'Quel droit ACL Active Directory sur un autre compte utilisateur vous permet d’ajouter une Shadow Credential ou de réinitialiser son mot de passe sans connaître l’ancien ?',
        options: [
          'GenericAll / ForceChangePassword / GenericWrite (ex. WriteOwner ou WriteDACL)',
          'ReadOnlyGroupMembership uniquement',
          'GuestLogonDisabled',
          'ICMP Echo Reply'
        ],
        correctIndex: 0,
        explanation: 'Les privilèges ACL excessifs (GenericAll, GenericWrite, WriteDACL, ForceChangePassword) sont des chemins d’escalade classiques mis en évidence par BloodHound.'
      }
    ]
  },
  {
    id: 'ceh',
    code: 'CEH v13 (312-50)',
    title: 'Certified Ethical Hacker v13 — AI-Powered (EC-Council)',
    provider: 'EC-Council',
    level: 'Intermédiaire · Hacking Éthique & IA',
    passingScorePercent: 75,
    examDurationMinutes: 240,
    description: 'CEH v13 (AI Edge) : reconnaissance, scanning Nmap, énumération, sniffing, vulnérabilités OWASP, attaques/défenses IA (LLM/prompt injection) et contournement IDS.',
    domains: ['Footprinting & Scanning', 'Énumération & Sniffing', 'Attaques Web & Système', 'Contre-mesures, IDS & IA'],
    questions: [
      {
        id: 'ceh-1',
        domain: 'Footprinting & Scanning',
        difficulty: 'Intermédiaire',
        prompt: 'Quel type de scan Nmap envoie uniquement un paquet SYN et répond RST après SYN/ACK sans achever le 3-way handshake ?',
        options: ['TCP SYN Scan (-sS, half-open / stealth scan)', 'TCP Connect Scan (-sT)', 'UDP Scan (-sU)', 'Ping Scan (-sn)'],
        correctIndex: 0,
        explanation: 'Le scan -sS est plus rapide et laisse moins de traces dans certains journaux applicatifs.'
      },
      {
        id: 'ceh-2',
        domain: 'Footprinting & Scanning',
        difficulty: 'Intermédiaire',
        prompt: 'Quels drapeaux TCP sont activés dans un scan Xmas (nmap -sX) ?',
        options: ['FIN, PSH et URG', 'SYN uniquement', 'ACK et RST', 'Aucun drapeau (Null scan)'],
        correctIndex: 0,
        explanation: 'Un paquet Xmas allume les drapeaux FIN, PSH et URG comme un sapin de Noël.'
      },
      {
        id: 'ceh-3',
        domain: 'Énumération & Sniffing',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle technique permet à un attaquant sur un LAN commuté d’intercepter le trafic entre une victime et sa passerelle (MitM) ?',
        options: ['ARP Spoofing / ARP Cache Poisoning', 'DNSSEC Signing', 'Port Security Sticky MAC', 'TLS Pinning'],
        correctIndex: 0,
        explanation: 'L’envoi de réponses ARP falsifiées associe l’adresse MAC de l’attaquant à l’IP de la passerelle.'
      },
      {
        id: 'ceh-4',
        domain: 'Attaques Web & Système',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle attaque force le navigateur d’un utilisateur déjà authentifié à soumettre une action non désirée sur un site tiers (ex: virement) ?',
        options: ['CSRF (Cross-Site Request Forgery)', 'SQL Injection', 'Directory Traversal', 'Clickjacking seul'],
        correctIndex: 0,
        explanation: 'Le CSRF exploite l’envoi automatique des cookies de session par le navigateur ; la parade repose sur les jetons anti-CSRF et SameSite.'
      },
      {
        id: 'ceh-5',
        domain: 'Énumération & Sniffing',
        difficulty: 'Intermédiaire',
        prompt: 'Quel outil est historiquement dédié à l’énumération SMB/NetBIOS/RPC et des partages anonymes sur une cible Windows/Samba ?',
        options: ['enum4linux / smbclient / NetExec', 'John the Ripper', 'Aircrack-ng', 'Steghide'],
        correctIndex: 0,
        explanation: 'enum4linux et smbclient interrogent SMB/RPC pour lister utilisateurs, groupes et partages.'
      },
      {
        id: 'ceh-6',
        domain: 'Contre-mesures, IDS & IA',
        difficulty: 'Intermédiaire',
        prompt: 'Comment un attaquant tente-t-il de contourner un IDS basé sur des signatures simples lors d’un scan ou d’un exploit ?',
        options: ['Fragmentation de paquets, leurres (-D) ou encodage/obfuscation de payload', 'Augmenter la taille du TTL à 255', 'Envoyer un mail au SOC', 'Désactiver Ethernet'],
        correctIndex: 0,
        explanation: 'La fragmentation (-f) et les leurres (-D) visent à brouiller la corrélation et les signatures.'
      },
      {
        id: 'ceh-7',
        domain: 'Footprinting & Scanning',
        difficulty: 'Fondamental',
        prompt: 'Quelle différence distingue le footprinting passif du footprinting actif ?',
        options: [
          'Le passif collecte des infos via sources publiques (OSINT, Shodan, WHOIS) sans interagir directement avec la cible',
          'Le passif utilise nmap -A agressif',
          'L’actif est toujours légal sans autorisation',
          'Il n’y a aucune différence'
        ],
        correctIndex: 0,
        explanation: 'Le footprinting passif ne génère aucun paquet vers l’infrastructure cible.'
      },
      {
        id: 'ceh-8',
        domain: 'Attaques Web & Système',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle faille se produit lorsqu’un attaquant modifie l’identifiant numérique dans l’URL (/api/factures/1042 → /api/factures/1043) et lit la facture d’un autre client ?',
        options: ['IDOR / BOLA (Broken Object Level Authorization)', 'Buffer Overflow', 'DNS Amplification', 'Session Fixation'],
        correctIndex: 0,
        explanation: 'IDOR/BOLA résulte d’une absence de vérification d’appartenance côté serveur.'
      },
      {
        id: 'ceh-9',
        domain: 'Contre-mesures, IDS & IA',
        difficulty: 'Intermédiaire',
        prompt: 'Dans le volet IA de CEH v13, quelle attaque consiste à glisser des instructions malveillantes cachées dans un document analysé par un assistant LLM connecté à des outils internes pour lui faire exfiltrer des données ?',
        options: [
          'Indirect Prompt Injection (OWASP LLM01)',
          'SYN Flood',
          'SMURF Attack',
          'Bluejacking'
        ],
        correctIndex: 0,
        explanation: 'L’Indirect Prompt Injection manipule le comportement d’un LLM via une source de données externe non fiable (document, page web, e-mail).'
      },
      {
        id: 'ceh-10',
        domain: 'Contre-mesures, IDS & IA',
        difficulty: 'Intermédiaire',
        prompt: 'Comment un pentester éthique (CEH v13) doit-il encadrer l’usage d’outils IA durant un audit client ?',
        options: [
          'Respecter strictement le périmètre contractuel (RoE), ne jamais envoyer de données sensibles client sur un LLM public et valider manuellement chaque résultat généré',
          'Téléverser les mots de passe AD du client dans un chatbot public pour gagner du temps',
          'Exécuter sans relecture les scripts d’exploitation générés par l’IA en production',
          'Remplacer toute autorisation écrite par un prompt'
        ],
        correctIndex: 0,
        explanation: 'La confidentialité des données client (NDA), les règles d’engagement (RoE) et la vérification humaine restent impératives avec l’IA.'
      }
    ]
  },
  {
    id: 'cissp',
    code: 'CISSP (ISC2)',
    title: 'Certified Information Systems Security Professional',
    provider: 'ISC2',
    level: 'Expert · Gouvernance, Architecture & Management',
    passingScorePercent: 75,
    examDurationMinutes: 180,
    description: 'Examen CAT (100–150 Q, 3h) & pondérations ISC2 actuelles (Domaine 1 : 16 %, Domaine 8 : 10 %) : gouvernance, risques, gouvernance IA / Shadow AI, modèles de sécurité, IAM, opérations et SDLC.',
    domains: ['Sécurité & Gestion des Risques', 'Architecture & Modèles', 'IAM & Opérations', 'Sécurité Logicielle (SDLC)'],
    questions: [
      {
        id: 'cissp-1',
        domain: 'Sécurité & Gestion des Risques',
        difficulty: 'Avancé',
        prompt: 'Dans l’état d’esprit « Think Like a Manager » du CISSP, quelle est TOUJOURS la priorité absolue lors d’un sinistre en datacenter ?',
        options: [
          'La sécurité et la vie humaine (Human Safety)',
          'La sauvegarde des serveurs de base de données',
          'La conformité contractuelle SLA',
          'L’image de marque sur les réseaux sociaux'
        ],
        correctIndex: 0,
        explanation: 'En CISSP, la protection des vies humaines prime systématiquement sur les actifs, la disponibilité et les coûts.'
      },
      {
        id: 'cissp-2',
        domain: 'Architecture & Modèles',
        difficulty: 'Avancé',
        prompt: 'Quel modèle de contrôle d’accès impose strictement « No Read Up, No Write Down » pour protéger la confidentialité ?',
        options: ['Bell-LaPadula', 'Biba', 'Clark-Wilson', 'Brewer-Nash'],
        correctIndex: 0,
        explanation: 'Bell-LaPadula protège la confidentialité (Simple Security & Star Property) ; Biba protège l’intégrité.'
      },
      {
        id: 'cissp-3',
        domain: 'Sécurité & Gestion des Risques',
        difficulty: 'Avancé',
        scenario: 'Un actif vaut 200 000 € (AV). Un incident détruit 50 % de sa valeur (EF = 0,5) et survient une fois tous les 2 ans (ARO = 0,5).',
        prompt: 'Quelle est la perte annuelle espérée (ALE) ?',
        options: ['50 000 €', '100 000 €', '200 000 €', '25 000 €'],
        correctIndex: 0,
        explanation: 'SLE = AV × EF = 200 000 × 0,5 = 100 000 €. ALE = SLE × ARO = 100 000 × 0,5 = 50 000 €.'
      },
      {
        id: 'cissp-4',
        domain: 'IAM & Opérations',
        difficulty: 'Avancé',
        prompt: 'Quel modèle de contrôle d’accès associe des étiquettes de classification (Secret, Confidentiel) gérées uniquement par le système, sans que le propriétaire du fichier puisse les assouplir ?',
        options: ['MAC (Mandatory Access Control)', 'DAC (Discretionary Access Control)', 'RBAC', 'Open Access'],
        correctIndex: 0,
        explanation: 'En MAC, la politique centrale du système prévaut sur la volonté du créateur du fichier.'
      },
      {
        id: 'cissp-5',
        domain: 'Architecture & Modèles',
        difficulty: 'Avancé',
        prompt: 'Quel principe impose qu’aucune personne seule ne puisse créer un fournisseur fictif ET valider son virement bancaire ?',
        options: ['Séparation des tâches (Separation of Duties)', 'Rotation des postes seule', 'Compression des privilèges', 'Défense périmétrique'],
        correctIndex: 0,
        explanation: 'La séparation des tâches prévient la fraude interne en exigeant une collusion pour accomplir une opération critique.'
      },
      {
        id: 'cissp-6',
        domain: 'Sécurité Logicielle (SDLC)',
        difficulty: 'Avancé',
        prompt: 'À quelle étape du SDLC la correction d’une faille de conception sécuritaire est-elle la moins coûteuse ?',
        options: ['Conception / Exigences (Requirements & Design)', 'En production après incident', 'Pendant la maintenance tardive', 'Après décommissionnement'],
        correctIndex: 0,
        explanation: 'Corriger une faille dès la phase de spécification/design coûte 10× à 100× moins cher qu’en production.'
      },
      {
        id: 'cissp-7',
        domain: 'IAM & Opérations',
        difficulty: 'Avancé',
        prompt: 'Quelle différence distingue un site de reprise « Hot Site » d’un « Cold Site » ?',
        options: [
          'Le Hot Site dispose de matériel préconfiguré et de données quasi temps réel (RTO très court, coût élevé) ; le Cold Site est un local vide équipé en énergie/climatisation',
          'Le Cold Site est plus rapide à démarrer',
          'Le Hot Site n’a pas d’électricité',
          'Les deux ont le même RTO'
        ],
        correctIndex: 0,
        explanation: 'Hot Site = reprise rapide mais onéreuse ; Cold Site = économique mais plusieurs jours/semaines de mise en route.'
      },
      {
        id: 'cissp-8',
        domain: 'Sécurité & Gestion des Risques',
        difficulty: 'Avancé',
        prompt: 'Quelle différence fondamentale distingue Due Care de Due Diligence ?',
        options: [
          'Due Diligence = rechercher, évaluer et comprendre les risques ; Due Care = mettre en œuvre concrètement les mesures de protection adaptées',
          'Les deux signifient exactement la même chose',
          'Due Care concerne uniquement les audits financiers',
          'Due Diligence consiste à ne rien documenter'
        ],
        correctIndex: 0,
        explanation: 'Due Diligence = « savoir/enquêter » ; Due Care = « agir raisonnablement en conséquence ».'
      },
      {
        id: 'cissp-9',
        domain: 'Sécurité & Gestion des Risques',
        difficulty: 'Avancé',
        scenario: 'Des équipes métier utilisent des outils d’IA générative grand public non approuvés (« Shadow AI ») en y collant des contrats clients et du code source propriétaire.',
        prompt: 'Dans l’approche gouvernance CISSP (et les orientations IA d’ISC2), quelle démarche stratégique privilégier en premier ?',
        options: [
          'Établir une politique d’usage acceptable de l’IA, évaluer le risque de fuite de données, fournir une alternative IA approuvée/sécurisée et renforcer DLP + sensibilisation',
          'Couper totalement Internet à toute l’entreprise sans préavis',
          'Ignorer le phénomène tant qu’aucune sanction légale n’est tombée',
          'Publier le code source en open source pour éliminer la confidentialité'
        ],
        correctIndex: 0,
        explanation: 'Un RSSI CISSP traite le Shadow AI par la gouvernance (politique claire), la maîtrise du risque (DLP/classification) et l’habilitation métier sécurisée.'
      },
      {
        id: 'cissp-10',
        domain: 'Sécurité Logicielle (SDLC)',
        difficulty: 'Avancé',
        prompt: 'Lors de l’intégration d’un composant open source ou d’un modèle IA tiers dans une application critique, quel artefact permet de tracer les dépendances et réagir vite aux CVE de la chaîne d’approvisionnement ?',
        options: [
          'Un SBOM (Software Bill of Materials) tenu à jour et analysé en CI/CD (SCA)',
          'Un simple fichier README non versionné',
          'Une règle pare-feu bloquant ICMP',
          'La suppression des logs applicatifs'
        ],
        correctIndex: 0,
        explanation: 'Le SBOM (Software Bill of Materials) inventorie précisément les composants tiers pour gérer les risques Supply Chain.'
      }
    ]
  },
  {
    id: 'iso-27001',
    code: 'ISO/IEC 27001:2022 + Amd 1:2024',
    title: 'ISO 27001:2022 (+ Amd 1:2024) Lead Implementer & Auditor',
    provider: 'PECB',
    level: 'Avancé · SMSI, GRC & Audit',
    passingScorePercent: 75,
    examDurationMinutes: 180,
    description: 'Clauses 4 à 10 du SMSI intégrant l’Amendement 1:2024 (enjeux climatiques 4.1 & 4.2), Annexe A (93 mesures en 4 thèmes), SoA et audit ISO 19011.',
    domains: ['Clauses 4–10 SMSI', 'Annexe A (2022)', 'Appréciation des Risques & SoA', 'Audit & Non-Conformités'],
    questions: [
      {
        id: 'iso-1',
        domain: 'Annexe A (2022)',
        difficulty: 'Intermédiaire',
        prompt: 'Comment sont organisées les 93 mesures de sécurité de l’Annexe A dans la version ISO/IEC 27001:2022 ?',
        options: [
          '4 thèmes : Organisationnelles (37), Personnes (8), Physiques (14), Technologiques (34)',
          '14 chapitres et 114 mesures',
          '2 thèmes uniquement : Réseau et Cloud',
          '100 mesures obligatoires sans exception'
        ],
        correctIndex: 0,
        explanation: 'La révision 2022 consolide les 114 mesures de 2013 en 93 mesures réparties sur 4 thèmes.'
      },
      {
        id: 'iso-2',
        domain: 'Appréciation des Risques & SoA',
        difficulty: 'Avancé',
        prompt: 'Quel document obligatoire du SMSI liste les mesures de l’Annexe A retenues ou exclues, leur justification et leur statut de mise en œuvre ?',
        options: [
          'La Déclaration d’Applicabilité (SoA — Statement of Applicability)',
          'Le plan de continuité marketing',
          'Le registre des accès Wi-Fi invités',
          'La liste des serveurs DNS'
        ],
        correctIndex: 0,
        explanation: 'Exigée par la clause 6.1.3 d), la SoA relie le traitement des risques aux mesures de l’Annexe A.'
      },
      {
        id: 'iso-3',
        domain: 'Clauses 4–10 SMSI',
        difficulty: 'Intermédiaire',
        prompt: 'Quelles clauses d’ISO/IEC 27001:2022 contiennent les exigences normatives auditables pour obtenir la certification ?',
        options: ['Les clauses 4 à 10', 'Les clauses 1 à 3 uniquement', 'Uniquement l’Annexe A sans les clauses', 'Uniquement le préambule'],
        correctIndex: 0,
        explanation: 'Les clauses 4 (Contexte) à 10 (Amélioration) définissent les exigences obligatoires du SMSI.'
      },
      {
        id: 'iso-4',
        domain: 'Audit & Non-Conformités',
        difficulty: 'Avancé',
        scenario: 'Lors d’un audit de certification, l’auditeur constate qu’aucun audit interne ni aucune revue de direction n’a été réalisé avant l’audit externe.',
        prompt: 'Comment l’auditeur doit-il qualifier ce constat ?',
        options: [
          'Non-Conformité Majeure (absence totale de conformité à deux exigences centrales, clauses 9.2 et 9.3)',
          'Opportunité d’amélioration mineure',
          'Point fort du SMSI',
          'Aucun constat nécessaire'
        ],
        correctIndex: 0,
        explanation: 'L’absence complète d’audit interne (9.2) et de revue de direction (9.3) compromet l’efficacité du SMSI : c’est une NC Majeure.'
      },
      {
        id: 'iso-5',
        domain: 'Annexe A (2022)',
        difficulty: 'Intermédiaire',
        prompt: 'Laquelle de ces mesures fait partie des 11 nouvelles mesures introduites dans ISO/IEC 27001:2022 ?',
        options: ['A.5.7 Threat Intelligence (Renseignement sur les menaces)', 'A.9.1 Mots de passe 6 caractères', 'A.1.0 Sécurité disquettes', 'A.12.9 FAX sécurisé'],
        correctIndex: 0,
        explanation: 'A.5.7 Threat Intelligence, A.5.23 Sécurité Cloud et A.8.16 Activités de surveillance font partie des 11 ajouts majeurs 2022.'
      },
      {
        id: 'iso-6',
        domain: 'Clauses 4–10 SMSI',
        difficulty: 'Intermédiaire',
        prompt: 'Dans le cycle PDCA appliqué au SMSI ISO 27001, quelle clause correspond à la phase « Check » (Vérifier) ?',
        options: ['Clause 9 : Évaluation des performances (surveillance, audit interne, revue de direction)', 'Clause 4 : Contexte', 'Clause 7 : Support', 'Clause 8 : Fonctionnement'],
        correctIndex: 0,
        explanation: 'Plan = Clauses 4–7, Do = Clause 8, Check = Clause 9, Act = Clause 10.'
      },
      {
        id: 'iso-7',
        domain: 'Audit & Non-Conformités',
        difficulty: 'Avancé',
        prompt: 'Quelle différence sépare une « correction » d’une « action corrective » (Clause 10.2) ?',
        options: [
          'La correction traite le symptôme immédiat ; l’action corrective élimine la cause racine pour empêcher la récurrence',
          'La correction est facultative, l’action corrective est un achat matériel',
          'Il n’y a aucune différence',
          'L’action corrective ne s’applique qu’aux serveurs Linux'
        ],
        correctIndex: 0,
        explanation: 'ISO 27001 impose une analyse de cause racine suivie d’une action corrective vérifiée.'
      },
      {
        id: 'iso-8',
        domain: 'Appréciation des Risques & SoA',
        difficulty: 'Intermédiaire',
        prompt: 'Lors d’un audit externe de certification (Phase 1 vs Phase 2), quel est l’objectif principal de l’audit de Phase 1 (Stage 1) ?',
        options: [
          'Évaluer la documentation du SMSI et vérifier l’état de préparation avant l’audit d’efficacité sur site (Stage 2)',
          'Réaliser un test d’intrusion destructif',
          'Délivrer directement le certificat sans preuve',
          'Remplacer la revue de direction'
        ],
        correctIndex: 0,
        explanation: 'Stage 1 vérifie la conception documentaire et la maturité ; Stage 2 audite la mise en œuvre opérationnelle effective.'
      },
      {
        id: 'iso-9',
        domain: 'Clauses 4–10 SMSI',
        difficulty: 'Avancé',
        prompt: 'Qu’a introduit l’Amendement 1:2024 (ISO/IEC 27001:2022/Amd 1:2024) dans les clauses 4.1 et 4.2 du SMSI ?',
        options: [
          'L’obligation de déterminer si le changement climatique est un enjeu pertinent pour le SMSI (4.1) et si les parties intéressées ont des exigences liées au climat (4.2)',
          'La suppression complète de la Déclaration d’Applicabilité (SoA)',
          'Le passage de 93 à 200 mesures dans l’Annexe A',
          'L’obligation de publier un bilan carbone certifié ISO 14001 pour obtenir ISO 27001'
        ],
        correctIndex: 0,
        explanation: 'L’Amendement 1:2024 (applicable sans période de transition) impose d’évaluer la pertinence du changement climatique dans les clauses 4.1 et 4.2 (ex. disponibilité des datacenters, inondations, canicules, chaîne d’approvisionnement).'
      },
      {
        id: 'iso-10',
        domain: 'Audit & Non-Conformités',
        difficulty: 'Avancé',
        scenario: 'Lors d’un audit de surveillance ISO 27001:2022 + Amd 1:2024, l’entreprise affirme que le changement climatique ne la concerne pas mais ne dispose d’aucune trace d’analyse en revue de contexte ou de continuité.',
        prompt: 'Qu’attend concrètement un Lead Auditor pour juger la conformité à l’Amendement 1:2024 ?',
        options: [
          'Une preuve documentée que la pertinence des enjeux climatiques sur la sécurité/disponibilité (DIC, datacenters, PRA, fournisseurs) et les attentes des parties intéressées a bien été analysée',
          'Un rapport financier annuel des émissions CO2 de chaque salarié',
          'Uniquement une déclaration orale non tracée',
          'Le remplacement de tous les serveurs cloud par des serveurs locaux'
        ],
        correctIndex: 0,
        explanation: 'Même si l’organisation conclut que l’impact est limité, elle doit démontrer de façon tracée qu’elle a évalué la pertinence climatique dans son contexte (4.1) et ses parties intéressées (4.2).'
      }
    ]
  }
];
