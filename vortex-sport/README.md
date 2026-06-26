# Vortex Sport

Loja online esportiva feita com HTML5, CSS3, JavaScript puro e Firebase.

## Como rodar

1. Abra a pasta `vortex-sport` no VS Code.
2. Instale a extensao Live Server, se ainda nao tiver.
3. Clique com o botao direito em `index.html`.
4. Escolha `Open with Live Server`.

Tambem funciona com F5 no Chrome Debugger apontando para a URL do Live Server.

## Configurar Firebase

1. Crie um projeto no Firebase Console.
2. Ative o Firestore Database.
3. Copie as credenciais do app web.
4. Substitua os valores em `js/firebase.js`.
5. Se for usar login, substitua tambem os valores em `js/auth.js` e ative Authentication com email e senha.

O arquivo `js/firebase.js` cria produtos iniciais automaticamente na colecao `produtos` quando ela esta vazia.

## Colecoes usadas

- `produtos`: catalogo da loja.
- `carrinhos/{guestId}/itens`: carrinho por navegador.
- `contatos`: mensagens enviadas pelo formulario.

## Regras simples para teste escolar

Use somente durante desenvolvimento:

```txt
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

Para producao, troque por regras com autenticacao e validacao dos dados.
