/**
 * CONFIGURAÇÃO do Firebase usada pelo site (substitua os valores de exemplo).
 *
 * No Firebase Console: Configurações do projeto > Seus aplicativos > App da Web
 *    > "Configuração do SDK" > copie o objeto firebaseConfig e cole abaixo.
 *
 * Estes valores identificam o projeto e podem ficar no navegador.
 * Quem protege os dados são as regras do Firestore (firestore.rules).
 * NUNCA coloque aqui chaves de conta de serviço (service account) ou senhas.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyAr7cs_D-nznITBbp1z68ViqJA8aovqbvk",
  authDomain: "imperio-refrigeracao-cd46f.firebaseapp.com",
  projectId: "imperio-refrigeracao-cd46f",
  storageBucket: "imperio-refrigeracao-cd46f.firebasestorage.app",
  messagingSenderId: "6347029222",
  appId: "1:6347029222:web:71beca717ec4ae6d66d927",
};

/**
 * (Opcional) Chave de site do reCAPTCHA v3 para o Firebase App Check.
 * Deixe vazio enquanto o App Check não estiver ativado no Console.
 */
export const appCheckSiteKey = "";
