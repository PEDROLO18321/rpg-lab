# Deploy na AWS

Como o Ficha Forge sai da Vercel + Neon (fase beta) e passa a rodar inteiro na AWS.
Tudo que a AWS precisa está versionado em [`deploy/aws/`](../deploy/aws/) e no
workflow [`.github/workflows/deploy-aws.yml`](../.github/workflows/deploy-aws.yml).

## Arquitetura

```
                 GitHub (push na master)
                        │  GitHub Actions: lint, tipos, testes
                        │  build das imagens → ECR
                        │  OIDC → papel rpg-lab-github-deploy (sem chave guardada)
                        ▼
  usuário ──HTTPS──► EC2 (Elastic IP)              VPC 10.20.0.0/16
                     ├─ Caddy  :80/:443  certificado Let's Encrypt automático
                     └─ app    :3000     Next.js standalone (Docker)
                            │  TLS verificado (CA da AWS)
                            ▼
                     RDS PostgreSQL 18   subnets privadas, sem acesso de fora
                     senha no Secrets Manager, backup automático, disco cifrado

  Parameter Store: AUTH_SECRET, EMAIL_*, AUTH_GOOGLE_*   CloudWatch Logs: /rpg-lab/app
```

| Peça | Serviço | Por quê |
|---|---|---|
| App | EC2 + Docker Compose | Next 16 roda sem adaptação; uma máquina barata, fácil de entender. App Runner fechou para clientes novos em 30/04/2026 e o Amplify não lista suporte oficial ao Next 16. |
| HTTPS | Caddy | Emite e renova o certificado sozinho. Sem domínio, usa `<ip>.sslip.io`. |
| Banco | RDS PostgreSQL | Gerenciado: backup, atualização de versão menor, criptografia. Fica numa subnet privada. |
| Segredos | Secrets Manager + Parameter Store | Nada de segredo no repositório, no user-data ou no GitHub. |
| Imagens | ECR | Imagem `app-<commit>` e `migrate-<commit>` por deploy. Guarda as 20 mais novas. |
| Deploy | GitHub Actions + SSM Run Command | Sem SSH aberto e sem chave de acesso: OIDC e comando enviado pela AWS. |
| Logs | CloudWatch Logs | Saída do app e do Caddy, guardada por 30 dias. |

Cada deploy faz, nesta ordem: monta os `.env` a partir dos segredos, baixa as
imagens, roda `prisma migrate deploy` e o seed (idempotente), troca o container
e espera `/api/health` responder. Se a versão nova não ficar saudável, volta
sozinho para a anterior. Se a migration falhar, o app antigo continua no ar.

## Custo

