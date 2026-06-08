export type LangPageProps = {
  params: Promise<{
    lang: string;
  }>;
};

export type LangIdPageProps = {
  params: Promise<{
    lang: string;
    id: string;
  }>;
};

export type UserStatusDict = {
  checking: string;
  guest: string;
  login: string;
  loggedIn: string;
  logout: string;
};

export type EventSakePageProps = {
  params: Promise<{
    lang: string;
    id: string;
    sakeId: string;
  }>;
};

export type FixedNavDict = {
  home: string;
  search: string;
  posts: string;
  learn: string;
};

export type LoginDict = {
  title: string;
  lead: string;
};

export type MyPageDict = {
  title: string;
  loginRequiredLead: string;
  eventsLink: string;
  loadError: string;
  loggedIn: string;
  savedNotesTitle: string;
  noNotes: string;
  sakeNameUnset: string;
  brewery: string;
  unset: string;
  event: string;
  eventDetail: string;
  rating: string;
  unrated: string;
  aroma: string;
  taste: string;
  wantToDrinkAgain: string;
  yes: string;
  no: string;
  memo: string;
  empty: string;
};

export type PostDetailDict = {
  backToPosts: string;
  sakeNameUnset: string;
  event: string;
  rating: string;
  unrated: string;
  tastingMemo: string;
  aroma: string;
  taste: string;
  memo: string;
  empty: string;
  wantToDrinkAgain: string;
  yes: string;
  no: string;
  brewery: string;
  recordedAt: string;
};

export type SakeDetailDict = {
  breweryInfoLink: string;
  learnTitle: string;
  tastingNoteTitle: string;
  tastingNoteEventOnly: string;
  backToEvent: string;
};

export type SearchPageDict = {
  title: string;
  searching: string;
  searchError: string;
  noResults: string;
};

export type SearchBarDict = {
  placeholder: string;
  clearLabel: string;
  submit: string;
};

export type SearchResultCardDict = {
  myBest: string;
  breweryUnset: string;
  wantToDrinkAgain: string;
};

export type LearnPageDict = {
  title: string;
  lead: string;
  searchPlaceholder: string;
  searchButton: string;
  clearSearch: string;
  all: string;
  empty: string;
  error: string;
};

export type LearnCategoryLabels = {
  all: string;
  tokutei: string;
  yeast: string;
  moto: string;
  pressing: string;
  filtration: string;
  pasteurization: string;
  seasonal: string;
  rice: string;
  basic: string;
};

export type EventsPageDict = {
  title: string;
  lead: string;
  empty: string;
  noDate: string;
};

export type BreweryPageDict = {
  backToEvent: string;
  backToEvents: string;
  addressUnset: string;
  toji: string;
  officialSite: string;
  sakeListTitle: string;
  noSakes: string;
};

export type LoginFormDict = {
  emailRequired: string;
  emailSent: string;
  googleLogin: string;
  emailPlaceholder: string;
  sending: string;
  sendLoginMail: string;
};
export type TastingNoteFormDict = {
  checkingLogin: string;
  loginRequiredTitle: string;
  loginRequiredLead: string;
  loginButton: string;
  saveFailedPrefix: string;
  saved: string;
  aroma: string;
  aromaPlaceholder: string;
  taste: string;
  tastePlaceholder: string;
  rating: string;
  wantAgain: string;
  makePublic: string;
  memo: string;
  saving: string;
  save: string;
};

export type EventPostsDict = {
  title: string;
  loadError: string;
  empty: string;
  author: string;
  participant: string;
  sakeUnset: string;
  rating: string;
  unrated: string;
  aroma: string;
  taste: string;
  memo: string;
  wantAgain: string;
  yes: string;
  no: string;
};
export type SakeProfileDict = {
  title: string;
  labels: {
    name: string;
    type_label: string;
    brewery: string;
    rice: string;
    polishing_ratio: string;
    alcohol: string;
    sake_meter_value: string;
    acidity: string;
    amino_acid: string;
    yeast: string;
    description: string;
  };
  typeLabels: Record<string, string>;
  riceLabels: Record<string, string>;
  yeastLabels: Record<string, string>;
};

export type PostsPageDict = {
  title: string;
  lead: string;
  tastingTitle: string;
};

export type SakeCreateFormDict = {
  title: string;

  nameLabel: string;
  namePlaceholder: string;

  breweryLabel: string;
  breweryPlaceholder: string;
  breweryHelp: string;

  typeLabel: string;
  typePlaceholder: string;

  alcoholPercent: string;
  yeast: string;
  yeastPlaceholder: string;

  rice: string;
  ricePlaceholder: string;
  riceNote: string;
  riceNotePlaceholder: string;

  polishingRatio: string;
  polishingNote: string;
  polishingNotePlaceholder: string;

  sakeMeterValue: string;
  sakeMeterPlaceholder: string;

  acidity: string;
  aminoAcid: string;

  labelImageUrl: string;
  labelImageUrlPlaceholder: string;

  description: string;
  descriptionPlaceholder: string;

  loadingMaster: string;
  loginRequired: string;
  nameRequired: string;
  breweryRequired: string;
  brewerySearchFailed: string;
  breweryInsertFailed: string;
  saveFailed: string;
  saveSuccess: string;

  submit: string;
  saving: string;
};

export type Dict = {
  login: LoginDict;
  userStatus: UserStatusDict;
  fixedNav: FixedNavDict;
  myPage: MyPageDict;
  postDetail: PostDetailDict;
  sakeDetail: SakeDetailDict;
  searchPage: SearchPageDict;
  searchBar: SearchBarDict;
  searchResultCard: SearchResultCardDict;
  learnPage: LearnPageDict;
  learnCategoryLabels: LearnCategoryLabels;
  eventsPage: EventsPageDict;
  breweryPage: BreweryPageDict;
  loginForm: LoginFormDict;
  tastingNoteForm: TastingNoteFormDict;
  eventPosts: EventPostsDict;
  sakeProfile: SakeProfileDict;
  postsPage: PostsPageDict;
  sakeCreateForm: SakeCreateFormDict;
};
