export default {
  meta: {
    title: "Tarifs",
    description:
      "Comparez les formules d'abonnement Lab Unity et choisissez celle qui convient à votre laboratoire.",
  },
  header: {
    title: "Choisissez votre formule",
    subtitle:
      "Choisissez la formule qui vous convient. Passez à une formule supérieure ou inférieure à tout moment.",
    singleTitle: "Choisissez votre périodicité de facturation",
    singleSubtitle: "Une formule. Un accès complet. Choisissez comment vous souhaitez payer.",
  },
  intervals: {
    month: "Mensuel",
    year: "Annuel",
  },
  cards: {
    billingInterval: "Périodicité de facturation",
    cardLabel: "Formule {{name}}",
    billedMonthly: "Lab Unity {{name}}, facturé mensuellement",
    billedYearly: "Lab Unity {{name}}, facturé annuellement",
    notOnSale: "Pas encore disponible",
  },
  vatNote: "Hors TVA · {{price}} TVA {{rate}} % comprise",
  panel: {
    tierBadge: "Lab Unity {{tier}}",
    membershipBadge: "Abonnement Lab Unity",
    perks: ["Paiement sécurisé", "Résiliable à tout moment", "Facture fournie"],
    footer: "Sans engagement — résiliable à tout moment depuis les paramètres",
    everythingIncluded: "Tout est inclus",
  },
  loadError: "Impossible de charger les formules d'abonnement.",
  tryAgain: "Réessayer",
  trialNotice: "Les nouveaux membres profitent d'un essai gratuit d'un an.",
  actions: {
    getStarted: "Commencer",
    choosePlan: "Choisir cette formule",
    goToDashboard: "Accéder au tableau de bord",
    comingSoon: "Bientôt disponible",
  },
  periods: {
    month: "mois",
    year: "an",
  },
  tierCards: {
    yearlyPrice: "ou {{price}} / an",
    noCommitment: "Sans engagement. Résiliable à tout moment.",
  },
  comparison: {
    title: "Comparer les formules",
    subtitle:
      "Survolez une ligne pour plus de détails. Toutes les formules incluent les fonctionnalités essentielles.",
    caption: "Comparaison des fonctionnalités par formule",
    popular: "Populaire",
    included: "Inclus",
    notIncluded: "Non inclus",
    addon: "En option",
    addonTitle: "Disponible en option payante",
    unlimited: "Illimité",
    per: {
      month: "/mois",
      year: "/an",
    },
    rows: {
      professionalFeed: "Fil d'actualité professionnel",
      postsComments: "Publications et commentaires",
      connectionsMessaging: "Contacts et messagerie",
      surplus: "Publication et réservation de surplus",
      jobsBrowse: "Consultation des offres d'emploi et candidatures",
      eventsTraining: "Événements et formations",
      marketplaceBrowse: "Consultation et achats sur la Marketplace",
      companyPage: "Page entreprise",
      verifiedBadge: "Badge vérifié",
      activeJobPosts: "Offres d'emploi actives",
      activeListings: "Annonces actives sur la Marketplace",
      sponsoredPosts: "Publications sponsorisées / mois",
      featuredPlacement: "Mise en avant",
      analytics: "Statistiques",
      sponsoredBlog: "Interview sponsorisée sur le blog / an",
    },
  },
};