Os valores são estimativas: confira no [AWS Pricing Calculator](https://calculator.aws/).

- **Conta nova:** o plano gratuito da AWS cobre `t3.micro`, `db.t4g.micro`,
  20 GB de RDS e o IPv4 público. Veja o que vale para a sua conta em
  *Billing → Free Tier*.
- **Fora do gratuito, em São Paulo (`sa-east-1`):** cerca de US$ 40–50/mês. Em
  `us-east-1` sai por uns US$ 30, com mais latência para quem joga do Brasil.
  O RDS é a maior parte do valor.
- **Primeiro passo obrigatório:** em *Billing → Budgets*, crie um orçamento com
  o modelo **Zero spend budget**. Ele manda um e-mail no primeiro centavo cobrado.

## Passo a passo

Tudo é feito no navegador, no console da AWS e no GitHub. Os comandos rodam no
**CloudShell** (ícone `>_` no topo do console da AWS), que já vem com a AWS CLI.
Escolha a região **São Paulo (sa-east-1)** no canto superior direito antes de começar.

### 1. Criar a infraestrutura (uma vez)

1. Abra **CloudFormation → Create stack → With new resources**.
2. Escolha **Upload a template file** e envie `deploy/aws/cloudformation.yml`.
3. No nome da stack, digite **`rpg-lab`**. O workflow procura exatamente esse nome.
4. Parâmetros:
   - `GitHubRepo`: `PEDROLO18321/rpg-lab`.
   - `DomainName`: deixe vazio para usar `sslip.io`.
   - Mantenha os outros valores padrão.
5. Marque *I acknowledge that AWS CloudFormation might create IAM resources with
   custom names* e crie a stack.
6. Espere o status **CREATE_COMPLETE**. Leva uns 15 minutos, quase tudo é o RDS.
7. Na aba **Outputs**, anote `SiteUrl` e `GitHubDeployRoleArn`.

> Se a criação falhar em `GitHubOidcProvider` com "already exists", a conta já
> tem esse provedor. Apague a stack que falhou e crie de novo com
> `CreateGitHubOidcProvider = false`.

### 2. Cadastrar os segredos do app

No CloudShell, crie o `AUTH_SECRET` (o valor é gerado na hora e não aparece na tela):

```bash
aws ssm put-parameter --name /rpg-lab/prod/AUTH_SECRET --type SecureString \
  --value "$(openssl rand -base64 32)"
```

Um `AUTH_SECRET` novo desconecta quem estava logado na versão beta. Se quiser
manter as sessões, use o mesmo valor da Vercel, cadastrado pelo console (veja abaixo).

**Opcionais.** Cadastre pelo console, em **Systems Manager → Parameter Store →
Create parameter**, tipo **SecureString**. Assim a senha não passa pela linha de comando.

| Nome | Valor |
|---|---|
| `/rpg-lab/prod/EMAIL_USER` | Gmail que envia o código de confirmação |
| `/rpg-lab/prod/EMAIL_PASSWORD` | senha de app do Google |
| `/rpg-lab/prod/AUTH_GOOGLE_ID` | login com Google (opcional) |
| `/rpg-lab/prod/AUTH_GOOGLE_SECRET` | login com Google (opcional) |

Cada parâmetro em `/rpg-lab/prod/` vira uma variável de ambiente do app com o
mesmo nome. Se usar o login com Google, cadastre no Google Cloud o redirect
`<SiteUrl>/api/auth/callback/google`.

### 3. Ligar o deploy no GitHub

1. No repositório, abra **Settings → Secrets and variables → Actions → aba Variables**.
2. Crie duas variáveis. São variáveis, não secrets, porque nenhuma é segredo:
   - `AWS_DEPLOY_ROLE_ARN`: o valor de `GitHubDeployRoleArn`.
   - `AWS_REGION`: `sa-east-1`.
3. Abra **Actions → CI e deploy AWS → Run workflow**.

O primeiro deploy demora uns 10 minutos e cria as tabelas no RDS ainda vazio.
Ao terminar, `SiteUrl` abre o site com HTTPS. Daqui em diante, todo push na
`master` faz deploy sozinho.

### 4. Trazer os dados do Neon (uma vez)

1. Abra **EC2 → Instances → rpg-lab → Connect → Session Manager → Connect**.
   Abre um terminal na máquina, sem SSH.
2. Rode:

   ```bash
   sudo /opt/rpg-lab/migrar-neon.sh
   ```

3. Cole a URL do Neon quando ele pedir. Pegue em *Neon → Connect*, com **Connection
   pooling desligado**: o host não pode ter `-pooler`. O que você cola não aparece na tela.
4. O RDS já tem as tabelas do primeiro deploy, então o script avisa e pede `APAGAR`.
   Ele apaga só o RDS e copia tudo do Neon. **O Neon não é alterado.**
5. No fim, ele compara as contagens de `User`, `Character`, `Campaign` e
   `_prisma_migrations` nos dois bancos.

O app fica parado só durante a cópia.

### 5. Desligar a versão beta

Antes de desligar, confira no site da AWS: login, uma ficha e uma campanha.

1. **Vercel:** *Project → Settings → Git → Disconnect*. Isso para os deploys
   automáticos. Depois, apague o projeto se quiser.
2. **Neon:** guarde por umas semanas como cópia de segurança, depois apague o projeto.

## Domínio próprio (opcional)

1. No registrador do domínio, crie um registro **A** apontando para o `PublicIp`
   da stack.
2. Em **CloudFormation → rpg-lab → Update → Use current template**, preencha `DomainName`.
3. Rode o workflow de novo.

O Caddy emite o certificado do domínio novo sozinho.

## Operação

| Tarefa | Como |
|---|---|
| Ver logs | **CloudWatch → Log groups → `/rpg-lab/app`** (fluxos `app` e `caddy`) |
| Voltar uma versão | **Actions**: abra o run do commit bom e use *Re-run all jobs* |
| Estado da máquina | Session Manager: `cd /opt/rpg-lab && sudo docker compose --env-file compose.env ps` |
| Atualizar o sistema | Session Manager: `sudo dnf upgrade -y && sudo reboot` (o site volta sozinho) |
| Backup do banco | Automático no RDS. Snapshot manual em *RDS → rpg-lab → Actions → Take snapshot* |
| Trocar segredo | Edite o parâmetro no Parameter Store e rode o workflow de novo |

## Desmontar tudo

1. Em **RDS → rpg-lab → Modify**, desmarque *Deletion protection*.
2. Apague a stack `rpg-lab`.

Fica um snapshot final do banco, que tem custo de armazenamento. Apague em
*RDS → Snapshots* quando não precisar mais.

## Problemas comuns

- **O site não abre logo após o primeiro deploy.** O certificado HTTPS leva até
  um minuto. Veja o log `caddy` no CloudWatch.
- **O deploy falha com `falta o parâmetro .../AUTH_SECRET`.** Falta o passo 2.
- **O deploy falha com `AccessDenied` no `configure-aws-credentials`.** A variável
  `AWS_DEPLOY_ROLE_ARN` está errada, ou o push não veio da branch `master`.
- **Aparece `P1001` no log do deploy.** O RDS ainda não terminou de subir, ou o
  security group mudou. Confira se o status do RDS é *Available*.
- **O certificado falha por limite do Let's Encrypt.** O `sslip.io` é compartilhado
  com outros sites. Use um domínio próprio (veja a seção acima).
