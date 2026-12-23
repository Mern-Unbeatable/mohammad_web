export default {
  layout: {
    newHere: "Pas encore membre ?",
    join: "Rejoindre Lab Unity",
    haveAccount: "Vous avez déjà un compte ?",
    signIn: "Se connecter",
  },
  shared: {
    backToSignIn: "Retour à la connexion",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    passwordRules: "Utilisez au moins 8 caractères, dont une majuscule, un chiffre et un symbole.",
    contactUs: "Contactez-nous",
  },
  login: {
    title: "Ravi de vous revoir",
    subtitle: "Connectez-vous pour retrouver votre réseau professionnel.",
    emailLabel: "Adresse e-mail",
    emailPlaceholder: "Saisissez votre adresse e-mail",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Saisissez votre mot de passe",
    keepSignedIn: "Rester connecté",
    forgotPassword: "Mot de passe oublié ?",
    submit: "Se connecter",
    submitting: "Connexion…",
    questions: "Des questions ?",
    errorFallback: "Adresse e-mail ou mot de passe incorrect",
    success: "Connexion réussie !",
  },
  suspension: {
    title: "Compte suspendu",
    withReason: "Votre compte a été suspendu pour le motif suivant : {{reason}}",
    noReason: "Votre compte a été suspendu.",
    mistake: "Si vous pensez qu'il s'agit d'une erreur, veuillez contacter le support.",
    contactSupport: "Contacter le support",
  },
  register: {
    title: "Rejoindre Lab Unity",
    subtitle:
      "Profitez d'un accès complet et gratuit pendant 1 an. Aucune information de paiement n'est demandée à l'inscription.",
    ribbon: "1 AN GRATUIT",
    sections: {
      about: "À propos de vous",
      contact: "Coordonnées",
      security: "Sécurisez votre compte",
    },
    fields: {
      profileType: "Quel profil vous correspond le mieux ?",
      firstName: "Prénom",
      firstNamePlaceholder: "Marie",
      lastName: "Nom",
      lastNamePlaceholder: "Dubois",
      jobTitle: "Fonction / poste",
      jobTitlePlaceholder: "Responsable de laboratoire",
      company: "Nom de l'entreprise ou du laboratoire",
      professionalInfo: "Informations professionnelles",
      professionalInfoPlaceholder: "Présentez brièvement votre parcours professionnel...",
      email: "Adresse e-mail",
      emailPlaceholder: "vous@laboratoire.com",
      phone: "Numéro de téléphone",
      country: "Pays",
      city: "Ville",
      cityPlaceholder: "ex. Bruxelles",
      password: "Mot de passe",
      confirmPassword: "Confirmer le mot de passe",
    },
    profileOptions: {
      select: "Sélectionnez une option",
      laboratory: "Laboratoire — Pour les laboratoires et les professionnels de laboratoire",
      hospital: "Hôpital — Pour les hôpitaux et les établissements de soins",
      clinic: "Clinique — Pour les cliniques et les professionnels de santé",
      supplier:
        "Fournisseur — Pour les fournisseurs d'équipements, de produits et de services de laboratoire",
      professional:
        "Professionnel — Pour les professionnels du secteur des laboratoires à titre individuel",
      other: "Autre — Si aucune des options ci-dessus ne vous correspond",
    },
    countries: {
      belgium: "Belgique",
      france: "France",
      germany: "Allemagne",
      netherlands: "Pays-Bas",
      unitedKingdom: "Royaume-Uni",
      unitedStates: "États-Unis",
    },
    terms: {
      prefix: "J'accepte les",
      termsLink: "Conditions générales d'utilisation et de vente",
      and: "et la",
      privacyLink: "Politique de confidentialité",
      suffix:
        " de Lab Unity, et j'accepte de figurer dans l'annuaire des contacts professionnels.",
    },
    submit: "Commencer mon année d'essai gratuite",
    submitting: "Création du compte…",
    noPayment: "Aucune information de paiement requise pendant l'année gratuite",
    questions: "Des questions avant de vous inscrire ?",
    success: "Votre compte a bien été créé !",
    errors: {
      profileType: "Veuillez indiquer le profil qui vous correspond le mieux.",
      passwordMismatch: "Les mots de passe ne correspondent pas.",
      terms:
        "Vous devez accepter les Conditions générales d'utilisation et de vente ainsi que la Politique de confidentialité.",
      professionalInfoTooLong:
        "Les informations professionnelles ne peuvent pas dépasser {{max}} caractères.",
      fallback: "L'inscription a échoué",
    },
  },
  forgotPassword: {
    headings: {
      form: {
        title: "Mot de passe oublié ?",
        subtitle:
          "Saisissez l'adresse e-mail de votre compte et nous vous enverrons un lien de réinitialisation.",
      },
      sent: {
        title: "Consultez votre boîte de réception",
        subtitle: "Suivez le lien reçu par e-mail pour choisir un nouveau mot de passe.",
      },
    },
    emailLabel: "Adresse e-mail",
    emailPlaceholder: "Saisissez votre adresse e-mail",
    submit: "Envoyer le lien de réinitialisation",
    submitting: "Envoi du lien…",
    sentSuccess: "Lien de réinitialisation envoyé",
    sent: {
      prefix: "Si un compte existe pour",
      suffix:
        ", un lien de réinitialisation du mot de passe vous a été envoyé. Pour des raisons de sécurité, ce lien n'est valable que peu de temps.",
      notReceived:
        "Vous ne l'avez pas reçu ? Vérifiez votre dossier de courrier indésirable ou",
      differentEmail: "Utiliser une autre adresse e-mail",
    },
    resend: {
      sending: "Envoi…",
      cooldown: "renvoyez le lien dans {{seconds}} s",
      idle: "renvoyez le lien",
    },
  },
  resetPassword: {
    headings: {
      checking: {
        title: "Définir un nouveau mot de passe",
        subtitle: "Vérification de votre lien de réinitialisation…",
      },
      valid: {
        title: "Définir un nouveau mot de passe",
        subtitle: "Choisissez un mot de passe robuste que vous n'avez jamais utilisé.",
      },
      invalid: {
        title: "Lien invalide ou expiré",
        subtitle:
          "Les liens de réinitialisation expirent rapidement et ne peuvent être utilisés qu'une seule fois.",
      },
      error: {
        title: "Définir un nouveau mot de passe",
        subtitle: "Nous n'avons pas pu vérifier votre lien de réinitialisation.",
      },
      done: {
        title: "Mot de passe modifié",
        subtitle: "Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.",
      },
    },
    newPassword: "Nouveau mot de passe",
    confirmNewPassword: "Confirmer le nouveau mot de passe",
    submit: "Réinitialiser le mot de passe",
    submitting: "Réinitialisation…",
    validUntil: "Ce lien est valable jusqu'à {{time}}.",
    verifying: "Vérification du lien…",
    requestNewLink: "Demander un nouveau lien",
    tryAgain: "Réessayer",
    doneMessage:
      "Votre mot de passe a été modifié et vous avez été déconnecté de vos autres appareils.",
    continueToSignIn: "Continuer vers la connexion",
    success: "Mot de passe réinitialisé",
    errors: {
      passwordRules:
        "Le mot de passe doit comporter au moins 8 caractères, dont une majuscule, un chiffre et un symbole.",
      passwordMismatch: "Les mots de passe ne correspondent pas.",
      invalidLink: "Ce lien de réinitialisation est invalide ou a expiré.",
      missingLink:
        "Ce lien de réinitialisation est invalide ou incomplet. Ouvrez à nouveau le lien depuis votre e-mail.",
      checkFailed: "Une erreur s'est produite. Veuillez réessayer.",
    },
  },
  contactSupport: {
    title: "Contacter le support",
    subtitles: {
      suspension: "Contactez notre équipe au sujet de la suspension de votre compte.",
      general: "Nous sommes là pour vous aider avec votre compte Lab Unity.",
    },
    details: {
      title: "Compte suspendu",
      account: "Compte : {{email}}",
      reason: "Motif : {{reason}}",
    },
    emailCard: {
      label: "E-mail",
      copy: "Copier l'adresse e-mail du support",
    },
    checklist: {
      title: "Veuillez indiquer dans votre message",
      common: "L'adresse e-mail de votre compte Lab Unity",
      suspension: [
        "Le motif de suspension affiché lors de votre tentative de connexion",
        "Les raisons pour lesquelles la suspension devrait, selon vous, être réexaminée",
      ],
      general: ["Une brève description de votre demande"],
    },
    emailSupport: "Écrire au support",
    copySuccess: "Adresse e-mail du support copiée",
    copyFailed: "Impossible de copier l'adresse e-mail",
    mail: {
      subjects: {
        suspension: "Contestation de la suspension de mon compte",
        general: "Demande d'assistance",
      },
      greeting: "Bonjour l'équipe support de Lab Unity,",
      suspended: "Mon compte ({{email}}) a été suspendu.",
      reason: "Motif indiqué : {{reason}}",
      appeal: "Pourquoi cette suspension devrait selon moi être réexaminée :",
    },
  },
};
