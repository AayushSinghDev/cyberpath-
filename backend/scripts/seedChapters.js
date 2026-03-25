require('dotenv').config({ path: '../.env' });
const db = require('../db');

const CHAPTERS = [
  {
    phase_number: 1, phase_label: 'Phase 1 — Foundation',
    title: 'Networking Basics', icon: '🌐', estimated_time: '45 min', order_index: 1, xp_reward: 100,
    intro: 'Har hacking attack ek network ke through hota hai. Agar networking solid nahi hai toh cybersecurity samajh nahi aayegi. Yeh chapter tera base banayega.',
    content: [
      {
        heading: 'Internet Kaam Kaise Karta Hai?',
        content: '<p>Jab tum apne phone pe Instagram open karte ho, actually kya hota hai? Ek second se bhi kam mein lakho steps hote hain. Data chhote chhote <strong>packets</strong> mein todaa jaata hai, har packet alag route le sakta hai aur destination pe sab jod diye jaate hain.</p>',
        analogy: { label: 'Real Life Example', text: 'Socho ek dost ko letter bhej rahe ho. Envelope pe address likha, post office ne receive kiya, alag alag post offices ke through gaya, finally dost ke ghar pahuncha. Internet mein bhi exactly yahi hota hai — bas speed bahut zyada hai!' },
        points: ['Tera phone ya computer = Source (sender)', 'Server = Destination (receiver)', 'Routers = Beech ke post offices', 'Packets = Chhote chhote data chunks']
      },
      {
        heading: 'IP Address — Tera Digital Address',
        content: '<p>Jaise har ghar ka ek unique address hota hai, internet pe har device ka ek unique <strong>IP address</strong> hota hai.</p>',
        analogy: { label: 'Analogy', text: 'IP Address = Tera ghar ka address. Bina address ke koi letter nahi pahunch sakta — bina IP ke koi data nahi pahunch sakta.' },
        code: '# Apna IP dekho (Kali Linux mein)\nip addr show\nifconfig\n\n# Public IP janno\ncurl ifconfig.me',
        points: ['IPv4: 4 numbers, like 192.168.1.1 — aaj bhi sabse zyada use', 'Private IP: Local network ka (192.168.x.x) — sirf ghar ke andar', 'Public IP: Internet pe visible — teri real identity online'],
        hacking: '<p style="font-size:14px;color:var(--text-secondary);padding:12px;background:var(--red-light);border-radius:8px;border-left:3px solid #E24B4A;"><strong style="color:#A32D2D;">Hacking Angle:</strong> IP Address se attacker teri location, ISP aur OS fingerprint kar sakta hai. Isliye VPN/proxy use hote hain — IP chhupane ke liye.</p>'
      },
      {
        heading: 'Ports — Ghar Ke Darwaze',
        content: '<p>IP address tera ghar hai, aur <strong>ports</strong> us ghar ke alag alag darwaze hain. Har service ek specific port pe sunta hai.</p>',
        analogy: { label: 'Analogy', text: 'Hospital mein entry gate se andar jaate ho. Fir OPD alag floor, emergency alag, pharmacy alag. IP = Hospital ka address, Port = Alag department.' },
        table: [
          ['Port', 'Service', 'Kya karta hai', 'Risk'],
          ['22', 'SSH', 'Remote login', 'Brute force'],
          ['80', 'HTTP', 'Web traffic', 'Sniffing easy'],
          ['443', 'HTTPS', 'Secure web', 'SSL stripping'],
          ['21', 'FTP', 'File transfer', 'Credentials plaintext'],
          ['3306', 'MySQL', 'Database', 'SQL injection'],
        ]
      },
      {
        heading: 'OSI Model — Network Ka Blueprint',
        content: '<p>OSI model batata hai ki data kaise ek device se doosre tak jaata hai. 7 layers hain, har layer ka alag kaam hai. Har cybersecurity attack kisi specific layer pe hota hai.</p>',
        points: [
          'Layer 7 — Application: HTTP, DNS, FTP. Most web attacks yahan (SQLi, XSS)',
          'Layer 4 — Transport: TCP/UDP. SYN flood, port scanning',
          'Layer 3 — Network: IP routing. IP spoofing, MITM',
          'Layer 2 — Data Link: MAC addresses. ARP poisoning'
        ]
      }
    ],
    mcqs: [
      { q: 'Ek IP address kya hota hai?', opts: ['Network ka naam', 'Device ka unique digital address internet pe', 'Password hota hai', 'Router ka brand name'], correct: 1, exp: 'IP (Internet Protocol) address ek unique number hota hai jo har device ko identify karta hai network mein. Jaise ghar ka address.' },
      { q: 'Port 22 kis service ke liye use hota hai?', opts: ['HTTP web browsing', 'FTP file transfer', 'SSH remote login', 'DNS'], correct: 2, exp: 'Port 22 = SSH (Secure Shell). Remote login ke liye use hota hai. Hackers brute force karte hain weak passwords dhundne ke liye.' },
      { q: 'OSI model mein web attacks (SQL injection, XSS) kaunsi layer pe hote hain?', opts: ['Layer 1 (Physical)', 'Layer 4 (Transport)', 'Layer 3 (Network)', 'Layer 7 (Application)'], correct: 3, exp: 'Layer 7 Application layer pe HTTP, DNS chalte hain. Isliye SQL injection, XSS jaise web attacks yahan hote hain.' },
      { q: 'SYN Flood attack kya hota hai?', opts: ['Server pe physically attack', 'Bahut saare SYN packets bhejke server resources exhaust karna', 'Password guess karna', 'Virus install karna'], correct: 1, exp: 'SYN Flood ek DDoS attack hai. Attacker fake SYN requests bhejta hai, ACK kabhi nahi aata — server ka memory full ho jaata hai.' },
      { q: 'TCP aur UDP mein main fark kya hai?', opts: ['Dono same hain', 'TCP reliable delivery karta hai, UDP nahi', 'UDP zyada secure hai', 'TCP sirf web ke liye hai'], correct: 1, exp: 'TCP guaranteed delivery karta hai. UDP fast hai but no guarantee. Video calls mein UDP use hota hai kyunki speed zyada important hai.' }
    ],
    exercises: [
      { title: 'Exercise 1: Apna Network Scan Karo', desc: 'Kali Linux mein yeh commands run karo aur output note karo.', steps: ['Terminal open karo', 'ip addr show — apna IP address note karo', 'ip route show — default gateway (router IP) note karo', 'nmap localhost — apne khud ke ports dekho'], cmd: 'ip addr show\nip route show\nnmap localhost' },
      { title: 'Exercise 2: Ports Explore Karo', desc: 'Common ports aur unki services manually check karo.', steps: ['ss -tulnp — sab open ports dekho', 'nmap -sV 192.168.1.1 — apne router ko scan karo (safe hai)', 'Output mein kaunse ports open hain? Note karo'], cmd: 'ss -tulnp\nnmap -sV 192.168.1.1' },
      { title: 'Exercise 3: Wireshark Packet Capture', desc: 'Live network traffic dekho — yahi actual hackers karte hain (unke network pe).', steps: ['Wireshark open karo (Applications > Sniffing)', 'eth0 ya wlan0 interface select karo', 'Capture start karo', 'Browser mein http://example.com kholo', 'Wireshark mein http filter lagao', 'Ek packet pe double click — TCP, IP headers dekho'] }
    ]
  },
  {
    phase_number: 1, phase_label: 'Phase 1 — Foundation',
    title: 'Linux for Hackers', icon: '🐧', estimated_time: '50 min', order_index: 2, xp_reward: 100,
    intro: 'Cybersecurity ka 90% kaam Linux pe hota hai. Kali Linux already tera default tool hai. Chalo Linux commands master karte hain — yeh wahi commands hain jo real hackers daily use karte hain.',
    content: [
      {
        heading: 'File System Navigation',
        content: '<p>Linux mein sab kuch ek file hai — even hardware! Directory structure samajhna must hai.</p>',
        code: '# Kahan ho abhi?\npwd\n\n# Sab files/folders dekho\nls -la\n\n# Move around karo\ncd /home\ncd ..\ncd ~\n\n# Important folders\n/etc        # Configuration files\n/var/log    # System logs\n/tmp        # Temporary files\n/root       # Root user',
        hacking: '<p style="font-size:14px;color:var(--text-secondary);padding:12px;background:var(--red-light);border-radius:8px;border-left:3px solid #E24B4A;"><strong style="color:#A32D2D;">Hacking Angle:</strong> /var/log mein system ke saare logs hote hain. Attacker compromise ke baad logs delete karta hai tracks cover karne ke liye.</p>'
      },
      {
        heading: 'Permissions — Linux Ka Security System',
        content: '<p>Linux mein har file ka permission system hai. Privilege escalation attacks isi pe based hain!</p>',
        code: '# Permissions dekho\nls -la\n# -rwxr-xr-- 1 root users file.txt\n\n# Permissions change karo\nchmod 755 script.sh    # Execute permission\nchmod 600 private.key  # Sirf owner read kare\n\n# SUID files dhundo (privilege escalation!)\nfind / -perm -4000 2>/dev/null',
        analogy: { label: 'SUID Bit Danger', text: 'SUID bit ka matlab hai ki file chalane wale user ke nahi, file ke owner ke permissions se chalti hai. Agar root-owned SUID file hai toh normal user bhi root level execute kar sakta hai!' }
      },
      {
        heading: 'Grep, Pipe, Redirect — Power Trio',
        content: '<p>Yeh teen concepts Linux ko truly powerful banate hain. Hackers in sab ka daily use karte hain.</p>',
        code: '# Grep — text search\ngrep "password" /etc/passwd\ngrep -r "admin" /var/www/\n\n# Pipe — output chain karo\ncat /etc/passwd | grep "root"\nnmap -sn 192.168.1.0/24 | grep "up"\n\n# Find — files dhundo\nfind / -name "*.conf" 2>/dev/null\nfind / -user root -perm -4000 2>/dev/null\n\n# Redirect — save karo\nnmap 192.168.1.1 > scan.txt'
      }
    ],
    mcqs: [
      { q: 'Linux mein current directory kaunsi command se dekhi jaati hai?', opts: ['cd', 'ls', 'pwd', 'dir'], correct: 2, exp: 'pwd (Print Working Directory) current location dikhata hai.' },
      { q: '/var/log folder mein kya hota hai?', opts: ['User passwords', 'System logs', 'Program files', 'Temporary files'], correct: 1, exp: '/var/log mein system ke saare log files hote hain — login attempts, errors, activity. Attackers yahan se logs delete karte hain.' },
      { q: 'chmod 600 private.key ka kya matlab hai?', opts: ['Sirf owner read/write kar sakta hai', 'Sabko read access', 'File delete ho jaati hai', 'Execute permission milti hai'], correct: 0, exp: '600 = rw-------. Sirf file owner read aur write kar sakta hai. Private keys ke liye yeh permission honi chahiye.' },
      { q: 'SUID bit hackers ke liye kyun important hai?', opts: ['Files hide karne ke liye', 'Kyunki woh file root permissions se chalti hai', 'Network scan ke liye', 'Password cracking ke liye'], correct: 1, exp: 'SUID bit ka matlab file ke owner ke permissions se chalti hai. Root-owned SUID file = normal user bhi root level execute kar sakta hai.' },
      { q: 'Pipe (|) operator kya karta hai?', opts: ['Files delete karta hai', 'Ek command ka output doosri ko deta hai', 'Network connect karta hai', 'Password change karta hai'], correct: 1, exp: 'Pipe ek command ka output next command ka input bana deta hai. cat file.txt | grep "password" — pehle read, phir filter.' }
    ],
    exercises: [
      { title: 'Exercise 1: File System Explore Karo', desc: 'Linux directory structure manually explore karo.', steps: ['ls /etc — configuration files dekho', 'ls /var/log — log files list karo', 'cat /etc/passwd — user list dekho', 'cat /etc/os-release — OS info'], cmd: 'ls /etc | head -20\nls /var/log\ncat /etc/passwd\ncat /etc/os-release' },
      { title: 'Exercise 2: Permissions Practice', desc: 'Files banao aur permissions set karo.', steps: ['touch test.sh — script file banao', 'ls -la test.sh — permissions dekho', 'chmod 755 test.sh — execute permission do', 'ls -la test.sh — fir dekho', 'chmod 600 test.sh — restrict karo'], cmd: 'touch test.sh\nls -la test.sh\nchmod 755 test.sh\nls -la test.sh\nchmod 600 test.sh\nls -la test.sh' },
      { title: 'Exercise 3: SUID Files Dhundo', desc: 'Real system pe SUID files identify karo — privilege escalation ka first step.', steps: ['find / -perm -4000 2>/dev/null — sab SUID files', '/usr/bin/passwd dhundo (legitimate SUID)', 'GTFOBins.github.io check karo — kaunsi exploitable hain'], cmd: 'find / -perm -4000 2>/dev/null\nfind /usr/bin -perm -4000 2>/dev/null' }
    ]
  },
  {
    phase_number: 1, phase_label: 'Phase 1 — Foundation',
    title: 'Python for Hacking', icon: '🐍', estimated_time: '40 min', order_index: 3, xp_reward: 100,
    intro: 'Python cybersecurity ka Swiss army knife hai. Tools banane se leke automation tak — Python aana must hai.',
    content: [
      {
        heading: 'Python Se Port Scanner Banana',
        content: '<p>Real hackers python scripts likhte hain custom tools ke liye. Chalo apna khud ka port scanner banate hain.</p>',
        code: 'import socket\n\ndef scan_port(host, port):\n    sock = socket.socket()\n    sock.settimeout(1)\n    result = sock.connect_ex((host, port))\n    sock.close()\n    return result == 0  # 0 = open!\n\nhost = "localhost"\nfor port in [21, 22, 80, 443, 3306, 8080]:\n    if scan_port(host, port):\n        print(f"Port {port} — OPEN")\n    else:\n        print(f"Port {port} — closed")',
        analogy: { label: 'Simple Explanation', text: 'socket.connect_ex() ek door knock hai. 0 return aaya = darwaza khula (port open). Kuch aur = darwaza band.' }
      },
      {
        heading: 'HTTP Headers Analysis',
        content: '<p>Websites ke headers mein server information leak hoti hai. Python se analyze karo.</p>',
        code: 'import requests\n\nresp = requests.get("http://example.com")\nprint("Server:", resp.headers.get("Server"))\nprint("Status:", resp.status_code)\n\nfor key, val in resp.headers.items():\n    print(f"{key}: {val}")',
        hacking: '<p style="font-size:14px;color:var(--text-secondary);padding:12px;background:var(--red-light);border-radius:8px;border-left:3px solid #E24B4A;"><strong style="color:#A32D2D;">Hacking Angle:</strong> Server headers mein OS version, web server version, framework version leak hota hai. Attacker isse pata lagata hai kaunse exploits apply ho sakti hain!</p>'
      }
    ],
    mcqs: [
      { q: 'socket.connect_ex() 0 return kare toh kya matlab?', opts: ['Error aayi', 'Port band hai', 'Port open hai', 'Firewall block kar raha hai'], correct: 2, exp: 'connect_ex() 0 return karta hai jab connection successful hota hai — port open hai.' },
      { q: 'HTTP response headers mein hackers ko kya useful milta hai?', opts: ['User passwords', 'Server OS aur software version', 'Database contents', 'Private keys'], correct: 1, exp: 'Server: Apache/2.4.50, X-Powered-By: PHP/7.4 jaise info leak hoti hai. Attacker isse exploits dhundhta hai.' },
      { q: 'Python mein network connections ke liye kaunsa module?', opts: ['os', 'socket', 'requests', 'subprocess'], correct: 1, exp: 'socket module Python ka built-in networking module hai. Low-level TCP/UDP connections ke liye use hota hai.' },
      { q: 'requests.get() kya return karta hai?', opts: ['String', 'Response object', 'Dictionary', 'Integer'], correct: 1, exp: 'requests.get() ek Response object return karta hai jisme status_code, headers, text sab hota hai.' }
    ],
    exercises: [
      { title: 'Exercise 1: Port Scanner Banao', desc: 'Khud ka simple port scanner Python mein likho aur run karo.', steps: ['nano scanner.py — file banao', 'Upar diya gaya code copy karo', 'python3 scanner.py — run karo', 'Range badlo: range(1, 1025) karo'], cmd: '# port_scanner.py\nimport socket\nfor port in range(1, 1025):\n    s = socket.socket()\n    s.settimeout(0.5)\n    if s.connect_ex(("localhost", port)) == 0:\n        print(f"Port {port} OPEN")\n    s.close()' },
      { title: 'Exercise 2: Headers Analyze Karo', desc: 'Different websites ke headers compare karo.', steps: ['python3 script run karo', 'httpbin.org, example.com check karo', 'Kaunsi sites zyada info leak karti hain?'], cmd: 'import requests\nfor url in ["http://httpbin.org","http://example.com"]:\n    r = requests.get(url)\n    print(url, r.headers.get("Server","N/A"))' }
    ]
  }
];

