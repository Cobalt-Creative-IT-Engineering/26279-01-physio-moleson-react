import { useEffect } from "react";
import { useGlobalOptions } from "../hooks/useWordPress";
import { PageBanner } from "../components/layout";
import { SITE_CONFIG } from "../config/site";
import { setPageMeta } from "../lib/meta";

/**
 * Conditions d'utilisation et protection des données. Texte juridique écrit
 * ici (pas de page WordPress, à la demande du client) ; seules les
 * coordonnées du responsable (section 2.1) viennent des options globales ACF.
 * Liée depuis la bannière des cookies et le pied de page.
 *
 * Le texte décrit ce que le site fait RÉELLEMENT : la LPD (art. 19) impose
 * une information exacte, avec les prestataires et les pays de destination.
 * Ajouter un service tiers au site (statistiques, vidéo intégrée, nouveau
 * formulaire…) = le décrire ici. Modifier le texte = mettre à jour MISE_A_JOUR.
 */
const MISE_A_JOUR = "4 décembre 2026";

export function ConditionsPage() {
  const { data: g } = useGlobalOptions();
  const adresse = [...(g?.addresses ?? [])]
    .sort((x, y) => x.street.localeCompare(y.street, "fr", { numeric: true }))[0];

  useEffect(() => {
    setPageMeta({
      title: "Conditions d'utilisation et protection des données",
      description: "Conditions d'utilisation du site et déclaration de protection des données de Physio du Moléson.",
    });
  }, []);

  return (
    <>
      <PageBanner title="Conditions d'utilisation et protection des données" />
      <section className="section-y">
        <div className="container-x max-w-[860px] prose-custom">
          <p className="text-muted">Dernière mise à jour : {MISE_A_JOUR}</p>

          <h2>1. Généralités</h2>
          <p>
            En utilisant ce site internet, vous acceptez les présentes conditions d'utilisation. La
            déclaration de protection des données ci-après vous informe, conformément à la loi fédérale
            sur la protection des données du 25 septembre 2020 (LPD), des données traitées lors de votre
            visite, de leur utilisation et des prestataires qui y ont accès.
          </p>

          <h2>2. Protection des données</h2>

          <h3>2.1 Responsable du traitement</h3>
          <p>
            Le responsable du traitement de vos données est :
          </p>
          {/* Coordonnées : options globales ACF. */}
          <p>
            {SITE_CONFIG.name}
            {adresse && (
              <>
                <br />
                {adresse.street}
                <br />
                {adresse.postcode} {adresse.city}
              </>
            )}
            {g?.email && (
              <>
                <br />
                <a href={`mailto:${g.email}`}>{g.email}</a>
              </>
            )}
          </p>
          <p>
            Pour toute question sur vos données ou pour exercer vos droits, écrivez-nous à cette adresse.
          </p>

          <h3>2.2 Consultation du site</h3>
          <p>
            Lorsque vous consultez le site, le serveur enregistre automatiquement des données techniques
            nécessaires à son fonctionnement et à sa sécurité : adresse IP, date et heure, page demandée,
            type de navigateur et de système d'exploitation. Ces journaux sont tenus par notre hébergeur,
            en Suisse, et conservés pour une durée limitée.
          </p>

          <h3>2.3 Cookies et stockage dans votre navigateur</h3>
          <p>
            Ce site ne dépose lui-même <strong>aucun cookie de suivi, de publicité ou de mesure
            d'audience</strong>. Il enregistre seulement dans le stockage local de votre navigateur :
          </p>
          <ul>
            <li>votre réponse au message d'information affiché lors de votre première visite, pour ne pas
              vous le présenter à nouveau ;</li>
            <li>une copie du contenu public des pages (textes et images du site), conservée au plus sept
              jours, pour accélérer l'affichage. Elle ne contient aucune donnée vous concernant.</li>
          </ul>
          <p>
            Vous pouvez effacer ces informations à tout moment depuis les réglages de votre navigateur
            (« effacer les données de navigation »). Certains services intégrés au site, décrits au
            point 2.6, peuvent déposer leurs propres cookies.
          </p>

          <h3>2.4 Formulaire de contact</h3>
          <p>
            Lorsque vous nous écrivez par le formulaire de contact, nous recevons votre nom, votre
            adresse e-mail, votre numéro de téléphone si vous l'indiquez, et votre message. Ces données
            nous sont transmises par e-mail et servent uniquement à répondre à votre demande. Elles sont
            conservées le temps nécessaire à son traitement.
          </p>
          <p>
            Merci de ne pas transmettre d'informations médicales par ce formulaire : elles seront
            échangées de vive voix ou lors de votre rendez-vous, dans le respect du secret
            professionnel.
          </p>
          <p>
            Pour protéger le formulaire contre les envois automatisés, nous utilisons le service
            Cloudflare Turnstile, qui analyse des données techniques (adresse IP, caractéristiques du
            navigateur) afin de distinguer un visiteur d'un robot.
          </p>

          <h3>2.5 Prise de rendez-vous</h3>
          <p>
            La réservation des séances Sensopro se fait par un module de réservation installé sur notre
            site et hébergé en Suisse. Nous traitons les données que vous y saisissez (nom, coordonnées,
            date et heure choisies) pour gérer votre rendez-vous et vous envoyer les confirmations et
            rappels. Si un paiement en ligne vous est proposé, il est traité par le prestataire de
            paiement indiqué lors de la réservation, selon ses propres conditions.
          </p>
          <p>
            Les rendez-vous de physiothérapie se prennent sur la plateforme externe Tbooking, accessible
            par les boutons « Prendre rendez-vous ». Les données que vous y saisissez sont traitées
            selon la déclaration de protection des données de cette plateforme.
          </p>

          <h3>2.6 Prestataires et services tiers</h3>
          <p>
            Pour faire fonctionner le site, nous faisons appel aux prestataires suivants, qui traitent
            des données uniquement pour les besoins indiqués :
          </p>
          <ul>
            <li><strong>Infomaniak Network SA</strong> (Genève, Suisse) : hébergement du site et
              acheminement des e-mails. Pays : Suisse.</li>
            <li><strong>Cloudflare, Inc.</strong> : protection anti-spam du formulaire de contact
              (Turnstile). Pays : États-Unis.</li>
            <li><strong>Google</strong> : polices de caractères (Google Fonts), chargées à chaque visite,
              ce qui transmet votre adresse IP à Google ; carte de la page Contact (Google Maps), qui
              peut déposer des cookies de Google. Pays : États-Unis.</li>
          </ul>
          <p>
            Les liens vers des services externes (Tbooking, WhatsApp, réseaux sociaux) ne transmettent
            aucune donnée tant que vous ne cliquez pas dessus. Une fois sur ces services, leurs propres
            conditions s'appliquent.
          </p>
          <p>
            Nous ne vendons pas vos données et ne les communiquons à aucun autre tiers, sauf obligation
            légale.
          </p>

          <h3>2.7 Transfert de données à l'étranger</h3>
          <p>
            Les services de Cloudflare et de Google mentionnés ci-dessus peuvent entraîner un transfert
            de données techniques vers les États-Unis. Ces transferts reposent sur le Swiss-U.S. Data
            Privacy Framework ou, à défaut, sur des clauses contractuelles types reconnues par le Préposé
            fédéral à la protection des données et à la transparence (PFPDT).
          </p>

          <h3>2.8 Sécurité des données</h3>
          <p>
            Nous mettons en œuvre des mesures techniques et organisationnelles appropriées afin
            d'assurer un niveau de sécurité adapté au risque, conformément à l'art. 8 LPD. Le site est
            accessible uniquement en connexion chiffrée (HTTPS).
          </p>

          <h3>2.9 Vos droits</h3>
          <p>
            Conformément aux art. 25 ss LPD, vous disposez notamment des droits suivants :
          </p>
          <ul>
            <li>droit d'accès aux données vous concernant ;</li>
            <li>droit de rectification des données inexactes ;</li>
            <li>droit à l'effacement, sous réserve des obligations légales de conservation ;</li>
            <li>droit de vous opposer à un traitement ;</li>
            <li>droit à la remise ou à la transmission de vos données, dans les cas prévus par la loi.</li>
          </ul>
          <p>
            Pour exercer ces droits, écrivez-nous à l'adresse indiquée au point 2.1. Si vous estimez que
            vos données ne sont pas traitées conformément à la loi, vous pouvez vous adresser au Préposé
            fédéral à la protection des données et à la transparence (PFPDT).
          </p>

          <h2>3. Droit d'auteur</h2>
          <p>
            Les textes, photographies, vidéos et éléments graphiques de ce site sont protégés par le
            droit d'auteur. Toute reproduction ou réutilisation, totale ou partielle, nécessite l'accord
            préalable de leurs titulaires.
          </p>

          <h2>4. Responsabilité</h2>
          <p>
            Les informations publiées sur ce site sont fournies à titre indicatif et ne remplacent pas
            une consultation. Le propriétaire du site ne saurait être tenu responsable d'un quelconque
            préjudice pouvant être causé par l'utilisation du site, sous réserve des cas de dol ou de
            faute grave. Il décline également toute responsabilité quant au contenu des sites auxquels
            il renvoie, sous la même réserve.
          </p>

          <h2>5. For juridique</h2>
          <p>
            Le droit suisse est applicable. Tout litige concernant l'interprétation ou l'exécution des
            présentes conditions d'utilisation est du ressort du tribunal compétent au domicile du
            propriétaire du site, sous réserve des fors impératifs ou semi-impératifs prévus par la loi.
            Le for juridique est à Bulle, Suisse.
          </p>

          <h2>6. Modifications</h2>
          <p>
            Les présentes conditions peuvent être modifiées en tout temps, notamment si le site évolue
            ou si la loi change. La version publiée sur cette page fait foi, avec sa date de dernière
            mise à jour.
          </p>
        </div>
      </section>
    </>
  );
}
