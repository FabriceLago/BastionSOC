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
    description:
      'Maîtrisez les piliers Zero Trust, Microsoft Entra ID, Microsoft Defender XDR, Microsoft Sentinel (SIEM/SOAR) et Microsoft Purview pour la conformité.',
    domains: ['Zero Trust & Concepts', 'Microsoft Entra ID', 'Sécurité Microsoft (Sentinel / Defender)', 'Conformité Microsoft Purview'],
    questions: [
      {
        id: 'sc900-1',
        domain: 'Zero Trust & Concepts',
        difficulty: 'Fondamental',
        prompt: 'Quels sont les trois principes fondateurs de l’architecture Zero Trust selon Microsoft ?',
        options: [
          'Périmètre fort, VPN obligatoire, confiance implicite sur le LAN',
          'Vérifier explicitement, appliquer le moindre privilège, supposer la compromission (Assume Breach)',
          'Chiffrer uniquement les bases de données, bloquer tout trafic sortant, sauvegarder chaque mois',
          'Authentification par mot de passe seul, pare-feu matériel, isolement physique'
        ],
        correctIndex: 1,
        explanation:
          'Les 3 principes officiels du Zero Trust Microsoft sont : Verify explicitly, Use least privilege access, et Assume breach.'
      },
      {
        id: 'sc900-2',
        domain: 'Microsoft Entra ID',
        difficulty: 'Fondamental',
        scenario: 'Votre DSI souhaite exiger le MFA uniquement lorsqu’un utilisateur se connecte depuis un pays inhabituel ou un poste non conforme.',
        prompt: 'Quelle fonctionnalité Microsoft Entra ID répond exactement à ce besoin ?',
        options: [
          'Microsoft Entra Conditional Access (Accès conditionnel)',
          'Azure DDoS Protection',
          'Microsoft Purview eDiscovery',
          'Azure Key Vault'
        ],
        correctIndex: 0,
        explanation:
          'Conditional Access applique des règles si/alors basées sur des signaux (utilisateur, localisation, état du poste, risque) pour exiger MFA ou bloquer l’accès.'
      },
      {
        id: 'sc900-3',
        domain: 'Sécurité Microsoft (Sentinel / Defender)',
        difficulty: 'Fondamental',
        prompt: 'Quelle solution Microsoft cloud-native combine SIEM (corrélation de logs) et SOAR (automatisation de la réponse) pour un SOC ?',
        options: ['Microsoft Purview', 'Microsoft Sentinel', 'Microsoft Intune', 'Azure Bastion'],
        correctIndex: 1,
        explanation:
          'Microsoft Sentinel est la plateforme SIEM/SOAR cloud-native de Microsoft basée sur Log Analytics et KQL.'
      },
      {
        id: 'sc900-4',
        domain: 'Microsoft Entra ID',
        difficulty: 'Intermédiaire',
        prompt: 'Quel outil permet d’accorder un rôle Global Administrator uniquement pendant 2 heures après approbation et MFA (accès Just-In-Time) ?',
        options: [
          'Microsoft Entra Privileged Identity Management (PIM)',
          'Self-Service Password Reset (SSPR)',
          'Azure Network Security Group',
          'Microsoft Defender for Cloud Apps'
        ],
        correctIndex: 0,
        explanation:
          'PIM (Privileged Identity Management) gère l’accès privilégié Just-In-Time (JIT), les workflows d’approbation et les revues d’accès.'
      },
      {
        id: 'sc900-5',
        domain: 'Conformité Microsoft Purview',
        difficulty: 'Fondamental',
        prompt: 'Quelle fonctionnalité Microsoft Purview empêche automatiquement les employés d’envoyer des numéros de cartes bancaires ou dossiers confidentiels vers l’extérieur par email ?',
        options: [
          'Data Loss Prevention (DLP)',
          'Azure Firewall',
          'Microsoft Defender for Endpoint',
          'Azure Load Balancer'
        ],
        correctIndex: 0,
        explanation:
          'Les stratégies DLP (Prévention contre la perte de données) dans Microsoft Purview détectent et bloquent le partage non autorisé de données sensibles.'
      },
      {
        id: 'sc900-6',
        domain: 'Sécurité Microsoft (Sentinel / Defender)',
        difficulty: 'Intermédiaire',
        prompt: 'Quel outil protège spécifiquement les charges de travail multicloud (Azure, AWS, GCP) via une gestion de posture (CSPM) et des scores de sécurité ?',
        options: [
          'Microsoft Defender for Cloud',
          'Microsoft Entra Connect',
          'Windows Hello for Business',
          'Microsoft Purview Audit'
        ],
        correctIndex: 0,
        explanation:
          'Microsoft Defender for Cloud fournit le CSPM (Secure Score) et le CWPP (protection des VM, conteneurs, bases de données) en environnement hybride et multicloud.'
      },
      {
        id: 'sc900-7',
        domain: 'Zero Trust & Concepts',
        difficulty: 'Fondamental',
        prompt: 'Qu’illustre le principe de "Défense en profondeur" (Defense in Depth) ?',
        options: [
          'Concentrer 100% du budget sur un pare-feu périmétrique unique',
          'Superposer plusieurs couches indépendantes de sécurité (physique, identité, périmètre, réseau, calcul, application, données)',
          'Supprimer le chiffrement pour accélérer l’inspection réseau',
          'Autoriser tous les ports internes par défaut'
        ],
        correctIndex: 1,
        explanation:
          'La défense en profondeur ralentit l’attaquant et limite l’impact si une couche cède grâce à des contrôles redondants à chaque niveau.'
      },
      {
        id: 'sc900-8',
        domain: 'Conformité Microsoft Purview',
        difficulty: 'Intermédiaire',
        prompt: 'À quoi sert le Portail Service Trust (Service Trust Portal) de Microsoft ?',
        options: [
          'Déployer des machines virtuelles Linux',
          'Consulter les rapports d’audit indépendants (ISO 27001, SOC 2), livres blancs et documents de conformité Microsoft',
          'Créer des règles de filtrage DNS',
          'Analyser des pièces jointes malveillantes en sandbox'
        ],
        correctIndex: 1,
        explanation:
          'Le Service Trust Portal centralise les rapports d’audit, certifications réglementaires et ressources de conformité de Microsoft.'
      }
    ]
  },
  {
    id: 'security-plus',
    code: 'SY0-701',
    title: 'CompTIA Security+',
    provider: 'CompTIA',
    level: 'Opérationnel SOC',
    passingScorePercent: 75,
    examDurationMinutes: 90,
    description:
      'La certification de référence mondiale pour les analystes SOC L1/L2 : menaces, cryptographie, architecture sécurisée, opérations SOC et gouvernance.',
    domains: ['Menaces & Vulnérabilités', 'Architecture Sécurisée', 'Opérations de Sécurité (SOC)', 'Cryptographie & PKI', 'Gouvernance & Risques'],
    questions: [
      {
        id: 'secp-1',
        domain: 'Cryptographie & PKI',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle propriété cryptographique garantit qu’un expéditeur ne peut pas nier avoir signé numériquement un document avec sa clé privée ?',
        options: ['Disponibilité', 'Non-répudiation', 'Obfuscation', 'Disponibilité haute'],
        correctIndex: 1,
        explanation:
          'La signature numérique utilisant la clé privée de l’émetteur assure l’intégrité, l’authentification et la non-répudiation.'
      },
      {
        id: 'secp-2',
        domain: 'Menaces & Vulnérabilités',
        difficulty: 'Intermédiaire',
        scenario: 'Un analyste observe dans les logs web : GET /produit.php?id=1%20UNION%20SELECT%20username,password%20FROM%20users--',
        prompt: 'Quelle attaque est en cours et quelle est la meilleure remédiation côté code ?',
        options: [
          'Cross-Site Scripting (XSS) — activer HTTPS',
          'Injection SQL (SQLi) — utiliser des requêtes préparées / paramétrées',
          'CSRF — changer le port TCP du serveur',
          'Buffer Overflow — désactiver les cookies'
        ],
        correctIndex: 1,
        explanation:
          'UNION SELECT dans un paramètre d’URL est une injection SQL classique. Les requêtes paramétrées (Prepared Statements) séparent strictement le code SQL des données.'
      },
      {
        id: 'secp-3',
        domain: 'Opérations de Sécurité (SOC)',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle différence distingue un IDS (Intrusion Detection System) d’un IPS (Intrusion Prevention System) ?',
        options: [
          'L’IDS fonctionne en coupure (inline) et bloque les paquets, l’IPS écoute passivement',
          'L’IDS détecte et alerte passivement (mode SPAN/TAP), tandis que l’IPS est placé en ligne (inline) pour bloquer activement le trafic malveillant',
          'L’IPS analyse uniquement les emails',
          'L’IDS remplace le chiffrement TLS'
        ],
        correctIndex: 1,
        explanation:
          'L’IDS est passif (détection + alerte) alors que l’IPS est inline et peut rejeter/bloquer le flux en temps réel.'
      },
      {
        id: 'secp-4',
        domain: 'Architecture Sécurisée',
        difficulty: 'Intermédiaire',
        prompt: 'Dans une architecture réseau sécurisée, quel est le rôle principal d’une zone démilitarisée (DMZ / Screened Subnet) ?',
        options: [
          'Héberger les contrôleurs de domaine Active Directory',
          'Isoler les services exposés sur Internet (serveurs web, relais mail) du réseau interne LAN',
          'Remplacer le chiffrement des disques',
          'Stocker les sauvegardes hors-ligne'
        ],
        correctIndex: 1,
        explanation:
          'La DMZ limite l’impact si un serveur exposé sur Internet est compromis en empêchant un accès direct au réseau interne.'
      },
      {
        id: 'secp-5',
        domain: 'Gouvernance & Risques',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle métrique définit la durée maximale acceptable d’interruption d’un service critique après un sinistre ?',
        options: ['RPO (Recovery Point Objective)', 'RTO (Recovery Time Objective)', 'MTBF (Mean Time Between Failures)', 'ALE (Annualized Loss Expectancy)'],
        correctIndex: 1,
        explanation:
          'Le RTO (Recovery Time Objective) mesure le temps maximal de rétablissement. Le RPO mesure la perte de données maximale tolérée.'
      },
      {
        id: 'secp-6',
        domain: 'Opérations de Sécurité (SOC)',
        difficulty: 'Avancé',
        prompt: 'Dans un SOC moderne, à quoi sert un playbook SOAR ?',
        options: [
          'Remplacer tous les analystes humains par un antivirus',
          'Orchestrer et automatiser des actions répétitives d’enrichissement d’IOC, de blocage et de ticketing selon un workflow défini',
          'Générer des certificats SSL auto-signés',
          'Compresser les disques durs des serveurs'
        ],
        correctIndex: 1,
        explanation:
          'SOAR (Security Orchestration, Automation and Response) réduit le MTTR en automatisant l’enrichissement (VirusTotal, AbuseIPDB) et le confinement initial.'
      },
      {
        id: 'secp-7',
        domain: 'Cryptographie & PKI',
        difficulty: 'Intermédiaire',
        prompt: 'Quel protocole d’authentification réseau utilise un échange de tickets (TGT / TGS) basé sur un chiffrement symétrique et une synchronisation d’horloge stricte ?',
        options: ['RADIUS', 'Kerberos', 'LDAP non chiffré', 'Telnet'],
        correctIndex: 1,
        explanation:
          'Kerberos (port 88) utilise un KDC délivrant des TGT et TGS et exige une dérive d’horloge inférieure à 5 minutes pour éviter les attaques par rejeu.'
      },
      {
        id: 'secp-8',
        domain: 'Menaces & Vulnérabilités',
        difficulty: 'Fondamental',
        prompt: 'Un employé reçoit un appel téléphonique d’un faux technicien IT lui demandant son code MFA par téléphone. De quel type d’attaque s’agit-il ?',
        options: ['Vishing (Voice Phishing)', 'Smishing', 'Watering Hole', 'ARP Poisoning'],
        correctIndex: 0,
        explanation:
          'Le Vishing est une attaque d’ingénierie sociale par appel vocal visant à soutirer des identifiants ou codes MFA.'
      }
    ]
  },
  {
    id: 'comptia-a-plus',
    code: '220-1201 / 220-1202',
    title: 'CompTIA A+ (Core 1 & Core 2)',
    provider: 'CompTIA',
    level: 'Fondamental IT & Support',
    passingScorePercent: 75,
    examDurationMinutes: 90,
    description:
      'Le socle indispensable avant ou en parallèle du SOC L1 : matériel PC/serveur, dépannage réseau TCP/IP, administration Windows & Linux, sécurité des postes et procédures opérationnelles.',
    domains: [
      'Matériel & Dépannage (Core 1)',
      'Réseau & Virtualisation (Core 1)',
      'Systèmes OS Windows/Linux (Core 2)',
      'Sécurité & Procédures Opérationnelles (Core 2)'
    ],
    questions: [
      {
        id: 'aplus-1',
        domain: 'Réseau & Virtualisation (Core 1)',
        difficulty: 'Fondamental',
        scenario: 'Un utilisateur n’a plus accès au réseau interne ni à Internet. La commande ipconfig affiche l’adresse IPv4 169.254.82.14 avec le masque 255.255.0.0.',
        prompt: 'Quelle est la cause la plus probable de cet incident ?',
        options: [
          'Le serveur DNS est injoignable mais le bail DHCP est valide',
          'Le poste ne parvient pas à contacter le serveur DHCP et s’est auto-attribué une adresse APIPA',
          'La carte réseau est configurée en IPv6 uniquement',
          'Le pare-feu bloque le port HTTPS 443'
        ],
        correctIndex: 1,
        explanation:
          'La plage 169.254.0.0/16 correspond à APIPA (Automatic Private IP Addressing). Windows l’attribue automatiquement lorsqu’aucun serveur DHCP ne répond (câble débranché, mauvais VLAN, service DHCP saturé ou arrêté).'
      },
      {
        id: 'aplus-2',
        domain: 'Matériel & Dépannage (Core 1)',
        difficulty: 'Intermédiaire',
        scenario: 'Un serveur de fichiers dispose de 4 disques SSD identiques de 2 To. L’équipe exige à la fois de bonnes performances en lecture et une tolérance à la panne d’au moins un disque tout en maximisant l’espace utile.',
        prompt: 'Quel niveau de RAID matériel répond le mieux à ce besoin ?',
        options: [
          'RAID 0 (Striping sans parité)',
          'RAID 1 (Mirroring sur 2 disques)',
          'RAID 5 (Striping avec parité distribuée — 6 To utiles, tolérance de 1 disque)',
          'JBOD (Just a Bunch of Disks)'
        ],
        correctIndex: 2,
        explanation:
          'Le RAID 5 nécessite au minimum 3 disques, offre une capacité utile de (N-1) disques (ici 6 To) et survit à la perte d’un disque grâce à la parité distribuée, contrairement au RAID 0 qui n’offre aucune redondance.'
      },
      {
        id: 'aplus-3',
        domain: 'Matériel & Dépannage (Core 1)',
        difficulty: 'Fondamental',
        scenario: 'Après l’ajout d’une barrette mémoire RAM sur un poste de travail, l’écran reste totalement noir au démarrage et la carte mère émet une série de bips courts répétés.',
        prompt: 'Quelle phase de démarrage échoue et quelle est la première action de diagnostic à effectuer ?',
        options: [
          'Échec du chargeur Windows (BCD) — réinstaller l’OS immédiatement',
          'Échec du POST (Power-On Self-Test) — éteindre, décharger l’électricité statique, vérifier l’insertion et la compatibilité de la barrette RAM',
          'Échec du serveur DHCP — remplacer le câble Ethernet',
          'Échec du chiffrement BitLocker — réinitialiser la puce TPM'
        ],
        correctIndex: 1,
        explanation:
          'Les codes sonores avant l’affichage BIOS/UEFI signalent une erreur matérielle détectée par le POST. Il faut vérifier le verrouillage correct des modules RAM, tester barrette par barrette et confirmer la compatibilité DDR/fréquence.'
      },
      {
        id: 'aplus-4',
        domain: 'Réseau & Virtualisation (Core 1)',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle différence fondamentale distingue un hyperviseur de Type 1 (Bare-Metal) d’un hyperviseur de Type 2 (Hosted) ?',
        options: [
          'Le Type 1 s’exécute directement sur le matériel physique (ex. ESXi, Hyper-V, Proxmox), alors que le Type 2 s’installe au-dessus d’un OS hôte (ex. VirtualBox, VMware Workstation)',
          'Le Type 1 ne supporte que Linux alors que le Type 2 ne supporte que Windows',
          'Le Type 2 est plus performant en datacenter que le Type 1',
          'Le Type 1 ne permet pas la virtualisation réseau (vSwitch)'
        ],
        correctIndex: 0,
        explanation:
          'Un hyperviseur Type 1 (Bare-Metal) accède directement au CPU, à la RAM et aux disques pour offrir performances et isolation en production. Un Type 2 dépend d’un OS hôte et sert surtout aux labs locaux.'
      },
      {
        id: 'aplus-5',
        domain: 'Systèmes OS Windows/Linux (Core 2)',
        difficulty: 'Intermédiaire',
        scenario: 'Un poste Windows 11 subit des plantages aléatoires d’applications système après une coupure de courant brutale. Vous suspectez des fichiers système Windows corrompus.',
        prompt: 'Quelle commande exécutée dans un terminal Administrateur vérifie et répare l’intégrité des fichiers système protégés Windows ?',
        options: [
          'ipconfig /flushdns',
          'sfc /scannow (complété si besoin par DISM /Online /Cleanup-Image /RestoreHealth)',
          'netstat -ano',
          'gpupdate /force'
        ],
        correctIndex: 1,
        explanation:
          'System File Checker (sfc /scannow) analyse l’intégrité des fichiers système protégés de Windows et restaure les copies corrompues depuis le cache local ; DISM répare l’image source si le magasin de composants est lui-même endommagé.'
      },
      {
        id: 'aplus-6',
        domain: 'Systèmes OS Windows/Linux (Core 2)',
        difficulty: 'Intermédiaire',
        scenario: 'Sur un serveur Linux, un administrateur exécute « chmod 750 deploy.sh » sur un script appartenant à root:ops.',
        prompt: 'Quelles permissions exactes sont attribuées à ce fichier ?',
        options: [
          'Lecture/écriture/exécution pour tout le monde',
          'Lecture/écriture/exécution (rwx) pour le propriétaire root, lecture/exécution (r-x) pour le groupe ops, aucun droit (---) pour les autres',
          'Lecture seule pour le propriétaire et écriture pour les autres',
          'Exécution uniquement pour root et écriture pour le groupe ops'
        ],
        correctIndex: 1,
        explanation:
          'En notation octale Linux : 7 = 4(r)+2(w)+1(x) pour le propriétaire, 5 = 4(r)+1(x) pour le groupe, et 0 = aucun droit pour les autres utilisateurs (others).'
      },
      {
        id: 'aplus-7',
        domain: 'Sécurité & Procédures Opérationnelles (Core 2)',
        difficulty: 'Avancé',
        scenario: 'Vous confirmez qu’un poste Windows d’un salarié est infecté par un cheval de Troie actif qui tente de contacter un serveur externe.',
        prompt: 'Selon la méthodologie officielle CompTIA A+ de suppression de malware en 7 étapes, quelles sont les deux actions prioritaires juste après l’identification des symptômes ?',
        options: [
          'Formater immédiatement le disque sans sauvegarder ni documenter, puis redémarrer',
          'Mettre en quarantaine le système infecté (isolation réseau), puis désactiver la Restauration Système (System Restore) avant de remédier avec des outils à jour',
          'Installer un deuxième antivirus en parallèle tout en laissant le poste connecté au domaine',
          'Changer uniquement le fond d’écran et vider le cache du navigateur'
        ],
        correctIndex: 1,
        explanation:
          'Les étapes CompTIA sont strictes : 1) Enquêter et vérifier les symptômes, 2) Mettre en quarantaine le poste infecté, 3) Désactiver System Restore (pour éviter la réinfection depuis un point de restauration), 4) Remédier (mise à jour/scan/mode sans échec), 5) Planifier scans et mises à jour, 6) Réactiver System Restore et créer un point sain, 7) Sensibiliser l’utilisateur.'
      },
      {
        id: 'aplus-8',
        domain: 'Sécurité & Procédures Opérationnelles (Core 2)',
        difficulty: 'Fondamental',
        scenario: 'Un ordinateur portable d’entreprise équipé de BitLocker et d’une puce TPM 2.0 est volé dans un train. Le voleur retire le SSD NVMe pour le lire sur une autre machine.',
        prompt: 'Pourquoi le voleur ne peut-il pas lire les données du SSD sur son propre ordinateur ?',
        options: [
          'Parce que le SSD NVMe ne fonctionne que sur un seul fabricant de carte mère',
          'Parce que le volume est chiffré intégralement (Full Disk Encryption) et que la clé de déchiffrement est scellée par la puce TPM matérielle du portable d’origine',
          'Parce que le mot de passe du BIOS bloque physiquement la rotation du disque',
          'Parce que Windows supprime automatiquement les fichiers hors connexion'
        ],
        correctIndex: 1,
        explanation:
          'BitLocker associé à une puce TPM (Trusted Platform Module) chiffre tout le volume et lie le déverrouillage matériel à l’intégrité du poste d’origine : sans la clé de récupération, le SSD monté ailleurs reste illisible.'
      }
    ]
  },
  {
    id: 'aws-sa',
    code: 'SAA-C03 / SAP-C02',
    title: 'AWS Certified Solutions Architect (Associate & Professional)',
    provider: 'AWS',
    level: 'Associate / Professional',
    passingScorePercent: 72,
    examDurationMinutes: 130,
    description:
      'Concevez des architectures AWS résilientes, haute performance, sécurisées et optimisées en coût : VPC, IAM, KMS, S3, Multi-AZ, Organizations et CloudFront.',
    domains: ['Architectures Sécurisées', 'Résilience & Haute Disponibilité', 'Réseau VPC & Hybride', 'Optimisation & Multi-Comptes'],
    questions: [
      {
        id: 'awssa-1',
        domain: 'Architectures Sécurisées',
        difficulty: 'Intermédiaire',
        scenario: 'Une application sur des instances EC2 dans un sous-réseau privé doit lire des objets dans Amazon S3 sans que le trafic ne passe par Internet ni par une NAT Gateway.',
        prompt: 'Quelle architecture devez-vous recommander ?',
        options: [
          'Assigner une IP publique Elastic IP aux instances EC2',
          'Créer un VPC Gateway Endpoint pour Amazon S3 et attacher un rôle IAM aux instances EC2',
          'Rendre le bucket S3 public en lecture seule',
          'Stocker des clés IAM statiques dans /etc/environment sur chaque instance'
        ],
        correctIndex: 1,
        explanation:
          'Un Gateway VPC Endpoint route le trafic vers S3 de manière 100% privée sur le backbone AWS sans frais de NAT Gateway, et le rôle IAM évite toute clé statique.'
      },
      {
        id: 'awssa-2',
        domain: 'Architectures Sécurisées',
        difficulty: 'Avancé',
        scenario: 'Une banque exploite 40 comptes AWS via AWS Organizations. La direction exige qu’AUCUN administrateur local d’un compte membre ne puisse désactiver AWS CloudTrail.',
        prompt: 'Quel contrôle garantit cette interdiction au niveau de toute l’organisation ?',
        options: [
          'Un Security Group sur chaque VPC',
          'Une Service Control Policy (SCP) appliquée à l’OU racine refusant explicitement cloudtrail:StopLogging et DeleteTrail',
          'Une ACL réseau (NACL) sur le sous-réseau public',
          'Un mot de passe complexe sur l’utilisateur IAM'
        ],
        correctIndex: 1,
        explanation:
          'Les SCP (Service Control Policies) dans AWS Organizations définissent les garde-fous maximaux que même un administrateur local du compte membre ne peut contourner.'
      },
      {
        id: 'awssa-3',
        domain: 'Résilience & Haute Disponibilité',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle configuration Amazon RDS assure un basculement automatique (failover) transparent en cas de panne d’une zone de disponibilité complète ?',
        options: [
          'RDS Read Replica dans la même AZ',
          'Déploiement RDS Multi-AZ avec réplication synchrone vers une instance de secours (Standby)',
          'Snapshot manuel hebdomadaire vers S3',
          'Augmentation de la taille d’instance EC2'
        ],
        correctIndex: 1,
        explanation:
          'RDS Multi-AZ réplique de façon synchrone vers une instance Standby dans une autre AZ et bascule automatiquement le DNS en cas de défaillance.'
      },
      {
        id: 'awssa-4',
        domain: 'Réseau VPC & Hybride',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle différence clé distingue un Security Group d’une Network ACL (NACL) dans un VPC AWS ?',
        options: [
          'Les Security Groups sont stateless et les NACL sont stateful',
          'Les Security Groups sont stateful (règles Allow uniquement, niveau instance/ENI) tandis que les NACL sont stateless (Allow et Deny, niveau sous-réseau)',
          'Les NACL remplacent AWS WAF',
          'Les Security Groups filtrent uniquement le protocole ICMP'
        ],
        correctIndex: 1,
        explanation:
          'Un Security Group autorise automatiquement le trafic de retour (stateful) et ne possède pas de règle Deny explicite, contrairement à la NACL (stateless) qui permet de bloquer une IP malveillante au niveau subnet.'
      },
      {
        id: 'awssa-5',
        domain: 'Architectures Sécurisées',
        difficulty: 'Avancé',
        scenario: 'Vous devez protéger une API publique contre les attaques DDoS couche 7, les injections SQL et le scraping automatisé tout en servant du contenu statique S3 à faible latence.',
        prompt: 'Quelle combinaison de services AWS est la plus adaptée ?',
        options: [
          'Amazon CloudFront + Origin Access Control (OAC) sur S3 + AWS WAF + AWS Shield',
          'Bucket S3 en mode Website public + Security Group port 80',
          'Amazon Glacier + AWS Direct Connect',
          'AWS CloudFormation + Amazon SQS'
        ],
        correctIndex: 0,
        explanation:
          'CloudFront avec OAC garde le bucket S3 privé, tandis qu’AWS WAF bloque SQLi/XSS/bots en périphérie et Shield protège contre les DDoS.'
      },
      {
        id: 'awssa-6',
        domain: 'Optimisation & Multi-Comptes',
        difficulty: 'Avancé',
        scenario: 'Une entreprise doit interconnecter 25 VPC dans 2 régions avec son datacenter on-premise en minimisant la complexité de maillage.',
        prompt: 'Quel service réseau AWS évite le maillage complet (full-mesh) de VPC Peering ?',
        options: ['AWS Transit Gateway', 'NAT Instance', 'Amazon Route 53 Resolver', 'Elastic Load Balancer'],
        correctIndex: 0,
        explanation:
          'AWS Transit Gateway agit comme un hub réseau centralisé reliant des dizaines de VPC, VPN Site-to-Site et Direct Connect sans complexité N*(N-1)/2.'
      },
      {
        id: 'awssa-7',
        domain: 'Architectures Sécurisées',
        difficulty: 'Intermédiaire',
        prompt: 'Quel service AWS gère le cycle de vie, la rotation automatique et le stockage sécurisé des mots de passe de bases de données RDS ?',
        options: ['AWS Secrets Manager', 'AWS Systems Manager Session Manager', 'AWS Artifact', 'Amazon Inspector'],
        correctIndex: 0,
        explanation:
          'AWS Secrets Manager chiffre les secrets via KMS et supporte nativement la rotation automatique des identifiants RDS, Redshift et DocumentDB.'
      },
      {
        id: 'awssa-8',
        domain: 'Résilience & Haute Disponibilité',
        difficulty: 'Avancé',
        prompt: 'Pour une reprise d’activité (DR) multi-région exigeant un RTO et un RPO de quelques secondes seulement, quelle stratégie choisir ?',
        options: ['Backup and Restore', 'Pilot Light', 'Multi-Site Active-Active', 'Cold Standby'],
        correctIndex: 2,
        explanation:
          'L’architecture Multi-Site Active-Active sert le trafic simultanément dans plusieurs régions avec réplication temps réel (ex: DynamoDB Global Tables / Aurora Global Database), offrant le RTO/RPO le plus bas.'
      }
    ]
  },
  {
    id: 'az-900',
    code: 'AZ-900',
    title: 'Microsoft Certified: Azure Fundamentals',
    provider: 'Microsoft',
    level: 'Fondamental',
    passingScorePercent: 70,
    examDurationMinutes: 45,
    description:
      'Maîtrisez les concepts Cloud essentiels, l’architecture globale Azure, le réseau virtuel, la gouvernance RBAC/Policy et la gestion des coûts.',
    domains: ['Concepts Cloud', 'Architecture & Services Azure', 'Gestion & Gouvernance', 'Sécurité & Réseau Azure'],
    questions: [
      {
        id: 'az900-1',
        domain: 'Concepts Cloud',
        difficulty: 'Fondamental',
        prompt: 'Quel modèle de service Cloud fournit une plateforme gérée pour déployer du code web (ex: Azure App Service) sans gérer le système d’exploitation sous-jacent ?',
        options: ['IaaS (Infrastructure as a Service)', 'PaaS (Platform as a Service)', 'SaaS (Software as a Service)', 'On-Premise'],
        correctIndex: 1,
        explanation:
          'En PaaS (comme Azure App Service ou Azure SQL), Microsoft gère le matériel et l’OS ; le client se concentre sur son application et ses données.'
      },
      {
        id: 'az900-2',
        domain: 'Architecture & Services Azure',
        difficulty: 'Fondamental',
        prompt: 'Que représentent les Zones de Disponibilité (Availability Zones) dans une région Azure ?',
        options: [
          'Des sous-réseaux virtuels sur le même serveur physique',
          'Des datacenters physiquement séparés au sein d’une même région, chacun doté de son alimentation, refroidissement et réseau indépendants',
          'Des groupes d’utilisateurs Microsoft Entra ID',
          'Des pays différents sur deux continents'
        ],
        correctIndex: 1,
        explanation:
          'Les Availability Zones protègent les charges de travail contre une panne complète de datacenter au sein d’une même région.'
      },
      {
        id: 'az900-3',
        domain: 'Gestion & Gouvernance',
        difficulty: 'Fondamental',
        prompt: 'Quel outil Azure permet d’imposer automatiquement que toutes les ressources créées dans un abonnement soient déployées uniquement dans la région "France Central" ?',
        options: ['Azure Policy', 'Azure Monitor', 'Azure Bastion', 'Azure DNS'],
        correctIndex: 0,
        explanation:
          'Azure Policy applique et audite des règles de gouvernance (régions autorisées, tags obligatoires, types de VM autorisés).'
      },
      {
        id: 'az900-4',
        domain: 'Gestion & Gouvernance',
        difficulty: 'Fondamental',
        prompt: 'Quelle est la hiérarchie correcte des étendues (scopes) d’organisation dans Azure du niveau le plus haut au plus bas ?',
        options: [
          'Ressource -> Groupe de ressources -> Abonnement -> Management Group',
          'Management Group -> Abonnement (Subscription) -> Groupe de ressources (Resource Group) -> Ressource',
          'Abonnement -> Management Group -> Ressource -> Groupe de ressources',
          'VNet -> Abonnement -> Groupe de ressources -> Ressource'
        ],
        correctIndex: 1,
        explanation:
          'La hiérarchie Azure descend toujours de Management Group -> Subscription -> Resource Group -> Resource, avec héritage RBAC et Policy.'
      },
      {
        id: 'az900-5',
        domain: 'Sécurité & Réseau Azure',
        difficulty: 'Fondamental',
        prompt: 'Quel service Azure permet de se connecter en RDP ou SSH à des machines virtuelles directement via HTTPS depuis le portail Azure, SANS exposer d’adresse IP publique sur les VM ?',
        options: ['Azure Bastion', 'Azure Load Balancer', 'Azure Storage Account', 'Azure ExpressRoute'],
        correctIndex: 0,
        explanation:
          'Azure Bastion fournit un accès RDP/SSH sécurisé via TLS depuis le portail sans exposer les ports 3389/22 sur Internet.'
      },
      {
        id: 'az900-6',
        domain: 'Gestion & Gouvernance',
        difficulty: 'Fondamental',
        prompt: 'Un administrateur veut empêcher la suppression accidentelle d’un serveur de base de données critique tout en autorisant sa modification.',
        options: [
          'Appliquer un Resource Lock de type CanNotDelete',
          'Appliquer un Resource Lock de type ReadOnly',
          'Supprimer son groupe de ressources',
          'Désactiver RBAC'
        ],
        correctIndex: 0,
        explanation:
          'Un verrou CanNotDelete autorise la lecture et la modification de la ressource, mais bloque toute suppression.'
      },
      {
        id: 'az900-7',
        domain: 'Concepts Cloud',
        difficulty: 'Fondamental',
        prompt: 'Quelle différence distingue CapEx (Capital Expenditure) et OpEx (Operational Expenditure) lors de la migration vers le Cloud ?',
        options: [
          'Le Cloud remplace l’investissement matériel initial (CapEx) par une facturation à l’usage (OpEx)',
          'Le Cloud impose d’acheter physiquement des serveurs tous les 5 ans',
          'OpEx s’applique uniquement aux datacenters privés',
          'CapEx et OpEx signifient la même chose'
        ],
        correctIndex: 0,
        explanation:
          'Le modèle Cloud repose sur l’OpEx : vous payez uniquement ce que vous consommez sans immobiliser de capital matériel.'
      },
      {
        id: 'az900-8',
        domain: 'Sécurité & Réseau Azure',
        difficulty: 'Fondamental',
        prompt: 'Quel service stocke de manière sécurisée les secrets, certificats TLS et clés de chiffrement dans Azure ?',
        options: ['Azure Key Vault', 'Azure Blob Storage', 'Azure Files', 'Azure Logic Apps'],
        correctIndex: 0,
        explanation:
          'Azure Key Vault centralise la gestion sécurisée des clés cryptographiques (HSM), secrets applicatifs et certificats.'
      }
    ]
  },
  {
    id: 'az-305',
    code: 'AZ-305',
    title: 'Microsoft Certified: Azure Solutions Architect Expert',
    provider: 'Microsoft',
    level: 'Expert Architect',
    passingScorePercent: 70,
    examDurationMinutes: 100,
    description:
      'Conception d’architectures d’entreprise sur Azure : identité avancée, Landing Zones, continuité d’activité (BCDR), sécurité réseau Hub-and-Spoke et données.',
    domains: ['Identité & Gouvernance', 'Stockage & Données', 'Continuité d’Activité (BCDR)', 'Infrastructure & Réseau'],
    questions: [
      {
        id: 'az305-1',
        domain: 'Infrastructure & Réseau',
        difficulty: 'Avancé',
        scenario: 'Votre entreprise déploie 15 applications critiques dans des VNets isolés et souhaite centraliser l’inspection sortante via Azure Firewall et la connectivité on-premise ExpressRoute.',
        prompt: 'Quelle topologie réseau Azure est recommandée ?',
        options: [
          'Topologie Hub-and-Spoke avec Azure Firewall et ExpressRoute Gateway dans le VNet Hub et peering vers chaque Spoke',
          'Placer toutes les applications et bases de données dans un unique sous-réseau plat',
          'Attribuer une IP publique à chaque base de données',
          'Utiliser uniquement des VPN point-à-site entre serveurs'
        ],
        correctIndex: 0,
        explanation:
          'L’architecture Hub-and-Spoke (ou Virtual WAN) centralise les services partagés (Firewall, DNS, ExpressRoute) dans le Hub tout en isolant chaque charge de travail dans son Spoke.'
      },
      {
        id: 'az305-2',
        domain: 'Identité & Gouvernance',
        difficulty: 'Avancé',
        prompt: 'Une application Azure App Service doit lire des secrets dans Azure Key Vault sans jamais stocker d’identifiant ni de clé client dans le code ou la configuration.',
        options: [
          'Activer une Managed Identity (Identité managée) sur App Service et lui attribuer le rôle RBAC Key Vault Secrets User',
          'Placer le mot de passe dans un fichier appsettings.json sur Git',
          'Désactiver l’authentification sur Key Vault',
          'Utiliser un compte utilisateur nominatif partagé'
        ],
        correctIndex: 0,
        explanation:
          'Les Managed Identities éliminent totalement la gestion de secrets d’authentification entre services Azure via Microsoft Entra ID.'
      },
      {
        id: 'az305-3',
        domain: 'Continuité d’Activité (BCDR)',
        difficulty: 'Avancé',
        prompt: 'Quelle option de redondance Azure Storage réplique les données de manière synchrone sur 3 Zones de Disponibilité dans la région primaire ET de manière asynchrone vers une région appairée distante avec accès en lecture ?',
        options: ['LRS', 'ZRS', 'RA-GZRS (Read-Access Geo-Zone-Redundant Storage)', 'GRS sans accès lecture'],
        correctIndex: 2,
        explanation:
          'RA-GZRS combine la résilience zonale locale (3 AZ) avec la géo-réplication vers la région secondaire et la lecture possible en cas de sinistre régional.'
      },
      {
        id: 'az305-4',
        domain: 'Infrastructure & Réseau',
        difficulty: 'Avancé',
        prompt: 'Quel service permet d’exposer un Azure Storage Account ou Azure SQL Database sur une adresse IP PRIVÉE à l’intérieur de votre VNet afin d’éliminer toute exposition publique ?',
        options: ['Azure Private Link / Private Endpoint', 'Azure Front Door uniquement', 'Public IP Standard', 'Azure Traffic Manager'],
        correctIndex: 0,
        explanation:
          'Azure Private Endpoint attribue une carte réseau avec IP privée de votre VNet au service PaaS et permet de bloquer 100% de l’accès réseau public.'
      },
      {
        id: 'az305-5',
        domain: 'Continuité d’Activité (BCDR)',
        difficulty: 'Intermédiaire',
        prompt: 'Quel service Azure orchestre la réplication continue et le plan de basculement (DR) des machines virtuelles Azure ou VMware vers une région secondaire ?',
        options: ['Azure Site Recovery (ASR)', 'Azure Advisor', 'Azure DevOps', 'Azure Migrate Assessment'],
        correctIndex: 0,
        explanation:
          'Azure Site Recovery gère la réplication continue, les tests de basculement sans impact (DR drills) et le failover complet.'
      },
      {
        id: 'az305-6',
        domain: 'Stockage & Données',
        difficulty: 'Avancé',
        prompt: 'Quelle base de données Azure distribuée mondialement garantit une latence inférieure à 10 ms en lecture/écriture multi-régions avec des SLA de cohérence configurables ?',
        options: ['Azure Cosmos DB', 'Azure Files Standard', 'Azure SQL Basic', 'Azure Table Storage LRS'],
        correctIndex: 0,
        explanation:
          'Azure Cosmos DB propose une distribution globale clé en main avec écritures multi-régions et 5 niveaux de cohérence.'
      },
      {
        id: 'az305-7',
        domain: 'Infrastructure & Réseau',
        difficulty: 'Intermédiaire',
        prompt: 'Pour router le trafic HTTP/HTTPS global vers plusieurs régions Azure avec terminaison TLS en périphérie, accélération Anycast et pare-feu WAF intégré, quel service choisir ?',
        options: ['Azure Front Door', 'Azure Internal Load Balancer', 'Azure Bastion', 'Azure Route Table'],
        correctIndex: 0,
        explanation:
          'Azure Front Door est le répartiteur global couche 7 (HTTP/HTTPS) avec CDN, routage basé sur la latence et WAF intégré.'
      },
      {
        id: 'az305-8',
        domain: 'Identité & Gouvernance',
        difficulty: 'Intermédiaire',
        prompt: 'Quel mécanisme permet de déployer de façon reproductible et déclarative une Azure Landing Zone (abonnements, politiques, réseaux, RBAC) en Infrastructure-as-Code ?',
        options: ['Azure Bicep / Terraform avec Azure Deployment Stacks', 'Clics manuels dans le portail', 'Scripts PowerShell locaux sans contrôle de version', 'Excel'],
        correctIndex: 0,
        explanation:
          'Azure Bicep ou Terraform garantissent l’idempotence, la traçabilité Git et la conformité continue des Landing Zones.'
      }
    ]
  },
  {
    id: 'aws-clf',
    code: 'CLF-C02',
    title: 'AWS Certified Cloud Practitioner',
    provider: 'AWS',
    level: 'Fondamental',
    passingScorePercent: 70,
    examDurationMinutes: 90,
    description:
      'Validation complète des fondamentaux AWS : valeur métier du Cloud, modèle de responsabilité partagée, sécurité IAM/GuardDuty, services cœur et facturation.',
    domains: ['Concepts Cloud AWS', 'Sécurité & Conformité', 'Technologie & Services', 'Facturation & Support'],
    questions: [
      {
        id: 'clf-1',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Selon le modèle de responsabilité partagée AWS, quelle tâche relève EXCLUSIVEMENT d’AWS ?',
        options: [
          'Patcher le système d’exploitation invité d’une instance EC2',
          'Sécuriser physiquement les datacenters, le matériel serveur et la couche hyperviseur',
          'Configurer les politiques IAM des utilisateurs',
          'Chiffrer les données clients avant chargement dans S3'
        ],
        correctIndex: 1,
        explanation:
          'AWS gère la sécurité DU Cloud (infrastructure physique, matériel, hyperviseur). Le client gère la sécurité DANS le Cloud (OS EC2, IAM, données).'
      },
      {
        id: 'clf-2',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quel service AWS utilise le machine learning et la Threat Intelligence pour détecter en continu les activités malveillantes (clés IAM volées, cryptomining EC2) ?',
        options: ['Amazon GuardDuty', 'Amazon Polly', 'AWS Glue', 'Amazon SQS'],
        correctIndex: 0,
        explanation:
          'Amazon GuardDuty analyse automatiquement les logs CloudTrail, VPC Flow Logs et DNS logs pour lever des détections de menaces.'
      },
      {
        id: 'clf-3',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Où un auditeur peut-il télécharger à la demande les rapports de conformité AWS (ISO 27001, PCI-DSS, SOC 2) ?',
        options: ['AWS Artifact', 'AWS CloudWatch', 'AWS Config', 'AWS Trusted Advisor'],
        correctIndex: 0,
        explanation:
          'AWS Artifact est le portail en libre-service donnant accès aux rapports de conformité et accords AWS.'
      },
      {
        id: 'clf-4',
        domain: 'Technologie & Services',
        difficulty: 'Fondamental',
        prompt: 'Quel service de calcul AWS Serverless exécute votre code uniquement lorsqu’un événement survient, facturé à la milliseconde sans serveur à administrer ?',
        options: ['Amazon EC2', 'AWS Lambda', 'Amazon Lightsail', 'AWS Outposts'],
        correctIndex: 1,
        explanation:
          'AWS Lambda est le service Function-as-a-Service (Serverless) qui s’adapte automatiquement sans gestion d’instances.'
      },
      {
        id: 'clf-5',
        domain: 'Facturation & Support',
        difficulty: 'Fondamental',
        prompt: 'Quel plan de support AWS est le niveau minimum incluant un Technical Account Manager (TAM) dédié et un temps de réponse < 15 minutes en cas de panne critique ?',
        options: ['Basic', 'Developer', 'Business', 'Enterprise'],
        correctIndex: 3,
        explanation:
          'Seul AWS Enterprise Support (et Enterprise On-Ramp pour un pool TAM) fournit un Technical Account Manager et un SLA de 15 minutes sur panne critique métier.'
      },
      {
        id: 'clf-6',
        domain: 'Technologie & Services',
        difficulty: 'Fondamental',
        prompt: 'Quelle classe de stockage Amazon S3 offre le coût le plus bas pour l’archivage réglementaire à long terme (7 à 10 ans) rarement consulté ?',
        options: ['S3 Standard', 'S3 Glacier Deep Archive', 'S3 Express One Zone', 'Amazon EBS gp3'],
        correctIndex: 1,
        explanation:
          'S3 Glacier Deep Archive est conçu pour la rétention longue durée au tarif le plus bas (restauration sous 12h).'
      },
      {
        id: 'clf-7',
        domain: 'Sécurité & Conformité',
        difficulty: 'Fondamental',
        prompt: 'Quelle recommandation de sécurité est prioritaire dès la création d’un nouveau compte AWS ?',
        options: [
          'Utiliser le compte Root quotidiennement pour les déploiements',
          'Activer le MFA sur le compte Root, ne pas créer de clés d’accès Root et créer des utilisateurs/rôles IAM dédiés',
          'Partager le mot de passe Root sur Slack',
          'Désactiver CloudTrail pour réduire les coûts'
        ],
        correctIndex: 1,
        explanation:
          'Le compte Root possède un accès illimité ; il doit être verrouillé avec MFA et jamais utilisé pour les opérations courantes.'
      },
      {
        id: 'clf-8',
        domain: 'Concepts Cloud AWS',
        difficulty: 'Fondamental',
        prompt: 'Quel service AWS fournit des recommandations automatisées en temps réel sur 5 piliers (optimisation des coûts, sécurité, tolérance aux pannes, performance, limites de service) ?',
        options: ['AWS Trusted Advisor', 'AWS CodePipeline', 'Amazon Kinesis', 'AWS DMS'],
        correctIndex: 0,
        explanation:
          'AWS Trusted Advisor inspecte votre compte et signale par exemple les buckets S3 ouverts, ports SSH 0.0.0.0/0 ou ressources sous-utilisées.'
      }
    ]
  },
  {
    id: 'gcp-cdl',
    code: 'CDL',
    title: 'Google Cloud Digital Leader',
    provider: 'Google Cloud',
    level: 'Fondamental',
    passingScorePercent: 70,
    examDurationMinutes: 90,
    description:
      'Maîtrisez la transformation numérique sur Google Cloud, la sécurité Zero Trust (BeyondCorp), Chronicle/SecOps, BigQuery et la gouvernance GCP.',
    domains: ['Transformation Digitale', 'Données & IA', 'Modernisation Infrastructure', 'Sécurité & Opérations GCP'],
    questions: [
      {
        id: 'cdl-1',
        domain: 'Sécurité & Opérations GCP',
        difficulty: 'Fondamental',
        prompt: 'Quelle approche Zero Trust inventée par Google permet aux employés d’accéder de manière sécurisée aux applications internes depuis n’importe quel réseau sans VPN traditionnel ?',
        options: ['BeyondCorp Enterprise / Chrome Enterprise Premium', 'Cloud CDN', 'Cloud Filestore', 'Compute Engine Preemptible'],
        correctIndex: 0,
        explanation:
          'BeyondCorp déplace le contrôle d’accès du périmètre réseau vers l’identité de l’utilisateur et l’état de confiance de l’appareil.'
      },
      {
        id: 'cdl-2',
        domain: 'Sécurité & Opérations GCP',
        difficulty: 'Fondamental',
        prompt: 'Quelle plateforme Google Cloud centralise la détection des vulnérabilités, les erreurs de configuration Cloud (CSPM) et les menaces actives sur vos projets GCP ?',
        options: ['Security Command Center (SCC)', 'Cloud Build', 'Cloud Run', 'Looker Studio'],
        correctIndex: 0,
        explanation:
          'Security Command Center est la plateforme native de gestion de posture de sécurité et de détection de menaces dans Google Cloud.'
      },
      {
        id: 'cdl-3',
        domain: 'Données & IA',
        difficulty: 'Fondamental',
        prompt: 'Quel entrepôt de données (Data Warehouse) Serverless de Google Cloud permet d’exécuter des analyses SQL à l’échelle du pétaoctet en quelques secondes ?',
        options: ['BigQuery', 'Cloud SQL', 'Memorystore', 'Persistent Disk'],
        correctIndex: 0,
        explanation:
          'BigQuery sépare stockage et calcul de façon totalement serverless pour l’analytique massive et le ML intégré (BigQuery ML).'
      },
      {
        id: 'cdl-4',
        domain: 'Modernisation Infrastructure',
        difficulty: 'Fondamental',
        prompt: 'Une équipe veut déployer des applications conteneurisées sans gérer de cluster Kubernetes ni de serveurs, avec mise à l’échelle jusqu’à zéro.',
        options: ['Cloud Run', 'Bare Metal Solution', 'Cloud Interconnect', 'Cloud DNS'],
        correctIndex: 0,
        explanation:
          'Cloud Run exécute des conteneurs en mode totalement serverless et scale automatiquement à zéro lorsqu’il n’y a aucun trafic.'
      },
      {
        id: 'cdl-5',
        domain: 'Sécurité & Opérations GCP',
        difficulty: 'Fondamental',
        prompt: 'Comment Google Cloud protège-t-il par défaut les données clients stockées dans ses services (Cloud Storage, BigQuery, Persistent Disk) ?',
        options: [
          'Les données sont chiffrées au repos par défaut (AES-256) et en transit (TLS), sans configuration additionnelle requise',
          'Le chiffrement n’est disponible que sur le forfait le plus cher',
          'Seules les métadonnées sont chiffrées',
          'Le client doit installer manuellement un logiciel antivirus sur le disque'
        ],
        correctIndex: 0,
        explanation:
          'Google Cloud chiffre systématiquement toutes les données clients au repos par défaut ainsi que les flux en transit.'
      },
      {
        id: 'cdl-6',
        domain: 'Sécurité & Opérations GCP',
        difficulty: 'Intermédiaire',
        prompt: 'Quelle solution Google Cloud combine SIEM haute vitesse à l’échelle de Google et SOAR pour les équipes SOC ?',
        options: ['Google Security Operations (anciennement Chronicle)', 'Cloud Pub/Sub', 'Cloud Spanner', 'Cloud Scheduler'],
        correctIndex: 0,
        explanation:
          'Google Security Operations (Chronicle SIEM + Siemplify SOAR) ingère et corrèle des pétaoctets de télémétrie SOC avec la Threat Intelligence Mandiant.'
      },
      {
        id: 'cdl-7',
        domain: 'Sécurité & Opérations GCP',
        difficulty: 'Fondamental',
        prompt: 'Quel service GCP protège les applications web et API exposées contre les attaques DDoS et les menaces OWASP Top 10 (WAF) ?',
        options: ['Google Cloud Armor', 'Cloud Tasks', 'Cloud Composer', 'Artifact Registry'],
        correctIndex: 0,
        explanation:
          'Cloud Armor fournit la protection DDoS en périphérie et le pare-feu applicatif (WAF) pour les équilibreurs de charge Google Cloud.'
      },
      {
        id: 'cdl-8',
        domain: 'Transformation Digitale',
        difficulty: 'Fondamental',
        prompt: 'Quel est le principal avantage d’une stratégie Cloud hybride ou multicloud orchestrée avec GKE Enterprise ?',
        options: [
          'Éviter toute mise à jour de sécurité',
          'Exécuter et gouverner des charges de travail de manière cohérente entre on-premise, Google Cloud et d’autres fournisseurs Cloud',
          'Supprimer le besoin de sauvegardes',
          'Remplacer l’authentification IAM'
        ],
        correctIndex: 1,
        explanation:
          'GKE Enterprise (Anthos) apporte une gouvernance, une sécurité et un déploiement unifiés sur environnements hybrides et multicloud.'
      }
    ]
  },
  {
    id: 'oscp',
    code: 'PEN-200 / OSCP',
    title: 'OSCP — OffSec Certified Professional',
    provider: 'OffSec',
    level: 'Avancé, 100 % pratique · Pentest, Red Team',
    passingScorePercent: 70,
    examDurationMinutes: 1425,
    description:
      'La référence mondiale du test d’intrusion offensif 100 % pratique (23h45 de labo + rapport) : énumération, exploitation web, élévation de privilèges Linux/Windows, Active Directory et pivoting réseau.',
    domains: [
      'Énumération & Exploitation Web',
      'Privesc Linux & Windows',
      'Active Directory & Mouvement Latéral',
      'Pivoting, Tunneling & Méthodologie OSCP'
    ],
    questions: [
      {
        id: 'oscp-1',
        domain: 'Active Directory & Mouvement Latéral',
        difficulty: 'Avancé',
        scenario: 'Vous obtenez un premier accès sur un poste membre d’un domaine Active Directory avec un compte standard. Vous exécutez impacket-GetUserSPNs et récupérez un ticket TGS chiffré en RC4 ($krb5tgs$23$) pour le compte de service svc_sql.',
        prompt: 'Quelle technique offensive venez-vous d’exécuter et quelle est l’étape suivante pour obtenir le mot de passe en clair ?',
        options: [
          'AS-REP Roasting — rejouer le ticket directement via RDP',
          'Kerberoasting — craquer le hash TGS hors-ligne (Hashcat mode 13100) avec une wordlist ciblée, sans générer de bruit de brute-force sur le contrôleur de domaine',
          'DCSync — extraire directement la base NTDS.dit avec un compte standard',
          'LLMNR Poisoning — capturer des requêtes DNS sortantes'
        ],
        correctIndex: 1,
        explanation:
          'Le Kerberoasting exploite tout compte utilisateur possédant un SPN (Service Principal Name) : n’importe quel utilisateur authentifié peut demander un ticket TGS chiffré avec le hash NTLM du compte de service, puis le casser hors-ligne (Hashcat -m 13100).'
      },
      {
        id: 'oscp-2',
        domain: 'Privesc Linux & Windows',
        difficulty: 'Avancé',
        scenario: 'Après l’exploitation d’un serveur web IIS Windows, vous obtenez un shell sous le compte « iis apppool\\defaultapppool ». La commande « whoami /priv » révèle le privilège « SeImpersonatePrivilege » à l’état Enabled.',
        prompt: 'Quel vecteur d’élévation de privilèges vers NT AUTHORITY\\SYSTEM est le plus direct dans un contexte OSCP ?',
        options: [
          'Abuser de SeImpersonatePrivilege avec un outil de type GodPotato / PrintSpoofer / JuicyPotato pour usurper un token SYSTEM et lancer un shell privilégié',
          'Modifier le fichier /etc/sudoers',
          'Lancer un scan Nmap sur le port 443',
          'Vider le cache ARP avec arp -d'
        ],
        correctIndex: 0,
        explanation:
          'SeImpersonatePrivilege (souvent présent sur les comptes de service IIS ou SQL Server) permet d’intercepter une connexion privilégiée locale (named pipe / RPC) et d’usurper le token NT AUTHORITY\\SYSTEM via PrintSpoofer ou GodPotato.'
      },
      {
        id: 'oscp-3',
        domain: 'Privesc Linux & Windows',
        difficulty: 'Intermédiaire',
        scenario: 'Sur une machine Linux compromise en tant que www-data, la commande « sudo -l » affiche : (root) NOPASSWD: /usr/bin/find.',
        prompt: 'Comment escalader immédiatement vers root sans mot de passe en utilisant GTFOBins ?',
        options: [
          'find / -name root.txt',
          'sudo /usr/bin/find . -exec /bin/sh \\; -quit',
          'chmod 777 /usr/bin/find',
          'ssh root@127.0.0.1'
        ],
        correctIndex: 1,
        explanation:
          'La commande find exécutée via sudo avec l’option -exec permet de lancer n’importe quel binaire sous l’identité root, ici /bin/sh, offrant un shell root instantané.'
      },
      {
        id: 'oscp-4',
        domain: 'Pivoting, Tunneling & Méthodologie OSCP',
        difficulty: 'Avancé',
        scenario: 'Vous avez compromis un serveur Linux exposé (10.10.110.20) qui possède une seconde interface réseau interne (172.16.40.5) donnant accès au contrôleur de domaine 172.16.40.10, inaccessible depuis votre machine Kali.',
        prompt: 'Quelle approche permet de router vos outils (Nmap, CrackMapExec/NetExec, Evil-WinRM) depuis Kali vers le sous-réseau 172.16.40.0/24 ?',
        options: [
          'Changer simplement l’adresse IP locale de Kali en 172.16.40.99',
          'Établir un tunnel de pivoting (Ligolo-ng avec interface TUN dédiée, ou Chisel / SSH -D en proxy SOCKS5 combiné à proxychains)',
          'Envoyer un paquet ping broadcast sur Internet',
          'Modifier /etc/hosts sur Kali avec l’IP interne sans tunnel'
        ],
        correctIndex: 1,
        explanation:
          'Pour atteindre un réseau interne derrière un pivot dual-homed, on monte un tunnel de couche 3 (Ligolo-ng, très prisé à l’OSCP pour sa vitesse et son routage transparent) ou un proxy SOCKS5 (Chisel / SSH -D + proxychains).'
      },
      {
        id: 'oscp-5',
        domain: 'Énumération & Exploitation Web',
        difficulty: 'Intermédiaire',
        scenario: 'Une application PHP charge des pages via « /index.php?page=about.php ». En testant « ?page=../../../../etc/passwd », le contenu du fichier s’affiche dans la réponse HTTP.',
        prompt: 'De quelle vulnérabilité s’agit-il et comment un pentester la fait-il évoluer vers une exécution de code (RCE) ?',
        options: [
          'XSS stocké — voler les cookies via alert(1)',
          'Local File Inclusion (LFI) — exploiter un log poisoning (Apache/SSH), un filtre PHP (php://filter) ou un upload de fichier pour inclure et exécuter un payload PHP',
          'Open Redirect — rediriger vers une page de login',
          'Clickjacking — intégrer la page dans une iframe'
        ],
        correctIndex: 1,
        explanation:
          'Une LFI permet de lire des fichiers locaux et devient une RCE si l’attaquant parvient à écrire du code PHP dans un fichier lisible par le serveur (ex. User-Agent empoisonné dans access.log, session PHP ou fichier uploadé).'
      },
      {
        id: 'oscp-6',
        domain: 'Active Directory & Mouvement Latéral',
        difficulty: 'Avancé',
        scenario: 'Dans BloodHound, votre compte compromis « j.martin » possède le droit ACL « GenericAll » sur le compte « svc_backup », qui est lui-même membre du groupe privilégié Backup Operators.',
        prompt: 'Quelle attaque ciblée permet de prendre le contrôle de svc_backup sans connaître son mot de passe actuel ?',
        options: [
          'Réinitialiser le mot de passe de svc_backup (net user / net rpc password) ou configurer un Kerberoasting ciblé (Targeted Kerberoasting / Shadow Credentials) grâce au contrôle total GenericAll',
          'Exécuter ipconfig /release sur le poste de j.martin',
          'Désactiver le pare-feu local Windows uniquement',
          'Capturer le trafic HTTPS avec Wireshark sur un autre VLAN'
        ],
        correctIndex: 0,
        explanation:
          'La permission ACL GenericAll accorde un contrôle complet sur l’objet cible : un opérateur Red Team peut réinitialiser son mot de passe, injecter un SPN (Targeted Kerberoasting) ou ajouter une clé msDS-KeyCredentialLink (Shadow Credentials) pour récupérer son TGT.'
      },
      {
        id: 'oscp-7',
        domain: 'Énumération & Exploitation Web',
        difficulty: 'Fondamental',
        scenario: 'Vous obtenez un reverse shell brut via Netcat sur une cible Linux, mais l’autocomplétion Tab, les flèches et Ctrl+C cassent votre session.',
        prompt: 'Quelle séquence standard permet de stabiliser ce reverse shell en un TTY pleinement interactif ?',
        options: [
          'Lancer python3 -c "import pty; pty.spawn(\'/bin/bash\')", passer en arrière-plan (Ctrl+Z), exécuter « stty raw -echo; fg » sur Kali puis définir TERM=xterm',
          'Redémarrer le serveur cible avec reboot',
          'Ouvrir un deuxième navigateur Firefox sur Kali',
          'Lancer echo $PATH dans le shell brut'
        ],
        correctIndex: 0,
        explanation:
          'La génération d’un pseudo-terminal via Python pty combinée à « stty raw -echo; fg » restitue l’interactivité complète (Ctrl+C sur la cible, éditeurs texte, sudo interactif, autocomplétion).'
      },
      {
        id: 'oscp-8',
        domain: 'Pivoting, Tunneling & Méthodologie OSCP',
        difficulty: 'Intermédiaire',
        prompt: 'Quelles règles officielles strictes encadrent l’examen pratique OSCP (PEN-200) d’OffSec ?',
        options: [
          'L’usage de Metasploit est illimité sur toutes les machines et aucun rapport écrit n’est exigé',
          'Obtenir au moins 70 points sur 100 en 23h45 (set Active Directory + machines standalone), soumettre les flags local.txt/proof.txt avec captures dans un rapport professionnel, et respecter l’interdiction des scanners d’exploitation automatisés (ex. sqlmap, Nessus) ainsi que la limite Metasploit',
          'L’examen est un QCM théorique de 90 minutes sans machine virtuelle',
          'Il suffit de compromettre une seule machine sur les 6 pour réussir'
        ],
        correctIndex: 1,
        explanation:
          'L’OSCP exige 70/100 points en 23h45 suivis de 24h pour livrer un rapport de pentest reproductible avec preuves (proof.txt + ipconfig/whoami). Les outils d’exploitation automatique (sqlmap, scanners commerciaux) sont strictement interdits et Metasploit est limité à une seule machine cible.'
      }
    ]
  },
  {
    id: 'ceh',
    code: '312-50 / CEH v13',
    title: 'CEH — Certified Ethical Hacker',
    provider: 'EC-Council',
    level: 'Intermédiaire · Ethical Hacking, Pentest',
    passingScorePercent: 70,
    examDurationMinutes: 240,
    description:
      'La certification internationale d’EC-Council couvrant les 5 phases du hacking éthique : reconnaissance OSINT, scanning réseau, énumération, exploitation système/web/sans-fil et évasion de défenses.',
    domains: [
      'Reconnaissance & Scanning',
      'Énumération & Analyse de Vulnérabilités',
      'Hacking Système, Réseau & Web',
      'Évasion IDS/Firewall & Sans-Fil'
    ],
    questions: [
      {
        id: 'ceh-1',
        domain: 'Reconnaissance & Scanning',
        difficulty: 'Fondamental',
        scenario: 'Lors d’une phase de reconnaissance passive (Footprinting), vous devez cartographier les sous-domaines, certificats TLS et adresses IP publiques d’une organisation cible sans envoyer le moindre paquet directement à ses serveurs.',
        prompt: 'Quelle combinaison d’actions respecte strictement le footprinting passif ?',
        options: [
          'Lancer un scan Nmap complet (-p- -A) sur la plage IP de l’entreprise',
          'Consulter les registres WHOIS, les logs Certificate Transparency (crt.sh), Shodan et des requêtes Google Dorks (site:, filetype:)',
          'Effectuer un brute-force de répertoires web avec Gobuster',
          'Envoyer des requêtes ICMP Echo (ping sweep) sur le sous-réseau DMZ'
        ],
        correctIndex: 1,
        explanation:
          'Le footprinting passif collecte des renseignements uniquement via des sources tierces (OSINT : WHOIS, crt.sh, Shodan, Google Dorks) sans toucher directement l’infrastructure cible.'
      },
      {
        id: 'ceh-2',
        domain: 'Reconnaissance & Scanning',
        difficulty: 'Intermédiaire',
        scenario: 'Un auditeur lance la commande « nmap -sS -Pn -p 22,80,443,445 10.10.20.15 » contre un serveur protégé par un pare-feu bloquant l’ICMP.',
        prompt: 'Comment fonctionne le scan TCP SYN (-sS) lorsqu’un port cible est ouvert ?',
        options: [
          'Nmap envoie un SYN, reçoit un SYN/ACK du serveur puis répond immédiatement par un RST afin de ne pas finaliser le 3-way handshake TCP',
          'Nmap complète intégralement la connexion TCP avec un ACK puis ferme avec FIN',
          'Nmap envoie uniquement des paquets UDP vides',
          'Nmap envoie un paquet avec tous les flags TCP désactivés (Null Scan)'
        ],
        correctIndex: 0,
        explanation:
          'Le scan -sS (Half-Open / SYN Stealth Scan) interrompt la poignée de main TCP par un paquet RST dès réception du SYN/ACK, le rendant plus rapide et moins susceptible d’être journalisé par les services applicatifs.'
      },
      {
        id: 'ceh-3',
        domain: 'Énumération & Analyse de Vulnérabilités',
        difficulty: 'Intermédiaire',
        scenario: 'Durant un test interne, vous détectez le port UDP 161 ouvert sur plusieurs commutateurs réseau et routeurs de cœur de réseau.',
        prompt: 'Quel protocole écoute sur ce port et quelle faille d’énumération critique recherche un Ethical Hacker en priorité ?',
        options: [
          'SMTP — relais de messagerie ouvert',
          'SNMP — utilisation de SNMPv1/v2c avec des chaînes de communauté par défaut (« public » / « private ») exposant toute la MIB (interfaces, routes, processus)',
          'NTP — dérive d’horloge Kerberos',
          'Syslog — lecture des fichiers locaux'
        ],
        correctIndex: 1,
        explanation:
          'SNMP écoute en UDP 161. En version v1/v2c avec des community strings faibles ou par défaut (public/private), des outils comme snmpwalk ou onesixtyone extraient la topologie réseau, les comptes et parfois modifient la configuration (SNMPv3 avec chiffrement/authentification est recommandé).'
      },
      {
        id: 'ceh-4',
        domain: 'Hacking Système, Réseau & Web',
        difficulty: 'Intermédiaire',
        scenario: 'Sur un LAN d’entreprise non segmenté, un attaquant diffuse en continu de fausses réponses ARP (Gratuitous ARP) associant sa propre adresse MAC à l’adresse IP de la passerelle par défaut.',
        prompt: 'Quelle attaque est en cours et quelle contre-mesure commutateur (Layer 2) l’empêche efficacement ?',
        options: [
          'DNS Cache Poisoning — activer DNSSEC',
          'ARP Spoofing / Poisoning (Man-in-the-Middle) — activer Dynamic ARP Inspection (DAI) couplé au DHCP Snooping sur les switches',
          'SYN Flood — augmenter la bande passante Internet',
          'SQL Injection — activer un WAF HTTP'
        ],
        correctIndex: 1,
        explanation:
          'L’ARP Spoofing redirige tout le trafic local vers la machine de l’attaquant (MitM). Sur les commutateurs managés, Dynamic ARP Inspection (DAI) valide les paquets ARP contre la table de liaison DHCP Snooping.'
      },
      {
        id: 'ceh-5',
        domain: 'Hacking Système, Réseau & Web',
        difficulty: 'Intermédiaire',
        scenario: 'Un utilisateur authentifié sur son portail bancaire visite un site malveillant dans un autre onglet. Ce site soumet silencieusement un formulaire POST vers la banque qui exécute un virement en profitant du cookie de session automatiquement envoyé par le navigateur.',
        prompt: 'De quelle attaque web s’agit-il et quelle protection dédiée bloque ce mécanisme ?',
        options: [
          'Cross-Site Request Forgery (CSRF) — implémenter des jetons anti-CSRF imprévisibles (Synchronizer Token) et l’attribut de cookie SameSite=Strict/Lax',
          'Directory Traversal — désactiver TLS 1.2',
          'Brute-Force — bloquer le port 22',
          'Buffer Overflow — activer l’ASLR sur le navigateur'
        ],
        correctIndex: 0,
        explanation:
          'Le CSRF force le navigateur de la victime à émettre une requête authentifiée non désirée. Les jetons anti-CSRF uniques par session/requête et l’attribut SameSite empêchent un site tiers de forger l’action.'
      },
      {
        id: 'ceh-6',
        domain: 'Hacking Système, Réseau & Web',
        difficulty: 'Avancé',
        scenario: 'Après compromission d’un poste Windows en administrateur local, l’attaquant extrait le hash NTLM du compte administrateur dans la mémoire du processus LSASS et s’authentifie directement en SMB sur d’autres serveurs sans jamais craquer le mot de passe.',
        prompt: 'Comment s’appelle cette technique de mouvement latéral et quel mécanisme Windows aide à protéger LSASS ?',
        options: [
          'Rainbow Table Attack — utiliser LM Hash',
          'Pass-the-Hash (PtH) — activer Windows Defender Credential Guard (VBS) et Protected Process Light (RunAsPPL)',
          'Bluejacking — désactiver le Bluetooth',
          'Clickjacking — ajouter l’en-tête X-Frame-Options'
        ],
        correctIndex: 1,
        explanation:
          'Pass-the-Hash réutilise directement le hash NTLM pour s’authentifier. Credential Guard isole les secrets NTLM/Kerberos dans un conteneur virtualisé (VBS) inaccessible même à un administrateur local.'
      },
      {
        id: 'ceh-7',
        domain: 'Évasion IDS/Firewall & Sans-Fil',
        difficulty: 'Intermédiaire',
        scenario: 'Lors d’un audit Wi-Fi WPA2-PSK (Personal), l’auditeur capture des trames de désauthentification suivies de 4 trames EAPOL échangées lors de la reconnexion d’un client légitime.',
        prompt: 'Quel est l’objectif exact de la capture de ce 4-Way Handshake WPA2 ?',
        options: [
          'Déchiffrer directement la clé en clair sans aucun calcul grâce à un bug de WEP',
          'Lancer une attaque par dictionnaire ou brute-force hors-ligne (aircrack-ng / Hashcat) sur la clé pré-partagée (PSK) à partir du MIC du 4-Way Handshake',
          'Prendre le contrôle physique du point d’accès sans mot de passe',
          'Injecter du code JavaScript dans les paquets Beacon'
        ],
        correctIndex: 1,
        explanation:
          'La désauthentification force un client à se reconnecter pour capturer le 4-Way Handshake EAPOL (ou un PMKID), permettant ensuite de tester des mots de passe hors-ligne pour retrouver la Pre-Shared Key (WPA3-SAE résiste à ce craquage hors-ligne).'
      },
      {
        id: 'ceh-8',
        domain: 'Évasion IDS/Firewall & Sans-Fil',
        difficulty: 'Avancé',
        scenario: 'Pour tester la capacité de détection d’un SOC face à une tentative d’évasion d’IDS réseau, un pentester utilise Nmap avec les options « -f -D RND:5 --source-port 53 ».',
        prompt: 'Que cherchent respectivement à accomplir ces trois options d’évasion ?',
        options: [
          'Chiffrer la session en AES-256, ouvrir un shell interactif et purger les logs',
          'Fragmenter les paquets IP (-f) pour perturber l’inspection d’en-têtes, noyer son IP réelle parmi 5 leurres aléatoires (-D RND:5) et usurper le port source DNS 53 pour contourner des règles pare-feu statiques permissives',
          'Effectuer une attaque DDoS par amplification DNS uniquement',
          'Désactiver l’antivirus Windows Defender à distance'
        ],
        correctIndex: 1,
        explanation:
          'La fragmentation IP (-f), les adresses leurres (-D / Decoys) et la manipulation du port source (--source-port 53 ou 80) sont des techniques classiques d’évasion IDS/Firewall évaluées au CEH pour vérifier le réassemblage des paquets et les règles stateful.'
      }
    ]
  },
  {
    id: 'cissp',
    code: 'CISSP (CAT)',
    title: 'CISSP — Certified Information Systems Security Professional',
    provider: 'ISC2',
    level: 'Expert · Management, Architecture & Gouvernance',
    passingScorePercent: 70,
    examDurationMinutes: 180,
    description:
      'La référence mondiale de niveau RSSI / Architecte Sécurité couvrant les 8 domaines du CBK ISC2 : gouvernance & gestion des risques, modèles de sécurité, architecture, IAM, opérations BCP/DRP et SDLC sécurisé.',
    domains: [
      'Sécurité & Gestion des Risques',
      'Architecture & Ingénierie de Sécurité',
      'IAM, Réseau & Opérations de Sécurité',
      'Développement Sécurisé & Conformité'
    ],
    questions: [
      {
        id: 'cissp-1',
        domain: 'Sécurité & Gestion des Risques',
        difficulty: 'Avancé',
        scenario: 'Un datacenter critique d’une valeur (AV) de 500 000 € présente un facteur d’exposition (EF) de 40 % face à un risque d’inondation estimé à une occurrence tous les 5 ans (ARO = 0,2). Un fournisseur propose une mesure de protection coûtant 55 000 € par an qui réduirait le risque à zéro.',
        prompt: 'Selon l’analyse quantitative des risques CISSP, quelle décision un RSSI doit-il recommander à la direction ?',
        options: [
          'Acheter immédiatement la mesure à 55 000 €/an car la sécurité n’a pas de prix',
          'Refuser la mesure telle quelle : la perte annuelle attendue (ALE = SLE × ARO = 200 000 € × 0,2) est de 40 000 €/an, soit inférieure au coût annuel du contrôle (55 000 €)',
          'Ignorer totalement le risque sans le documenter',
          'Calculer uniquement le RTO sans tenir compte du coût'
        ],
        correctIndex: 1,
        explanation:
          'En gestion quantitative des risques (CISSP), SLE = AV × EF = 500 000 × 0,4 = 200 000 €, et ALE = SLE × ARO = 200 000 × 0,2 = 40 000 €/an. Un contrôle ne doit jamais coûter plus cher que l’ALE qu’il protège (principe coût-bénéfice).'
      },
      {
        id: 'cissp-2',
        domain: 'Architecture & Ingénierie de Sécurité',
        difficulty: 'Avancé',
        scenario: 'Vous concevez un système classifié militaire où la confidentialité absolue prime : un utilisateur classé Secret ne doit jamais lire un document Top Secret, ni copier une information Secret dans un dossier Public.',
        prompt: 'Quel modèle formel de sécurité applique exactement ces deux règles (« No Read Up, No Write Down ») ?',
        options: [
          'Le modèle Biba (axé sur l’intégrité : No Read Down, No Write Up)',
          'Le modèle Bell-LaPadula (Simple Security Property + Star Property *-Property)',
          'Le modèle Clark-Wilson (séparation des tâches et transactions bien formées)',
          'Le modèle Brewer-Nash (Chinese Wall contre les conflits d’intérêts)'
        ],
        correctIndex: 1,
        explanation:
          'Bell-LaPadula protège strictement la confidentialité via la Simple Security Property (No Read Up) et la *-Property (No Write Down). À l’inverse, Biba protège l’intégrité.'
      },
      {
        id: 'cissp-3',
        domain: 'Sécurité & Gestion des Risques',
        difficulty: 'Intermédiaire',
        scenario: 'Lors d’un audit de gouvernance des données, un administrateur système (Data Custodian) décide unilatéralement de déclasser une base clients « Confidentielle » en « Interne » pour simplifier ses sauvegardes.',
        prompt: 'Pourquoi cette action viole-t-elle la séparation des rôles CISSP et qui détient réellement l’autorité de classification ?',
        options: [
          'Seul le Data Owner (propriétaire métier / cadre dirigeant) définit la classification et les règles de rétention ; le Data Custodian exécute techniquement les contrôles décidés',
          'Seul l’auditeur externe est autorisé à classifier les données',
          'L’administrateur système a raison car il gère les disques physiques',
          'Les utilisateurs finaux choisissent librement le niveau de classification'
        ],
        correctIndex: 0,
        explanation:
          'Dans la gouvernance CISSP, le Data Owner (responsable métier) assume la responsabilité légale, décide de la classification et des accès. Le Data Custodian (IT/Ops) applique les sauvegardes, le chiffrement et les permissions selon les directives du Data Owner.'
      },
      {
        id: 'cissp-4',
        domain: 'IAM, Réseau & Opérations de Sécurité',
        difficulty: 'Avancé',
        scenario: 'Un incendie se déclare dans la salle serveur principale qui héberge des bases financières critiques. Le plan de reprise d’activité (DRP) est déclenché alors que des techniciens se trouvent encore dans le bâtiment.',
        prompt: 'Quelle est la priorité absolue et non négociable dans tout plan BCP/DRP selon l’ISC2 ?',
        options: [
          'Sauvegarder immédiatement les bandes magnétiques avant d’évacuer',
          'Assurer la sécurité et l’évacuation des personnes (Life Safety) avant toute protection d’actifs informatiques',
          'Basculer le routage BGP vers le site de secours avant de déclencher l’alarme incendie',
          'Prévenir d’abord la presse et les réseaux sociaux'
        ],
        correctIndex: 1,
        explanation:
          'Règle d’or du CISSP : la sécurité humaine (Life Safety) prime systématiquement sur la disponibilité, l’intégrité, la confidentialité et la valeur financière des systèmes.'
      },
      {
        id: 'cissp-5',
        domain: 'IAM, Réseau & Opérations de Sécurité',
        difficulty: 'Intermédiaire',
        scenario: 'Une entreprise e-commerce ne peut tolérer plus de 15 minutes d’interruption (RTO) et quasi aucune perte de données (RPO proche de zéro) en cas de sinistre majeur sur son datacenter principal.',
        prompt: 'Quel type de site de secours (Recovery Site) correspond le mieux à cette exigence malgré son coût élevé ?',
        options: [
          'Cold Site (local vide équipé uniquement en électricité et climatisation)',
          'Warm Site (matériel prêt mais sans données synchronisées en temps réel)',
          'Hot Site (infrastructure complète identique avec réplication synchrone ou quasi-temps réel des données)',
          'Reciprocal Agreement (accord mutuel informel avec une autre PME)'
        ],
        correctIndex: 2,
        explanation:
          'Un Hot Site dispose du matériel, du réseau et des données synchronisées en continu, permettant un basculement en quelques minutes (RTO/RPO très faibles), contrairement aux Warm et Cold Sites.'
      },
      {
        id: 'cissp-6',
        domain: 'Architecture & Ingénierie de Sécurité',
        difficulty: 'Intermédiaire',
        scenario: 'Alice veut envoyer un contrat confidentiel à Bob en garantissant à la fois la confidentialité du contenu, son intégrité et la non-répudiation de l’expéditeur.',
        prompt: 'Quelle combinaison cryptographique asymétrique assure ces trois propriétés ?',
        options: [
          'Chiffrer le message avec la clé publique d’Alice et le signer avec la clé publique de Bob',
          'Signer le hash du message avec la clé privée d’Alice (intégrité + non-répudiation), puis chiffrer le tout avec la clé publique de Bob (confidentialité)',
          'Encoder le message en Base64 et le compresser en ZIP',
          'Chiffrer le message avec la clé privée d’Alice uniquement'
        ],
        correctIndex: 1,
        explanation:
          'La signature avec la clé privée d’Alice prouve l’origine et l’intégrité (vérifiable avec la clé publique d’Alice), tandis que le chiffrement avec la clé publique de Bob garantit que seul Bob pourra déchiffrer le contenu avec sa clé privée.'
      },
      {
        id: 'cissp-7',
        domain: 'Développement Sécurisé & Conformité',
        difficulty: 'Intermédiaire',
        scenario: 'Votre organisation constate que les vulnérabilités découvertes en production coûtent 30 fois plus cher à corriger que celles traitées en amont. Vous devez intégrer la sécurité dans le cycle de vie logiciel (SDLC).',
        prompt: 'Quelle démarche représente le mieux l’approche « Shift-Left » et la sécurité dès la conception (Security by Design) ?',
        options: [
          'Effectuer un seul pentest manuel la veille de la mise en production',
          'Intégrer les exigences de sécurité, le Threat Modeling (ex. STRIDE), l’analyse statique (SAST) et la revue de dépendances (SCA) dès les phases d’expression de besoins, de conception et de CI/CD',
          'Désactiver les tests unitaires pour livrer plus rapidement',
          'S’appuyer uniquement sur un WAF en production sans corriger le code source'
        ],
        correctIndex: 1,
        explanation:
          'L’approche Shift-Left du domaine 8 CISSP intègre la sécurité dès le recueil des exigences, la modélisation des menaces (STRIDE) et l’automatisation SAST/SCA dans la pipeline CI/CD.'
      },
      {
        id: 'cissp-8',
        domain: 'Développement Sécurisé & Conformité',
        difficulty: 'Avancé',
        scenario: 'Suite à un vol de propriété intellectuelle suspecté chez un employé interne, l’équipe SOC doit collecter les preuves numériques sur son poste en vue d’une éventuelle procédure judiciaire.',
        prompt: 'Quel principe forensique garantit que la preuve numérique reste recevable devant un tribunal ?',
        options: [
          'Copier les fichiers suspects sur une clé USB personnelle sans documenter les manipulations',
          'Maintenir une Chaîne de Possession (Chain of Custody) stricte, travailler sur une image bit-à-bit vérifiée par empreinte cryptographique (SHA-256) et respecter l’ordre de volatilité (RAM avant disque)',
          'Redémarrer immédiatement la machine pour nettoyer la mémoire vive',
          'Modifier les horodatages des fichiers pour les aligner sur le fuseau horaire local'
        ],
        correctIndex: 1,
        explanation:
          'La recevabilité légale d’une preuve repose sur son intégrité (hash cryptographique + bloqueur en écriture), l’ordre de volatilité (RFC 3227 : registres/RAM avant disques) et une Chain of Custody traçant chaque personne ayant manipulé la preuve.'
      }
    ]
  }
];
