// Sources: read-only keith-portfolio index, project pages, homelab write-up, and Keith's background.
export const projects = [
  { title: 'ByteGeist Support Lab', category: 'AWS / TROUBLESHOOTING', description: 'Interactive support incidents, a simulated terminal, and an Amazon Bedrock coaching assistant.', principle: 'AI teaches. Code grades.', problem: 'Help-desk practice needs evidence and reasoning, not just a correct-looking answer.', approach: 'React presents tickets, command output, and diagnosis. Coaching provides progressive hints while deterministic code controls scenario state and grading.', outcome: 'A training workflow covering DNS, permissions, IAM, Linux services, and application availability. These are simulated incidents, not claims of production repairs.', stack: 'React · AWS · Amazon Bedrock', url: 'https://casko.dev/projects/bytegeist-support-lab.html', live: 'https://supportlab.casko.dev/' },
  { title: 'Cloud Study Tracker', category: 'SERVERLESS / WEB APP', description: 'A multi-user study app with public demo topics and authenticated private records.', principle: 'Useful public demo. Private user data.', problem: 'A portfolio demo should be useful without giving anonymous users access to private records or write operations.', approach: 'Cognito signs users in. API Gateway and Lambda use the verified Cognito subject for record ownership; DynamoDB stores topics. Private mutations check ownership.', outcome: 'Separate public reads and authenticated create/update/delete workflows demonstrate serverless architecture and per-record authorization.', stack: 'Amplify · Cognito · API Gateway · Lambda · DynamoDB', url: 'https://casko.dev/projects/cloud-study-tracker.html', live: 'https://tracker.casko.dev/' },
  { title: 'ByteGeist Infrastructure Lab', category: 'INFRASTRUCTURE / OPERATIONS', description: 'A self-hosted Ubuntu and Docker environment with HTTPS routing, identity, monitoring, logging, and CI/CD.', principle: 'Run it. Watch it. Document the recovery.', problem: 'Hosting real services means handling DNS, certificates, routing, authentication, monitoring, and recovery, not just starting containers.', approach: 'Nginx Proxy Manager handles HTTPS and routing. Authentik protects internal apps. Prometheus, Grafana, Loki, and Alloy collect metrics and logs. Gitea and Woodpecker run source-controlled deployments.', outcome: 'A public control plane shows sanitized live telemetry, service inventory, and recovery documentation. The same Woodpecker pipeline builds and deploys this site. It is a personal lab, not an employer production environment.', stack: 'Ubuntu · Docker · Prometheus · Grafana · Loki · Woodpecker', url: 'https://casko.dev/projects/bytegeist-infrastructure.html', live: 'https://bytegeist.casko.dev/' },
  { title: 'Windows Server Homelab', category: 'SYSTEMS / NETWORKING', description: 'Directory services, DNS, file shares, permissions, and documented troubleshooting.', principle: 'Prove the fix with a repeatable check.', problem: 'A working lab needs healthy directory, DNS, time, and trust relationships, not just machines that boot.', approach: 'Investigate domain services and file access with PowerShell. Document time synchronization corrections, DNS configuration correction, and client secure-channel validation.', outcome: 'A published lab write-up records verification output, fixes, and the reasoning behind them. Lab outcomes are kept distinct from production experience.', stack: 'Windows Server · Active Directory · DNS · PowerShell', url: 'https://casko.dev/homelab.html', live: 'https://casko.dev/homelab.html#validation' },
] as const
export const skills = ['React & TypeScript', 'HTML & CSS', 'Git', 'Windows Server', 'Active Directory', 'PowerShell', 'Linux Administration', 'Docker', 'AWS', 'Network Troubleshooting']
export const credentials = [
  { name: 'AWS Certified Cloud Practitioner', url: 'https://www.credly.com/badges/c4e4c5b4-0645-47b4-89fc-4624a8db3aa9/public_url' },
  { name: 'Google IT Support Professional Certificate', url: 'https://www.credly.com/badges/be8c0167-dc6c-403f-a498-ba4320a8fc6d/public_url' },
  { name: 'WGU Certificate: Front-End Developer', url: 'https://badges.parchment.com/public/assertions/J6-al6URSYq8tsitUvT0Dw' },
] as const
export const links = {
  resume: 'https://casko.dev/assets/resume/Keith_Casko_IT_Cloud_Resume.pdf',
  recruiter: 'https://casko.dev/recruiter.html',
  email: 'mailto:keith@casko.dev',
  emailAddress: 'keith@casko.dev',
  github: 'https://github.com/kcasko',
  linkedin: 'https://www.linkedin.com/in/keith-casko/',
  source: 'https://github.com/kcasko/bytegeist-os-2000',
} as const
// The certificate files in public/awards are byte-identical copies of the
// immutable v1.0.0-hackathon release asset (sha256 f51d80f9...4a1a).
export const award = {
  competition: 'AWS Student Builder Challenge 2026',
  placement: '5th place',
  certificate: '/awards/aws-student-builder-2026-winner-certificate.pdf',
  certificatePreview: '/awards/aws-student-builder-2026-winner-certificate.webp',
  certificateAlt: 'AWS Builder Center certificate: Hackathon Winner, AWS Student Builder Challenge 2026, presented to Keith Casko for the project ByteGeist OS 2000: Retro Portfolio on AWS Amplify.',
  release: 'https://github.com/kcasko/bytegeist-os-2000/releases/tag/v1.0.0-hackathon',
  competitionEdition: 'https://main.d17okimdsll7tw.amplifyapp.com/',
  hosting: 'Originally developed and deployed on AWS Amplify for the AWS Student Builder Challenge 2026, where it earned fifth place. The production edition is self-hosted using Docker, Nginx, Gitea, and Woodpecker CI/CD.',
} as const
