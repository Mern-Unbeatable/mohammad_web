import PublicLink from '@/seo/PublicLink';
import { TERMS_PATH } from '../constant/constants';
import { COMPANY as BASE_COMPANY, COMPANY_ADDRESS_BY_LOCALE } from './company';

const COMPANY = { ...BASE_COMPANY, address: COMPANY_ADDRESS_BY_LOCALE.fr };

export const PRIVACY_SECTIONS = [
  {
    id: 'controller',
    heading: 'Qui traite vos données ?',
    content: (
      <>
        <p>
          {COMPANY.name}, {COMPANY.address}, numéro d’entreprise {COMPANY.enterpriseNumber}, TVA{' '}
          {COMPANY.vat}, est le responsable du traitement pour l’exploitation de LabUnity.be et de
          son application. Pour toute question ou demande concernant vos données, contactez{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> ou écrivez à notre siège social.
        </p>
        <p>
          La présente politique doit être lue conjointement avec nos{' '}
          <PublicLink to={TERMS_PATH}>Conditions d’utilisation et de vente</PublicLink>.
        </p>
      </>
    ),
  },
  {
    id: 'data-we-use',
    heading: 'Quelles données utilisons-nous ?',
    content: (
      <>
        <p>
          Nous traitons les informations que vous fournissez, notamment vos coordonnées, les données
          de votre compte et de votre profil, des informations sur votre organisation, vos
          publications, annonces, messages et communications avec le support. Les commandes, les
          abonnements et l’inscription des vendeurs peuvent impliquer des références de transaction,
          des données de facturation et, si nécessaire, des informations de vérification.
          L’utilisation du service génère des données techniques telles que les adresses IP, des
          informations sur le navigateur et les journaux de connexion.
        </p>
        <p>
          Nous pouvons recevoir des informations de l’organisation qui vous ajoute à un compte, d’un
          autre membre qui vous signale ou vous mentionne, ou d’un prestataire de paiement qui
          confirme une transaction. Lorsque cela est requis, nous informons les personnes concernées
          dont les données ont été collectées indirectement. Veuillez ne pas partager de dossiers de
          patients, de résultats d’analyses identifiables ou d’autres données de santé
          identifiables par l’intermédiaire du service.
        </p>
      </>
    ),
  },
  {
    id: 'why-we-use',
    heading: 'Pourquoi utilisons-nous ces données ?',
    content: (
      <>
        <ul>
          <li>
            <strong>Comptes et fonctionnalités.</strong> Nous utilisons les données nécessaires pour
            créer votre compte, afficher votre profil conformément à ses paramètres de visibilité,
            publier des contenus, acheminer des messages et fournir les fonctionnalités et
            abonnements demandés. La base juridique est l’exécution d’un contrat ou de mesures
            précontractuelles prises à votre demande, lorsque vous êtes partie à ce contrat. Pour
            les personnes de contact au sein d’une organisation cliente, notre intérêt légitime peut
            consister à gérer la relation commerciale.
          </li>
          <li>
            <strong>Marketplace et facturation.</strong> Nous traitons les commandes, abonnements,
            paiements et demandes de support afin d’exécuter le contrat. Nous conservons les
            documents fiscaux et vérifions ou déclarons certaines informations relatives aux
            vendeurs lorsque la loi l’exige.
          </li>
          <li>
            <strong>Sécurité et modération.</strong> Nos intérêts légitimes comprennent la
            prévention de la fraude, la protection des comptes, le traitement des signalements et la
            défense de nos droits, sous réserve de vos droits et libertés. Certains traitements
            répondent également à des obligations légales.
          </li>
          <li>
            <strong>Mesure d’audience et marketing.</strong> Lorsque le consentement est requis,
            nous le demandons avant d’utiliser des traceurs ou d’envoyer des communications
            marketing. Vous pouvez retirer votre consentement à tout moment.
          </li>
        </ul>
        <p>
          Les champs obligatoires sont signalés lors de la collecte des données. Si des informations
          nécessaires à un compte ou à une commande manquent, nous pourrions ne pas être en mesure
          de fournir le service demandé.
        </p>
      </>
    ),
  },
  {
    id: 'recipients',
    heading: 'Qui reçoit vos données ?',
    content: (
      <>
        <p>
          Les personnes ayant accès à une page peuvent voir les informations publiques en fonction
          de vos paramètres. Les messages sont destinés aux destinataires choisis. Des personnes
          autorisées peuvent accéder aux informations pertinentes lorsque cela est nécessaire pour
          fournir une assistance, traiter un signalement ou respecter la loi. Les informations
          nécessaires à une vente sont communiquées à l’autre partie. Les vendeurs sont
          responsables du traitement des données pour leurs propres obligations.
        </p>
        <p>
          Les prestataires d’hébergement, de messagerie électronique, de paiement, de support ou
          d’analyse peuvent recevoir les données nécessaires aux services qu’ils fournissent
          effectivement. Selon leur rôle, ces prestataires peuvent agir en tant que sous-traitants
          ou en tant que responsables du traitement distincts. Des données peuvent être
          communiquées aux autorités compétentes lorsque la loi l’exige.
        </p>
      </>
    ),
  },
  {
    id: 'transfers-retention',
    heading: 'Transferts et conservation',
    content: (
      <>
        <p>
          Des prestataires de services peuvent traiter des données dans des pays autres que le
          vôtre. Lorsque des données à caractère personnel sont transférées en dehors de l’Espace
          économique européen, nous nous appuyons sur des garanties appropriées telles que des
          décisions d’adéquation ou des clauses contractuelles types. Vous pouvez demander des
          informations sur ces garanties en contactant{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
        <p>Nous conservons les données en fonction de leur finalité :</p>
        <ul>
          <li>
            <strong>Comptes et profils :</strong> aussi longtemps que le compte reste actif, puis
            suppression ou anonymisation dans un délai raisonnable après sa clôture ;
          </li>
          <li>
            <strong>Publications et messages :</strong> tant que le contenu reste sur le service,
            puis sous réserve des sauvegardes temporaires et de la conservation obligatoire après
            suppression ;
          </li>
          <li>
            <strong>Transactions et factures :</strong> pendant la durée légale applicable ;
          </li>
          <li>
            <strong>Journaux de sécurité et signalements :</strong> aussi longtemps que nécessaire
            pour la sécurité, les enquêtes et la défense en justice ;
          </li>
          <li>
            <strong>Préférences en matière de cookies :</strong> aussi longtemps que nécessaire pour
            respecter vos choix.
          </li>
        </ul>
        <p>
          Les données nécessaires dans le cadre d’un litige ou d’une obligation légale peuvent être
          conservées pendant la durée requise.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    heading: 'Quels sont vos droits ?',
    content: (
      <>
        <p>
          Selon le traitement, vous pouvez demander l’accès à vos données, leur rectification, leur
          effacement, la limitation du traitement ou leur portabilité. Vous pouvez vous opposer,
          pour des raisons tenant à votre situation, aux traitements fondés sur l’intérêt légitime,
          et vous opposer à tout moment à la prospection directe. Vous pouvez retirer votre
          consentement sans que cela compromette la licéité des traitements effectués
          antérieurement. Contactez{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Nous pouvons vous demander une
          preuve d’identité si nous avons des doutes raisonnables.
        </p>
        <p>
          Vous pouvez introduire une réclamation auprès de l’Autorité de protection des données
          belge (
          <a
            href="https://www.dataprotectionauthority.be"
            target="_blank"
            rel="noopener noreferrer"
          >
            dataprotectionauthority.be
          </a>
          ) ou de l’autorité compétente du lieu où vous résidez ou travaillez, ou du lieu où la
          violation alléguée a été commise.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    heading: 'Cookies et technologies similaires',
    content: (
      <p>
        Un cookie est un petit fichier utilisé par un site web. Les mêmes choix s’appliquent aux
        technologies similaires lorsqu’elles stockent des informations sur votre appareil ou y
        accèdent. Les traceurs strictement nécessaires, par exemple ceux qui sont indispensables
        pour vous maintenir connecté ou pour mémoriser vos choix en matière de vie privée, peuvent
        être utilisés sans consentement. Les traceurs facultatifs, tels que la plupart des outils
        d’analyse, des intégrations de réseaux sociaux ou de la publicité, restent désactivés
        jusqu’à ce que vous acceptiez la finalité concernée, si de tels outils sont utilisés.
      </p>
    ),
  },
  {
    id: 'cookie-choices',
    heading: 'Gérer vos choix en matière de cookies',
    content: (
      <p>
        Lors de votre première visite, vous pouvez sélectionner « Tout accepter », « Tout refuser »
        ou « Personnaliser ». Les catégories facultatives sont désactivées par défaut. Vous pouvez
        modifier vos choix ou retirer votre consentement à tout moment via l’option Préférences en
        matière de cookies disponible sur le site. Le refus des traceurs facultatifs ne bloque pas
        les fonctionnalités essentielles. Certaines intégrations facultatives peuvent rester
        désactivées.
      </p>
    ),
  },
  {
    id: 'tracker-list',
    heading: 'Liste des traceurs',
    content: (
      <>
        <p>
          Les catégories suivantes décrivent les traceurs susceptibles d’être utilisés sur le site
          web et dans l’application. Les catégories non utilisées ne sont pas activées.
        </p>
        <ul>
          <li>
            <strong>Strictement nécessaires :</strong> cookies de session et d’authentification
            requis pour vous maintenir connecté, protéger votre compte et mémoriser vos choix
            essentiels en matière de vie privée. Il s’agit de cookies internes, conservés pour la
            durée de la session ou jusqu’à ce que vous vous déconnectiez ou effaciez les données du
            site.
          </li>
          <li>
            <strong>Paiement :</strong> lorsque vous vous abonnez ou effectuez un paiement, Stripe
            peut déposer des cookies ou des technologies similaires nécessaires pour traiter le
            paiement de manière sécurisée. Stripe agit conformément à son rôle de prestataire de
            paiement.
          </li>
          <li>
            <strong>Analyse, réseaux sociaux ou publicité facultatifs :</strong> désactivés par
            défaut et utilisés uniquement si vous consentez à la finalité concernée.
          </li>
        </ul>
      </>
    ),
  },
];
