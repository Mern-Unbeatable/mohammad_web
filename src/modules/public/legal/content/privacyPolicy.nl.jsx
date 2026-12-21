import PublicLink from '@/seo/PublicLink';
import { TERMS_PATH } from '../constant/constants';
import { COMPANY as BASE_COMPANY, COMPANY_ADDRESS_BY_LOCALE } from './company';

const COMPANY = { ...BASE_COMPANY, address: COMPANY_ADDRESS_BY_LOCALE.nl };

export const PRIVACY_SECTIONS = [
  {
    id: 'controller',
    heading: 'Wie verwerkt uw gegevens?',
    content: (
      <>
        <p>
          {COMPANY.name}, {COMPANY.address}, ondernemingsnummer {COMPANY.enterpriseNumber}, btw{' '}
          {COMPANY.vat}, is de verwerkingsverantwoordelijke voor de exploitatie van LabUnity.be en
          de bijbehorende app. Voor vragen of verzoeken over uw gegevens kunt u contact opnemen via{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> of schrijven naar onze
          maatschappelijke zetel.
        </p>
        <p>
          Dit beleid moet samen worden gelezen met onze{' '}
          <PublicLink to={TERMS_PATH}>Gebruiks- en verkoopvoorwaarden</PublicLink>.
        </p>
      </>
    ),
  },
  {
    id: 'data-we-use',
    heading: 'Welke gegevens gebruiken wij?',
    content: (
      <>
        <p>
          Wij verwerken de informatie die u verstrekt, waaronder contactgegevens, account- en
          profielgegevens, informatie over uw organisatie, publicaties, advertenties, berichten en
          communicatie met support. Bestellingen, abonnementen en de onboarding van verkopers kunnen
          transactiereferenties, factuurgegevens en, indien nodig, verificatiegegevens omvatten.
          Het gebruik van de dienst genereert technische gegevens zoals IP-adressen,
          browsergegevens en aanmeldingslogboeken.
        </p>
        <p>
          Wij kunnen informatie ontvangen van de organisatie die u aan een account toevoegt, van een
          ander lid dat u meldt of vermeldt, of van een betalingsdienstaanbieder die een transactie
          bevestigt. Waar vereist, informeren wij de betrokkenen van wie de gegevens onrechtstreeks
          werden verzameld. Gelieve via de dienst geen patiëntendossiers, identificeerbare
          testresultaten of andere identificeerbare gezondheidsgegevens te delen.
        </p>
      </>
    ),
  },
  {
    id: 'why-we-use',
    heading: 'Waarom gebruiken wij deze gegevens?',
    content: (
      <>
        <ul>
          <li>
            <strong>Accounts en functionaliteiten.</strong> Wij gebruiken de gegevens die nodig zijn
            om uw account aan te maken, uw profiel weer te geven volgens de
            zichtbaarheidsinstellingen ervan, inhoud te publiceren, berichten af te leveren en de
            gevraagde functionaliteiten en abonnementen te leveren. De rechtsgrond is de uitvoering
            van een overeenkomst of het nemen van precontractuele maatregelen op uw verzoek,
            wanneer u partij bent bij die overeenkomst. Voor contactpersonen bij een
            klantorganisatie kan ons gerechtvaardigd belang bestaan in het beheren van de zakelijke
            relatie.
          </li>
          <li>
            <strong>Marketplace en facturatie.</strong> Wij verwerken bestellingen, abonnementen,
            betalingen en supportverzoeken om de overeenkomst uit te voeren. Wij bewaren fiscale
            documenten en verifiëren of rapporteren bepaalde gegevens over verkopers wanneer de wet
            dat vereist.
          </li>
          <li>
            <strong>Beveiliging en moderatie.</strong> Onze gerechtvaardigde belangen omvatten
            fraudepreventie, de bescherming van accounts, de behandeling van meldingen en de
            verdediging van onze rechten, met inachtneming van uw rechten en vrijheden. Bepaalde
            verwerkingen dienen ook om wettelijke verplichtingen na te komen.
          </li>
          <li>
            <strong>Publieksmeting en marketing.</strong> Wanneer toestemming vereist is, vragen wij
            die voordat wij trackers gebruiken of marketingcommunicatie versturen. U kunt uw
            toestemming op elk moment intrekken.
          </li>
        </ul>
        <p>
          Verplichte velden worden aangeduid wanneer de gegevens worden verzameld. Als informatie
          die nodig is voor een account of bestelling ontbreekt, kunnen wij de gevraagde dienst
          mogelijk niet leveren.
        </p>
      </>
    ),
  },
  {
    id: 'recipients',
    heading: 'Wie ontvangt uw gegevens?',
    content: (
      <>
        <p>
          Personen met toegang tot een pagina kunnen openbare informatie zien volgens uw
          instellingen. Berichten zijn bestemd voor de gekozen ontvangers. Gemachtigde personen
          kunnen toegang krijgen tot relevante informatie wanneer dat nodig is om support te
          verlenen, een melding te behandelen of de wet na te leven. Informatie die nodig is voor
          een verkoop, wordt gedeeld met de andere partij. Verkopers zijn verantwoordelijk voor de
          verwerking van gegevens voor hun eigen verplichtingen.
        </p>
        <p>
          Aanbieders van hosting, e-mail, betalingen, support of analyse kunnen de gegevens
          ontvangen die nodig zijn voor de diensten die zij daadwerkelijk verlenen. Afhankelijk van
          hun rol kunnen aanbieders optreden als verwerker of als afzonderlijke
          verwerkingsverantwoordelijke. Gegevens kunnen aan de bevoegde autoriteiten worden
          verstrekt wanneer de wet dat vereist.
        </p>
      </>
    ),
  },
  {
    id: 'transfers-retention',
    heading: 'Doorgiften en bewaring',
    content: (
      <>
        <p>
          Dienstverleners kunnen gegevens verwerken in andere landen dan het uwe. Wanneer
          persoonsgegevens worden doorgegeven buiten de Europese Economische Ruimte, steunen wij op
          passende waarborgen zoals adequaatheidsbesluiten of standaardcontractbepalingen. U kunt
          informatie over die waarborgen opvragen door contact op te nemen via{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
        <p>Wij bewaren gegevens volgens het doel ervan:</p>
        <ul>
          <li>
            <strong>Accounts en profielen:</strong> zolang het account actief blijft, waarna de
            gegevens binnen een redelijke termijn na de sluiting worden verwijderd of
            geanonimiseerd;
          </li>
          <li>
            <strong>Publicaties en berichten:</strong> zolang de inhoud op de dienst blijft staan,
            en na verwijdering onder voorbehoud van tijdelijke back-ups en verplichte bewaring;
          </li>
          <li>
            <strong>Transacties en facturen:</strong> gedurende de toepasselijke wettelijke termijn;
          </li>
          <li>
            <strong>Beveiligingslogboeken en meldingen:</strong> zolang nodig voor beveiliging,
            onderzoek en verdediging in rechte;
          </li>
          <li>
            <strong>Cookievoorkeuren:</strong> zolang nodig om uw keuzes te respecteren.
          </li>
        </ul>
        <p>
          Gegevens die nodig zijn voor een geschil of een wettelijke verplichting, kunnen gedurende
          de vereiste termijn worden bewaard.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    heading: 'Wat zijn uw rechten?',
    content: (
      <>
        <p>
          Afhankelijk van de verwerking kunt u verzoeken om inzage, rectificatie, wissing,
          beperking of overdraagbaarheid. U kunt om redenen die verband houden met uw situatie
          bezwaar maken tegen verwerking op grond van gerechtvaardigde belangen, en u kunt op elk
          moment bezwaar maken tegen direct marketing. U kunt uw toestemming intrekken zonder dat
          dit afbreuk doet aan de rechtmatigheid van eerdere verwerking. Neem contact op via{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Wij kunnen u om een bewijs van
          uw identiteit vragen als wij redelijke twijfels hebben.
        </p>
        <p>
          U kunt een klacht indienen bij de Belgische Gegevensbeschermingsautoriteit (
          <a
            href="https://www.dataprotectionauthority.be"
            target="_blank"
            rel="noopener noreferrer"
          >
            dataprotectionauthority.be
          </a>
          ) of bij de bevoegde autoriteit van de plaats waar u woont of werkt of waar de vermeende
          inbreuk heeft plaatsgevonden.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    heading: 'Cookies en vergelijkbare technologieën',
    content: (
      <p>
        Een cookie is een klein bestand dat door een website wordt gebruikt. Dezelfde keuzes gelden
        voor vergelijkbare technologieën wanneer die informatie op uw apparaat opslaan of er
        toegang toe verkrijgen. Strikt noodzakelijke trackers, bijvoorbeeld trackers die essentieel
        zijn om u aangemeld te houden of uw privacykeuzes te onthouden, mogen zonder toestemming
        worden gebruikt. Optionele trackers, zoals de meeste analysetools, sociale integraties of
        advertenties, blijven uitgeschakeld totdat u instemt met het betrokken doel, indien
        dergelijke tools worden gebruikt.
      </p>
    ),
  },
  {
    id: 'cookie-choices',
    heading: 'Uw cookiekeuzes beheren',
    content: (
      <p>
        Bij uw eerste bezoek kunt u kiezen voor &quot;Alles accepteren&quot;, &quot;Alles
        weigeren&quot; of &quot;Aanpassen&quot;. Optionele categorieën staan standaard uit. U kunt
        uw keuzes op elk moment wijzigen of uw toestemming intrekken via de optie Cookievoorkeuren
        op de site. Het weigeren van optionele trackers blokkeert geen essentiële functionaliteiten.
        Sommige optionele integraties kunnen uitgeschakeld blijven.
      </p>
    ),
  },
  {
    id: 'tracker-list',
    heading: 'Lijst van trackers',
    content: (
      <>
        <p>
          De volgende categorieën beschrijven trackers die op de website en in de app kunnen worden
          gebruikt. Categorieën die niet worden gebruikt, worden niet ingeschakeld.
        </p>
        <ul>
          <li>
            <strong>Strikt noodzakelijk:</strong> sessie- en authenticatiecookies die nodig zijn om
            u aangemeld te houden, uw account te beschermen en essentiële privacykeuzes te
            onthouden. Dit zijn first-party cookies die gelden voor de duur van de sessie of totdat
            u zich afmeldt of de sitegegevens wist.
          </li>
          <li>
            <strong>Betaling:</strong> wanneer u een abonnement neemt of betaalt, kan Stripe cookies
            of vergelijkbare technologieën plaatsen die nodig zijn om de betaling veilig te
            verwerken. Stripe handelt overeenkomstig zijn rol als betalingsdienstaanbieder.
          </li>
          <li>
            <strong>Optionele analyse, sociale media of advertenties:</strong> standaard
            uitgeschakeld en alleen gebruikt als u toestemming geeft voor het betrokken doel.
          </li>
        </ul>
      </>
    ),
  },
];
