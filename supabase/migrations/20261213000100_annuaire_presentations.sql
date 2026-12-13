-- NAFA Invest : présentations de départ des sociétés cotées (modifiables par
-- l'équipe dans l'Espace équipe). Sites web renseignés seulement lorsqu'ils
-- sont connus avec certitude ; les autres sont à compléter par l'équipe.

insert into public.company_profiles (symbol, description, website, updated_by)
select v.symbol, v.description, v.website, null
from (values
  ('ABJC', 'Servair Abidjan assure la restauration à bord des avions (catering aérien) et des services associés à l’aéroport d’Abidjan.', null),
  ('BBGC', 'Bridge Bank Group Côte d’Ivoire est une banque commerciale ivoirienne au service des entreprises, des PME et des particuliers.', 'https://www.bridgebankgroup.com'),
  ('BICB', 'La Banque Internationale pour l’Industrie et le Commerce du Bénin (BIIC) est une banque commerciale béninoise, active auprès des entreprises et des particuliers.', null),
  ('BICC', 'BICI Côte d’Ivoire (ex-BICICI) est l’une des plus anciennes banques commerciales de Côte d’Ivoire.', null),
  ('BNBC', 'Bernabé Côte d’Ivoire distribue des matériaux de construction, de la quincaillerie et des fournitures industrielles.', null),
  ('BOAB', 'Bank of Africa Bénin est la filiale béninoise du groupe Bank of Africa, banque de détail et d’entreprises.', 'https://www.boabenin.com'),
  ('BOABF', 'Bank of Africa Burkina Faso est la filiale burkinabè du groupe Bank of Africa, banque de détail et d’entreprises.', 'https://www.bank-of-africa.net'),
  ('BOAC', 'Bank of Africa Côte d’Ivoire est la filiale ivoirienne du groupe Bank of Africa, banque de détail et d’entreprises.', 'https://www.bank-of-africa.net'),
  ('BOAM', 'Bank of Africa Mali est la filiale malienne du groupe Bank of Africa, banque de détail et d’entreprises.', 'https://www.bank-of-africa.net'),
  ('BOAN', 'Bank of Africa Niger est la filiale nigérienne du groupe Bank of Africa, banque de détail et d’entreprises.', 'https://www.bank-of-africa.net'),
  ('BOAS', 'Bank of Africa Sénégal est la filiale sénégalaise du groupe Bank of Africa, banque de détail et d’entreprises.', 'https://www.bank-of-africa.net'),
  ('CABC', 'Sicable fabrique des câbles électriques et téléphoniques en Côte d’Ivoire.', null),
  ('CBIBF', 'Coris Bank International est une banque burkinabè présente dans plusieurs pays de l’UEMOA, tournée vers les PME et les particuliers.', null),
  ('CFAC', 'CFAO Motors Côte d’Ivoire distribue des véhicules neufs, des pièces détachées et assure l’après-vente.', null),
  ('CIEC', 'La Compagnie Ivoirienne d’Électricité (CIE) assure la production, le transport et la distribution d’électricité en Côte d’Ivoire, en concession.', 'https://www.cie.ci'),
  ('ECOC', 'Ecobank Côte d’Ivoire est la filiale ivoirienne du groupe panafricain Ecobank.', 'https://ecobank.com'),
  ('ETIT', 'Ecobank Transnational Incorporated (ETI) est la société mère du groupe bancaire panafricain Ecobank, présent dans plus de 30 pays.', 'https://ecobank.com'),
  ('FTSC', 'Filtisac fabrique des emballages (sacs tissés et en fibres) pour l’agro-industrie et l’industrie.', null),
  ('LNBB', 'La Loterie Nationale du Bénin organise les jeux de hasard et paris au Bénin.', null),
  ('NEIC', 'NEI-CEDA édite et distribue des livres scolaires et généraux en Côte d’Ivoire.', null),
  ('NSBC', 'NSIA Banque Côte d’Ivoire est la banque du groupe NSIA, active auprès des particuliers et des entreprises.', null),
  ('NTLC', 'Nestlé Côte d’Ivoire produit et commercialise des produits alimentaires (bouillons culinaires, boissons, céréales…).', null),
  ('ONTBF', 'Onatel est l’opérateur historique des télécommunications au Burkina Faso (mobile sous la marque Moov Africa, fixe et internet).', 'https://www.onatel.bf'),
  ('ORAC', 'Orange Côte d’Ivoire est un opérateur de télécommunications : téléphonie mobile, internet, fixe et services financiers mobiles.', 'https://www.orange.ci'),
  ('ORGT', 'Oragroup est la société mère du groupe bancaire Orabank, présent dans une douzaine de pays d’Afrique de l’Ouest et centrale.', 'https://www.orabank.net'),
  ('PALC', 'Palm Côte d’Ivoire (PALMCI) produit de l’huile de palme brute à partir de plantations industrielles et villageoises.', null),
  ('PRSC', 'Tractafric Motors Côte d’Ivoire distribue des véhicules, des engins et assure l’après-vente.', null),
  ('SAFC', 'Safca Côte d’Ivoire est une société de crédit-bail et de financement d’équipements.', null),
  ('SCRC', 'Sucrivoire produit et commercialise du sucre en Côte d’Ivoire.', null),
  ('SDCC', 'La Sodeci assure la production et la distribution d’eau potable en Côte d’Ivoire, en concession.', null),
  ('SDSC', 'Africa Global Logistics Côte d’Ivoire (ex-Bolloré Transport & Logistics) est spécialisée dans la logistique, le transit et la manutention.', 'https://www.aglgroup.com'),
  ('SEMC', 'Eviosys Packaging SIEM fabrique des emballages métalliques (boîtes de conserve, fûts) en Côte d’Ivoire.', null),
  ('SGBC', 'Société Générale Côte d’Ivoire est l’une des principales banques du pays, filiale du groupe Société Générale.', 'https://societegenerale.ci'),
  ('SHEC', 'Vivo Energy Côte d’Ivoire distribue des carburants et lubrifiants sous la marque Shell.', 'https://www.vivoenergy.com'),
  ('SIBC', 'La Société Ivoirienne de Banque (SIB) est une banque commerciale ivoirienne, filiale du groupe Attijariwafa bank.', 'https://www.sib.ci'),
  ('SICC', 'Sicor (Société Ivoirienne de Coco Râpé) transforme la noix de coco, notamment en coco râpé.', null),
  ('SIVC', 'Erium (ex-Air Liquide Côte d’Ivoire) produit et distribue des gaz industriels et médicaux.', null),
  ('SLBC', 'Solibra produit et distribue des boissons (bières, boissons gazeuses) en Côte d’Ivoire.', null),
  ('SMBC', 'La Société Multinationale de Bitumes (SMB) produit du bitume et des produits pétroliers spéciaux en Côte d’Ivoire.', null),
  ('SNTS', 'Sonatel est l’opérateur de télécommunications leader au Sénégal (marque Orange), également présent au Mali, en Guinée, en Guinée-Bissau et en Sierra Leone.', 'https://www.sonatel.sn'),
  ('SOGC', 'La SOGB exploite des plantations d’hévéa et de palmier à huile et produit du caoutchouc naturel en Côte d’Ivoire.', null),
  ('SPHC', 'Saph exploite des plantations d’hévéa et produit du caoutchouc naturel en Côte d’Ivoire.', null),
  ('STAC', 'Setao est une entreprise de travaux publics et de génie civil en Côte d’Ivoire.', null),
  ('STBC', 'Sitab fabrique et commercialise des cigarettes en Côte d’Ivoire.', null),
  ('TTLC', 'TotalEnergies Marketing Côte d’Ivoire distribue des carburants, lubrifiants et gaz via son réseau de stations-service.', 'https://www.totalenergies.ci'),
  ('TTLS', 'TotalEnergies Marketing Sénégal distribue des carburants, lubrifiants et gaz via son réseau de stations-service.', 'https://www.totalenergies.sn'),
  ('UNLC', 'Unilever Côte d’Ivoire produit et commercialise des produits d’hygiène, d’entretien et alimentaires.', null),
  ('UNXC', 'Uniwax fabrique des tissus imprimés de type wax en Côte d’Ivoire.', null)
) as v(symbol, description, website)
where exists (select 1 from public.listed_companies c where c.symbol = v.symbol)
on conflict (symbol) do nothing;
