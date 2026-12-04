# Império Refrigeração

Site de assistência técnica em refrigeração, com serviços, solicitação de orçamento e formulário de contato. O site institucional da **Império Refrigeração**, negócio localizado em Capoeiruçu, Bahia, apresenta serviços de instalação, manutenção, higienização e diagnóstico de ar-condicionado e outros equipamentos de refrigeração.

## Site publicado

https://imperio-refrigeracao-cd46f.web.app/

## Tecnologias

- HTML5 semântico
- CSS3 (Grid, Flexbox e layout responsivo)
- JavaScript nativo com módulos ES, sem framework ou etapa de build
- Firebase Firestore para armazenar os formulários
- Firebase Hosting para publicar o site
- Firebase JavaScript SDK modular, carregado pela CDN oficial

## Executar localmente

Os módulos JavaScript e os formulários precisam ser servidos por um servidor local. Não abra `index.html` com duplo clique para testar esses recursos.

1. Se ainda não existir, crie o arquivo local de configuração do Firebase a partir do modelo:

   ```powershell
   Copy-Item firebase-config.example.js firebase-config.js
   ```

2. Preencha `firebase-config.js` com a configuração do app Web do seu projeto Firebase. Esse arquivo é local e está no `.gitignore`.
3. No PowerShell, na pasta do projeto, inicie o servidor:

   ```powershell
   py -m http.server 5500
   ```

   Se `py` não estiver disponível, tente:

   ```powershell
   python -m http.server 5500
   ```

4. Acesse <http://localhost:5500>.

Também é possível usar a extensão Live Server do VS Code.

## Onde configurar o site

- Dados públicos da empresa (telefone, WhatsApp, e-mail, endereço e horário): `site-config.js`.
- Configuração do app Firebase: `firebase-config.js`, criada localmente a partir de `firebase-config.example.js`.
- Página e conteúdo: `index.html`.
- Estilos: `style.css`.
- Ilustrações: `hero.svg` e `sobre.svg`, na pasta principal.

## Uso do banco de dados

Os formulários enviam dados ao **Cloud Firestore** usando o SDK modular do Firebase:

- O formulário de orçamento cria documentos na coleção `solicitacoes_orcamento`, com nome, telefone, e-mail, equipamento, serviço, cidade, descrição e data de criação.
- O formulário de contato cria documentos na coleção `mensagens_contato`, com nome, e-mail, telefone, assunto, mensagem e data de criação.
- A data de criação é preenchida com `serverTimestamp()` do Firebase.
- As coleções são criadas automaticamente pelo Firestore no primeiro envio; não é necessário criá-las manualmente.
- O proprietário consulta os envios em **Firebase Console → Firestore Database → Dados**.

As regras em `firestore.rules` permitem que visitantes criem documentos válidos nessas duas coleções, mas bloqueiam leitura, alteração e exclusão pelo site. Não substitua essas regras por acesso público irrestrito.

## Configuração e segurança do Firebase

1. No Firebase Console, crie ou selecione um projeto e registre um app Web (`</>`).
2. Copie os valores da configuração Web para o objeto `firebaseConfig` em `firebase-config.js`.
3. Crie o banco Cloud Firestore e publique as regras de `firestore.rules`:

   ```powershell
   firebase deploy --only firestore:rules
   ```

O arquivo `firebase-config.js` contém a configuração pública necessária para o navegador se conectar ao Firebase. Ele não deve ser enviado ao repositório; a cópia local está excluída pelo `.gitignore`, e o modelo versionado contém apenas valores fictícios. A chave `apiKey` da configuração Web não é uma credencial administrativa, mas é pública no site publicado. A proteção dos dados depende das regras do Firestore. **Nunca** inclua senhas, chaves de conta de serviço ou credenciais administrativas no código ou no repositório.

## Publicar no Firebase Hosting

Com o Firebase CLI instalado e o projeto selecionado (`firebase use --add`), publique a hospedagem:

```powershell
firebase deploy --only hosting
```

Para publicar também as regras do Firestore:

```powershell
firebase deploy --only firestore:rules,hosting
```

O site deste projeto está publicado em <https://imperio-refrigeracao-cd46f.web.app/>.
