/**
 * EXEMPLO de configuração do Firebase.
 *
 * 1. Copie este arquivo com o nome "firebase-config.js" (mesma pasta).
 * 2. No Firebase Console: Configurações do projeto > Seus aplicativos > App da Web
 *    > "Configuração do SDK" > copie o objeto firebaseConfig e cole abaixo.
 *
 * Estes valores identificam o projeto e podem ficar no navegador.
 * Quem protege os dados são as regras do Firestore (firestore.rules).
 * NUNCA coloque aqui chaves de conta de serviço (service account) ou senhas.
 */
export const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000000000",
};

/**
 * (Opcional) Chave de site do reCAPTCHA v3 para o Firebase App Check.
 * Deixe vazio enquanto o App Check não estiver ativado no Console.
 */
export const appCheckSiteKey = "";