async function seed() {
  const conn = await db.getConnection();
  try {
    console.log('Seeding chapters...');
    for (const ch of CHAPTERS) {
      const [existing] = await conn.execute('SELECT id FROM chapters WHERE order_index = ? AND phase_number = ?', [ch.order_index, ch.phase_number]);
      if (existing.length) {
        await conn.execute(
          'UPDATE chapters SET title=?, icon=?, estimated_time=?, intro=?, content_json=?, mcq_json=?, exercises_json=?, xp_reward=?, phase_label=? WHERE order_index=? AND phase_number=?',
          [ch.title, ch.icon, ch.estimated_time, ch.intro, JSON.stringify(ch.content), JSON.stringify(ch.mcqs), JSON.stringify(ch.exercises), ch.xp_reward, ch.phase_label, ch.order_index, ch.phase_number]
        );
        console.log(`  Updated: ${ch.title}`);
      } else {
        await conn.execute(
          'INSERT INTO chapters (phase_number, phase_label, title, icon, estimated_time, intro, content_json, mcq_json, exercises_json, order_index, xp_reward) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
          [ch.phase_number, ch.phase_label, ch.title, ch.icon, ch.estimated_time, ch.intro, JSON.stringify(ch.content), JSON.stringify(ch.mcqs), JSON.stringify(ch.exercises), ch.order_index, ch.xp_reward]
        );
        console.log(`  Inserted: ${ch.title}`);
      }
    }
    console.log(`\nDone! ${CHAPTERS.length} chapters seeded.`);
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    conn.release();
    process.exit(0);
  }
}

seed();
