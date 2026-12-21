import PublicLink from '@/seo/PublicLink';
import { PRIVACY_PATH } from '../constant/constants';
import { CONTACT_SUPPORT_PATH } from '@/shared/constants/support';
import { COMPANY as BASE_COMPANY, COMPANY_ADDRESS_BY_LOCALE } from './company';

const COMPANY = { ...BASE_COMPANY, address: COMPANY_ADDRESS_BY_LOCALE.fr };

export const TERMS_SECTIONS = [
  {
    id: 'operator-scope',
    heading: 'Exploitant et champ d’application',
    content: (
      <>
        <p>
          LabUnity.be est exploité par {COMPANY.name}, {COMPANY.address}, numéro d’entreprise auprès
          de la Banque-Carrefour des Entreprises {COMPANY.enterpriseNumber}, TVA {COMPANY.vat}.
          Contact LabUnity :{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
        <p>
          Les présentes conditions s’appliquent aux profils, aux publications, à la messagerie, à la
          marketplace ainsi qu’aux abonnements et autres services vendus par {COMPANY.name} sous le
          nom LabUnity. Les fonctionnalités et les conditions particulières de chaque offre sont
          communiquées avant la passation d’une commande.
        </p>
      </>
    ),
  },
  {
    id: 'accounts-use',
    heading: 'Comptes et utilisation acceptable',
    content: (
      <>
        <p>
          Les membres doivent fournir des informations exactes, protéger leurs identifiants de
          connexion et signaler tout accès non autorisé présumé. Toute personne agissant pour le
          compte d’une organisation doit être habilitée à la représenter. LabUnity peut vérifier
          l’identité et le statut des vendeurs et demander des pièces justificatives avant
          d’autoriser des ventes.
        </p>
        <p>
          Les membres doivent respecter les droits des tiers et la confidentialité des
          communications. La fraude, l’usurpation d’identité, le harcèlement, les menaces, les
          messages commerciaux non sollicités et les contenus illicites sont interdits. Les profils,
          annonces, publications et messages ne peuvent contenir ni dossiers de patients, ni
          résultats d’analyses identifiables, ni autres données de santé identifiables.
        </p>
      </>
    ),
  },
  {
    id: 'content-messaging',
    heading: 'Contenus, messagerie et modération',
    content: (
      <>
        <p>
          Les membres conservent leurs droits sur leurs contenus. Ils concèdent à LabUnity un droit
          non exclusif et gratuit d’héberger, d’afficher ou de transmettre ces contenus conformément
          à leurs paramètres de visibilité, ainsi que d’y apporter les adaptations techniques
          nécessaires à la fourniture du service. Cette autorisation prend fin lorsque le contenu est
          supprimé, sous réserve des sauvegardes temporaires et des exigences de conservation
          obligatoires. Les messages sont destinés aux destinataires choisis et leur traitement est
          décrit dans la{' '}
          <PublicLink to={PRIVACY_PATH}>Politique de confidentialité</PublicLink>.
        </p>
        <p>
          Signalez tout contenu illicite via notre{' '}
          <PublicLink to={CONTACT_SUPPORT_PATH}>page de support</PublicLink>, en précisant son emplacement exact
          et les raisons pour lesquelles il est illicite. Point de contact au titre du DSA :{' '}
          {COMPANY.name}, {COMPANY.address} ; langues acceptées : anglais, français et néerlandais.
          Selon la gravité et les circonstances, LabUnity peut supprimer un contenu, en réduire la
          visibilité, restreindre des fonctionnalités ou suspendre un compte. Lorsque la loi
          l’exige, LabUnity expliquera sa décision et la manière de la contester. Les contestations
          peuvent être introduites via notre{' '}
          <PublicLink to={CONTACT_SUPPORT_PATH}>page de support</PublicLink> ou par e-mail à{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
      </>
    ),
  },
  {
    id: 'marketplace-sales',
    heading: 'Ventes sur la marketplace',
    content: (
      <>
        <p>
          Pour une offre d’un tiers, le contrat de vente est conclu avec le vendeur identifié dans
          l’offre. Le vendeur est responsable de la description, de la conformité, de la livraison,
          des retours et des garanties qui relèvent de ses obligations. LabUnity reste responsable
          de ses propres obligations. Les offres vendues directement par {COMPANY.name} sont
          signalées comme telles.
        </p>
        <p>
          Lorsque des consommateurs peuvent acheter, la marketplace indique avant le paiement si le
          vendeur s’est déclaré professionnel ou vendeur particulier, et comment les obligations
          pertinentes sont réparties entre le vendeur et LabUnity. Lorsque le vendeur est un
          particulier, les droits en matière de protection des consommateurs découlant du droit de
          l’Union européenne et applicables aux contrats conclus entre professionnels et
          consommateurs ne s’appliquent pas à cette vente. Les principaux paramètres de classement
          et leur importance relative sont accessibles depuis les résultats de recherche. Les
          placements payants sont signalés.
        </p>
        <p>
          Les vendeurs doivent décrire avec exactitude chaque produit, son état, son prix et ses
          conditions de livraison. Les contrefaçons et les offres illicites sont interdites. Les
          échantillons biologiques humains, les médicaments et les matières dangereuses sont exclus.
          Les autres produits réglementés ne sont autorisés que dans les catégories expressément
          ouvertes à cet effet et sous réserve des exigences applicables.
        </p>
      </>
    ),
  },
  {
    id: 'orders-payment',
    heading: 'Commandes, prix, paiement et réclamations',
    content: (
      <>
        <p>
          Les acheteurs peuvent vérifier leur commande et corriger d’éventuelles erreurs avant de la
          confirmer. Le prix total, les taxes et les frais applicables sont communiqués avant tout
          engagement. Les prix destinés aux consommateurs incluent la TVA lorsqu’elle est due. Le
          bouton de commande payante indique clairement l’obligation de payer. Une confirmation est
          fournie sur un support durable.
        </p>
        <p>
          Si le paiement est intégré, Stripe traite les transactions selon les conditions affichées.
          Les frais à charge des vendeurs, les versements, les remboursements et les restrictions de
          compte sont précisés dans les conditions applicables aux vendeurs. Pour les ventes de
          tiers, les acheteurs contactent le vendeur au sujet de la livraison, des retours ou des
          garanties et peuvent contacter LabUnity pour les problèmes liés à la plateforme.
        </p>
        <p>
          Les consommateurs qui achètent des biens en ligne auprès d’un professionnel disposent en
          principe d’un délai de 14 jours calendrier à compter de la réception pour se rétracter,
          sous réserve des exceptions légales. Le destinataire de la demande de rétractation, la
          procédure de retour et les éventuels frais directs de renvoi sont communiqués avant
          l’achat. Les garanties légales restent applicables.
        </p>
      </>
    ),
  },
  {
    id: 'transport',
    heading: 'Services de transport',
    content: (
      <p>
        Lorsqu’un transport est proposé sous le nom Global Medical Transport, le contrat est conclu
        avec {COMPANY.name}. Le prix, l’itinéraire, les horaires, l’emballage et les conditions de
        transport sont confirmés avant la réservation. {COMPANY.name} facture la prestation.
      </p>
    ),
  },
  {
    id: 'subscriptions',
    heading: 'Abonnements et résiliation',
    content: (
      <>
        <p>
          {COMPANY.name} fournit et facture les abonnements LabUnity. Les fonctionnalités, le prix
          par période, la fréquence de paiement, la durée, le renouvellement et la résiliation sont
          indiqués avant l’achat et rappelés dans la confirmation fournie sur un support durable.
        </p>
        <p>
          Les abonnements mensuels sont facturés par période d’un mois et sont renouvelés
          automatiquement lorsque l’offre le prévoit. Les abonnés peuvent résilier sans pénalité en
          envoyant un e-mail à{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Les demandes reçues avant le
          renouvellement suivant prennent effet à la fin de la période en cours. LabUnity confirme
          la date de fin. Les droits légaux restent applicables.
        </p>
        <p>
          Lorsqu’une formule professionnelle de trois mois est proposée, sa durée initiale, son prix
          total et son échéancier de paiement sont indiqués avant l’achat. Elle prend fin
          automatiquement à son échéance, sauf renouvellement exprès. Les droits de résiliation
          anticipée prévus par le contrat ou par la loi restent applicables.
        </p>
        <p>
          Pour les contrats de services à durée déterminée conclus avec des consommateurs et
          assortis d’un renouvellement automatique, la clause de renouvellement figure dans
          l’encadré requis sur la première page du contrat. Après le premier renouvellement
          automatique, les consommateurs peuvent résilier à tout moment sans pénalité. Tout délai de
          préavis applicable est limité à deux mois, et toute condition plus favorable prévue par
          l’offre reste applicable.
        </p>
      </>
    ),
  },
  {
    id: 'withdrawal',
    heading: 'Rétractation et conformité des abonnements',
    content: (
      <>
        <p>
          Les consommateurs disposent en principe d’un délai de 14 jours calendrier à compter de la
          conclusion d’un abonnement en ligne pour se rétracter. Ils peuvent utiliser la fonction de
          rétractation lorsqu’elle est disponible, ou adresser une déclaration claire à{' '}
          {COMPANY.name}, {COMPANY.address}, ou à{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. LabUnity rembourse les paiements
          dans le délai légal, en principe au moyen du mode de paiement initial. Lorsqu’un
          consommateur a expressément demandé une exécution anticipée, un montant proportionnel aux
          services déjà fournis peut être dû dans les conditions légales. La seule activation ne
          fait pas perdre le droit de rétractation. Les recours légaux en cas de défaut de
          conformité restent disponibles.
        </p>
        <p>
          <strong>Formulaire de rétractation facultatif.</strong> À l’attention de {COMPANY.name},{' '}
          {COMPANY.address},{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Je vous notifie par la présente
          ma rétractation du contrat portant sur [le bien ou le service], commandé le [date] ou reçu
          le [date]. Nom, adresse et date [à compléter selon le cas]. Ne signer qu’en cas d’envoi
          sur papier.
        </p>
      </>
    ),
  },
  {
    id: 'changes-closure',
    heading: 'Modifications, clôture du compte et vie privée',
    content: (
      <>
        <p>
          Les modifications substantielles sont notifiées à l’avance sur un support durable, avec
          leur date d’entrée en vigueur et les droits de résiliation applicables. Les augmentations
          de prix des abonnements sont communiquées avant la période concernée, afin que les abonnés
          puissent refuser le renouvellement. Des règles spécifiques aux vendeurs professionnels
          s’appliquent le cas échéant.
        </p>
        <p>
          Les membres peuvent demander la clôture de leur compte via notre{' '}
          <PublicLink to={CONTACT_SUPPORT_PATH}>page de support</PublicLink> ou par e-mail à{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. LabUnity explique les
          conséquences de la clôture sur leurs données, leur abonnement et leurs transactions en
          cours. La clôture n’éteint pas les droits relatifs aux commandes, aux garanties ou aux
          remboursements. Le traitement des données à caractère personnel et les droits des
          personnes concernées sont décrits dans la{' '}
          <PublicLink to={PRIVACY_PATH}>Politique de confidentialité</PublicLink>. Les choix relatifs aux cookies
          sont disponibles dans la{' '}
          <PublicLink to={`${PRIVACY_PATH}#cookies`}>Politique en matière de cookies</PublicLink>.
        </p>
      </>
    ),
  },
  {
    id: 'liability-disputes',
    heading: 'Responsabilité et litiges',
    content: (
      <>
        <p>
          {COMPANY.name} répond de ses obligations conformément au droit applicable. Les droits
          impératifs, les garanties légales et les voies de recours restent disponibles. Les
          réclamations relatives à LabUnity peuvent être adressées à{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Après avoir tenté de résoudre le
          problème directement, les consommateurs peuvent, le cas échéant, s’adresser au Service de
          Médiation pour le Consommateur belge (
          <a
            href="https://mediationconsommateur.be"
            target="_blank"
            rel="noopener noreferrer"
          >
            mediationconsommateur.be
          </a>
          ). Le droit belge est applicable, sous réserve des protections impératives prévues dans le
          pays de résidence habituelle du consommateur. La compétence juridictionnelle est
          déterminée conformément aux règles applicables.
        </p>
      </>
    ),
  },
];
