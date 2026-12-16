/* =========================================================
   CONFIGURATION DE LA NEWSLETTER
   ---------------------------------------------------------
   Le formulaire fonctionne avec n'importe quel service
   d'e-mailing qui accepte un formulaire HTML (Brevo,
   Mailchimp, Sendinblue, MailerLite…).

   Brevo (français, conforme RGPD, gratuit jusqu'à 300 e-mails/jour) :
     1. Contacts → Formulaires → Créer un formulaire d'inscription
     2. Ajouter les champs EMAIL, PRENOM (et INTERETS si souhaité)
     3. Partager → « Intégrer » : copier l'adresse de l'attribut
        action="https://xxxx.sibforms.com/serve/…" du code HTML
     4. La coller ci-dessous dans « endpoint »

   Tant que « endpoint » est vide, l'inscription ouvre un e-mail
   pré-rempli adressé à « fallbackEmail ».
   ========================================================= */
window.CAVE_CONFIG = {
  newsletter: {
    endpoint: '',
    fallbackEmail: 'contact@lacavedeloenologue.fr'
  }
};
