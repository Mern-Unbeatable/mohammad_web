import PublicLink from '@/seo/PublicLink';
import { PRIVACY_PATH } from '../constant/constants';
import { CONTACT_SUPPORT_PATH } from '@/shared/constants/support';
import { COMPANY as BASE_COMPANY, COMPANY_ADDRESS_BY_LOCALE } from './company';

const COMPANY = { ...BASE_COMPANY, address: COMPANY_ADDRESS_BY_LOCALE.nl };

export const TERMS_SECTIONS = [
  {
    id: 'operator-scope',
    heading: 'Exploitant en toepassingsgebied',
    content: (
      <>
        <p>
          LabUnity.be wordt uitgebaat door {COMPANY.name}, {COMPANY.address}, ondernemingsnummer
          bij de Kruispuntbank van Ondernemingen {COMPANY.enterpriseNumber}, btw {COMPANY.vat}.
          Contact LabUnity:{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
        <p>
          Deze voorwaarden zijn van toepassing op profielen, publicaties, berichtenverkeer, de
          marketplace en op abonnementen en andere diensten die {COMPANY.name} onder de naam
          LabUnity verkoopt. De functionaliteiten en de specifieke voorwaarden van elk aanbod worden
          meegedeeld voordat een bestelling wordt geplaatst.
        </p>
      </>
    ),
  },
  {
    id: 'accounts-use',
    heading: 'Accounts en aanvaardbaar gebruik',
    content: (
      <>
        <p>
          Leden moeten juiste informatie verstrekken, hun inloggegevens beveiligen en elk vermoeden
          van onbevoegde toegang melden. Wie namens een organisatie optreedt, moet gemachtigd zijn
          om die organisatie te vertegenwoordigen. LabUnity kan de identiteit en de status van
          verkopers verifiëren en bewijsstukken opvragen alvorens verkopen toe te staan.
        </p>
        <p>
          Leden moeten de rechten van derden en de vertrouwelijkheid van communicatie eerbiedigen.
          Fraude, het zich uitgeven voor een ander, intimidatie, bedreigingen, ongevraagde
          commerciële berichten en onwettige inhoud zijn verboden. Profielen, advertenties,
          publicaties en berichten mogen geen patiëntendossiers, identificeerbare testresultaten of
          andere identificeerbare gezondheidsgegevens bevatten.
        </p>
      </>
    ),
  },
  {
    id: 'content-messaging',
    heading: 'Inhoud, berichtenverkeer en moderatie',
    content: (
      <>
        <p>
          Leden behouden hun rechten op hun inhoud. Zij verlenen LabUnity een niet-exclusief,
          royaltyvrij recht om die inhoud te hosten, weer te geven of te verzenden overeenkomstig de
          zichtbaarheidsinstellingen ervan, en om de technische aanpassingen aan te brengen die
          nodig zijn om de dienst te verlenen. Deze toestemming eindigt wanneer de inhoud wordt
          verwijderd, onder voorbehoud van tijdelijke back-ups en verplichte bewaarvereisten.
          Berichten zijn bestemd voor de gekozen ontvangers en de verwerking ervan wordt beschreven
          in het <PublicLink to={PRIVACY_PATH}>Privacybeleid</PublicLink>.
        </p>
        <p>
          Meld onwettige inhoud via onze{' '}
          <PublicLink to={CONTACT_SUPPORT_PATH}>supportpagina</PublicLink> en vermeld daarbij de precieze
          locatie ervan en waarom de inhoud onwettig is. Contactpunt in het kader van de DSA:{' '}
          {COMPANY.name}, {COMPANY.address}; aanvaarde talen: Engels, Frans en Nederlands.
          Afhankelijk van de ernst en de omstandigheden kan LabUnity inhoud verwijderen, de
          zichtbaarheid ervan verminderen, functies beperken of een account opschorten. Wanneer de
          wet dat vereist, zal LabUnity zijn beslissing toelichten en uitleggen hoe die kan worden
          aangevochten. Bezwaren kunnen worden ingediend via onze{' '}
          <PublicLink to={CONTACT_SUPPORT_PATH}>supportpagina</PublicLink> of per e-mail aan{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
      </>
    ),
  },
  {
    id: 'marketplace-sales',
    heading: 'Verkoop via de marketplace',
    content: (
      <>
        <p>
          Bij een aanbod van een derde wordt de verkoopovereenkomst gesloten met de verkoper die in
          het aanbod wordt vermeld. De verkoper is verantwoordelijk voor de beschrijving, de
          conformiteit, de levering, de retourzendingen en de garanties die onder zijn
          verplichtingen vallen. LabUnity blijft verantwoordelijk voor zijn eigen verplichtingen.
          Aanbiedingen die rechtstreeks door {COMPANY.name} worden verkocht, worden als zodanig
          aangeduid.
        </p>
        <p>
          Wanneer consumenten kunnen kopen, vermeldt de marketplace vóór het afrekenen of de
          verkoper zich als handelaar dan wel als particuliere verkoper heeft opgegeven, en hoe de
          relevante verplichtingen tussen de verkoper en LabUnity zijn verdeeld. Wanneer de
          verkoper een particulier is, zijn de rechten inzake consumentenbescherming uit het
          EU-recht die gelden voor overeenkomsten tussen handelaars en consumenten niet van
          toepassing op die verkoop. De belangrijkste rangschikkingsparameters en hun relatieve
          belang zijn beschikbaar vanuit de zoekresultaten. Betaalde plaatsingen worden aangeduid.
        </p>
        <p>
          Verkopers moeten elk product, de staat ervan, de prijs en de leveringsvoorwaarden
          nauwkeurig beschrijven. Namaakgoederen en onwettige aanbiedingen zijn verboden. Menselijke
          biologische stalen, geneesmiddelen en gevaarlijke stoffen zijn uitgesloten. Andere
          gereglementeerde producten zijn alleen toegestaan in uitdrukkelijk opengestelde
          categorieën en met inachtneming van de toepasselijke vereisten.
        </p>
      </>
    ),
  },
  {
    id: 'orders-payment',
    heading: 'Bestellingen, prijzen, betaling en klachten',
    content: (
      <>
        <p>
          Kopers kunnen hun bestelling nakijken en fouten corrigeren voordat zij die bevestigen. De
          totale prijs, de belastingen en de toepasselijke kosten worden meegedeeld voordat de koper
          zich verbindt. Consumentenprijzen zijn inclusief btw, voor zover verschuldigd. De knop
          voor een betalende bestelling geeft duidelijk aan dat er een betalingsverplichting is. Er
          wordt een bevestiging verstrekt op een duurzame gegevensdrager.
        </p>
        <p>
          Als de betaling geïntegreerd is, verwerkt Stripe de transacties volgens de weergegeven
          voorwaarden. Vergoedingen voor verkopers, uitbetalingen, terugbetalingen en
          accountbeperkingen worden uiteengezet in de toepasselijke verkopersvoorwaarden. Bij
          verkopen door derden nemen kopers contact op met de verkoper over levering,
          retourzendingen of garanties en kunnen zij contact opnemen met LabUnity voor problemen die
          verband houden met het platform.
        </p>
        <p>
          Consumenten die online goederen kopen bij een handelaar, beschikken doorgaans over 14
          kalenderdagen vanaf de ontvangst om de overeenkomst te herroepen, behoudens wettelijke
          uitzonderingen. De ontvanger van een herroepingsverzoek, de retourprocedure en eventuele
          rechtstreekse kosten van terugzending worden vóór de aankoop meegedeeld. De wettelijke
          garanties blijven van toepassing.
        </p>
      </>
    ),
  },
  {
    id: 'transport',
    heading: 'Transportdiensten',
    content: (
      <p>
        Wanneer transport wordt aangeboden onder de naam Global Medical Transport, wordt de
        overeenkomst gesloten met {COMPANY.name}. De prijs, de route, het tijdstip, de verpakking en
        de transportvoorwaarden worden vóór de boeking bevestigd. {COMPANY.name} factureert de
        dienst.
      </p>
    ),
  },
  {
    id: 'subscriptions',
    heading: 'Abonnementen en opzegging',
    content: (
      <>
        <p>
          {COMPANY.name} levert en factureert de LabUnity-abonnementen. De functionaliteiten, de
          prijs per periode, de betalingsfrequentie, de looptijd, de verlenging en de opzegging
          worden vóór de aankoop weergegeven en herhaald in de bevestiging op een duurzame
          gegevensdrager.
        </p>
        <p>
          Maandabonnementen worden telkens per maand gefactureerd en worden automatisch verlengd
          wanneer het aanbod daarin voorziet. Abonnees kunnen zonder boete opzeggen door een e-mail
          te sturen naar{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Verzoeken die vóór de volgende
          verlenging worden ontvangen, worden van kracht aan het einde van de lopende periode.
          LabUnity bevestigt de einddatum. De wettelijke rechten blijven van toepassing.
        </p>
        <p>
          Wanneer een zakelijk abonnement van drie maanden wordt aangeboden, worden de initiële
          looptijd, de totale prijs en het betalingsschema ervan vóór de aankoop weergegeven. Het
          abonnement eindigt automatisch bij het verstrijken ervan, tenzij het uitdrukkelijk wordt
          verlengd. De rechten op vervroegde beëindiging op grond van de overeenkomst of de wet
          blijven van toepassing.
        </p>
        <p>
          Voor dienstenovereenkomsten van bepaalde duur met consumenten die automatisch worden
          verlengd, wordt de verlengingsclausule weergegeven in het vereiste kader op de eerste
          bladzijde van de overeenkomst. Na de eerste automatische verlenging kunnen consumenten op
          elk moment zonder boete opzeggen. Een eventuele toepasselijke opzegtermijn bedraagt
          hoogstens twee maanden, en gunstigere voorwaarden van het aanbod blijven gelden.
        </p>
      </>
    ),
  },
  {
    id: 'withdrawal',
    heading: 'Herroeping en conformiteit van abonnementen',
    content: (
      <>
        <p>
          Consumenten beschikken doorgaans over 14 kalenderdagen vanaf de sluiting van een online
          abonnement om de overeenkomst te herroepen. Zij kunnen de herroepingsfunctie gebruiken
          wanneer die beschikbaar is, of een duidelijke verklaring sturen aan {COMPANY.name},{' '}
          {COMPANY.address}, of aan{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. LabUnity betaalt de verrichte
          betalingen terug binnen de wettelijke termijn, doorgaans via het oorspronkelijke
          betaalmiddel. Wanneer een consument uitdrukkelijk om een vroegtijdige uitvoering heeft
          verzocht, kan onder de wettelijke voorwaarden een evenredig bedrag verschuldigd zijn voor
          de reeds verleende diensten. De loutere activering doet het herroepingsrecht niet
          vervallen. De wettelijke rechtsmiddelen bij gebrek aan conformiteit blijven beschikbaar.
        </p>
        <p>
          <strong>Facultatief herroepingsformulier.</strong> Aan {COMPANY.name}, {COMPANY.address},{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Ik deel u hierbij mee dat ik de
          overeenkomst betreffende [goederen of dienst], besteld op [datum] of ontvangen op [datum],
          herroep. Naam, adres en datum [invullen wat van toepassing is]. Enkel ondertekenen bij
          indiening op papier.
        </p>
      </>
    ),
  },
  {
    id: 'changes-closure',
    heading: 'Wijzigingen, sluiting van het account en privacy',
    content: (
      <>
        <p>
          Wezenlijke wijzigingen worden vooraf op een duurzame gegevensdrager meegedeeld, samen met
          de datum van inwerkingtreding en de toepasselijke beëindigingsrechten. Prijsverhogingen
          voor abonnementen worden meegedeeld vóór de betrokken periode, zodat abonnees de
          verlenging kunnen weigeren. Waar relevant gelden specifieke regels voor zakelijke
          verkopers.
        </p>
        <p>
          Leden kunnen de sluiting van hun account aanvragen via onze{' '}
          <PublicLink to={CONTACT_SUPPORT_PATH}>supportpagina</PublicLink> of per e-mail aan{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. LabUnity licht de gevolgen toe
          voor hun gegevens, hun abonnement en hun lopende transacties. Door de sluiting gaan de
          rechten met betrekking tot bestellingen, garanties of terugbetalingen niet teniet. De
          verwerking van persoonsgegevens en de rechten van betrokkenen worden beschreven in het{' '}
          <PublicLink to={PRIVACY_PATH}>Privacybeleid</PublicLink>. Keuzes inzake cookies zijn beschikbaar in
          het <PublicLink to={`${PRIVACY_PATH}#cookies`}>Cookiebeleid</PublicLink>.
        </p>
      </>
    ),
  },
  {
    id: 'liability-disputes',
    heading: 'Aansprakelijkheid en geschillen',
    content: (
      <>
        <p>
          {COMPANY.name} is verantwoordelijk voor zijn verplichtingen overeenkomstig het
          toepasselijke recht. Dwingende rechten, wettelijke garanties en rechtsmiddelen blijven
          beschikbaar. Klachten over LabUnity kunnen worden gestuurd naar{' '}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Na een poging om het probleem
          rechtstreeks op te lossen, kunnen consumenten zich in voorkomend geval wenden tot de
          Belgische Consumentenombudsdienst (
          <a
            href="https://mediationconsommateur.be"
            target="_blank"
            rel="noopener noreferrer"
          >
            mediationconsommateur.be
          </a>
          ). Het Belgische recht is van toepassing, onder voorbehoud van de dwingende bescherming
          die geldt in het land van de gewone verblijfplaats van de consument. De rechterlijke
          bevoegdheid wordt bepaald volgens de toepasselijke regels.
        </p>
      </>
    ),
  },
];
