// Auth Routes
import { LoginPage as AuthLogin } from "./auth/Login/LoginPage";
import { RegisterPage as AuthRegister } from "./auth/Register/RegisterPage";
import { RecoveryPage as AuthRecovery } from "./auth/Recovery/RecoveryPage";

// User Routes
import { HomePage as UserHome } from "./user/Home/HomePage";
import { CatalogPage as UserCatalog } from "./user/Catalog/CatalogPage";
import { AdultPage as UserAdult } from "./user/Adult/AdultPage";
import { SearchPage as UserSearch } from "./user/Search/SearchPage";
import { SeasonsPage as UserSeasons } from "./user/Seasons/SeasonsPage";
import { SchedulePage as UserSchedule } from "./user/Schedule/SchedulePage";
import { AnimePage as UserAnime } from "./user/Anime/AnimePage";
import { WatchPage as UserWatch } from "./user/Watch/WatchPage";
import { WatchlistPage as UserWatchlist } from "./user/Watchlist/WatchlistPage";
import { FavoritesPage as UserFavorites } from "./user/Favorites/FavoritesPage";
import { HistoryPage as UserHistory } from "./user/History/HistoryPage";
import { SettingsPage as UserSettings } from "./user/Settings/SettingsPage";
import { LinkPage as UserLink } from "./user/Link/LinkPage";
import { MangaCatalogPage as UserMangaCatalog } from "./user/Manga/MangaCatalogPage";
import { MangaPage as UserManga } from "./user/Manga/MangaPage";
import { MangaLibraryPage as UserMangaLibrary } from "./user/Manga/MangaLibraryPage";
import { MangaReaderPage as UserMangaReader } from "./user/Manga/MangaReaderPage";

// Admin Routes
import { HomePage as AdminHome } from "./admin/Home/HomePage";
import { CatalogPage as AdminCatalog } from "./admin/Catalog/CatalogPage";
import { EpisodesPage as AdminEpisodes } from "./admin/Episodes/EpisodesPage";
import { MangaPage as AdminManga } from "./admin/Manga/MangaPage";
import { MangaChaptersPage as AdminMangaChapters } from "./admin/Manga/MangaChaptersPage";
import { CommentsPage as AdminComments } from "./admin/Comments/CommentsPage";
import { AccountsPage as AdminAccounts } from "./admin/Accounts/AccountsPage";
import { LogsPage as AdminLogs } from "./admin/Logs/LogsPage";
import { JobsPage as AdminJobs } from "./admin/Jobs/JobsPage";
import { PlansPage as AdminPlans } from "./admin/Plans/PlansPage";
import { SubscribersPage as AdminSubscribers } from "./admin/Subscribers/SubscribersPage";
import { SettingsPage as AdminSettings } from "./admin/Settings/SettingsPage";


export const Auth = {
  Pages: {
    Login: AuthLogin,
    Register: AuthRegister,
    Recovery: AuthRecovery,
  }
};

export const User = {
  Pages: {
    Home: UserHome,
    Catalog: UserCatalog,
    Adult: UserAdult,
    Search: UserSearch,
    Seasons: UserSeasons,
    Schedule: UserSchedule,
    Anime: UserAnime,
    Watch: UserWatch,
    Watchlist: UserWatchlist,
    Favorites: UserFavorites,
    History: UserHistory,
    Settings: UserSettings,
    Link: UserLink,
    MangaCatalog: UserMangaCatalog,
    Manga: UserManga,
    MangaLibrary: UserMangaLibrary,
    MangaReader: UserMangaReader,
  }
};

export const Admin = {
  Pages: {
    Home: AdminHome,
    Catalog: AdminCatalog,
    Episodes: AdminEpisodes,
    Manga: AdminManga,
    MangaChapters: AdminMangaChapters,
    Accounts: AdminAccounts,
    Comments: AdminComments,
    Logs: AdminLogs,
    Jobs: AdminJobs,
    Plans: AdminPlans,
    Subscribers: AdminSubscribers,
    Settings: AdminSettings,
  }
};
