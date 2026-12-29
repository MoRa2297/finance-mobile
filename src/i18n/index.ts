import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import commonIt from './it/common.json';
import commonEn from './en/common.json';

import loginIt from './it/loginPage.json';
import loginEn from './en/loginPage.json';

import registerIt from './it/registerPage.json';
import registerEn from './en/registerPage.json';

import homeIt from './it/homePage.json';
import homeEn from './en/homePage.json';

import expensesIt from './it/expensesPage.json';
import expensesEn from './en/expensesPage.json';

import settingsIt from './it/settingsPage.json';
import settingsEn from './en/settingsPage.json';

import categoriesIt from './it/categoriesPage.json';
import categoriesEn from './en/categoriesPage.json';

import bankAccountsIt from './it/bankAccountsPage.json';
import bankAccountsEn from './en/bankAccountsPage.json';

import bankCardsIt from './it/bankCardsPage.json';
import bankCardsEn from './en/bankCardsPage.json';

import profilePageIt from './it/profilePage.json';
import profilePageEn from './en/profilePage.json';

import transactionIt from './it/transactionPage.json';
import transactionEn from './en/transactionPage.json';

import recurringRulesIt from './it/recurringRulesPage.json';
import recurringRulesEn from './en/recurringRulesPage.json';

import budgetsIt from './it/budgetsPage.json';
import budgetsEn from './en/budgetsPage.json';

import validationEn from './en/validation.json';
import validationIt from './it/validation.json';

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

const DEFAULT_LANG = 'en';

export const LANGUAGE_STORAGE_KEY = 'language';

const i18nResources = {
  it: {
    common: commonIt,
    loginPage: loginIt,
    registerPage: registerIt,
    homePage: homeIt,
    expensesPage: expensesIt,
    settingsPage: settingsIt,
    categoriesPage: categoriesIt,
    bankAccountPage: bankAccountsIt,
    bankCardsPage: bankCardsIt,
    profilePage: profilePageIt,
    transactionPage: transactionIt,
    recurringRulesPage: recurringRulesIt,
    budgetsPage: budgetsIt,
    validation: validationIt,
  },
  en: {
    common: commonEn,
    loginPage: loginEn,
    registerPage: registerEn,
    homePage: homeEn,
    expensesPage: expensesEn,
    settingsPage: settingsEn,
    categoriesPage: categoriesEn,
    bankAccountPage: bankAccountsEn,
    bankCardsPage: bankCardsEn,
    profilePage: profilePageEn,
    transactionPage: transactionEn,
    recurringRulesPage: recurringRulesEn,
    budgetsPage: budgetsEn,
    validation: validationEn,
  },
};

/**
 * Gets preferred system locale code, country code and phone prefix.
 * If not found fallback to defaults.
 */
const getSystemLocale = () => {
  const locales = Localization.getLocales();
  const lang =
    locales.length < 1 ? DEFAULT_LANG : (locales[0].languageCode as I18NLang);

  return {
    lang,
  };
};

export type I18NLang = keyof typeof i18nResources;

i18next
  .use({
    // Dumb languageDetector just to stop some annoying console warnings
    type: 'languageDetector',
    async: true,
    init: () => {},
    detect: async (cb: (language: string) => void) => {
      const locale = getSystemLocale();
      try {
        const language = await AsyncStorage.getItem('language');
        cb(language || locale.lang);
      } catch (_) {
        cb(locale.lang);
      }
    },
    cacheUserLanguage: async (language: string) => {
      try {
        await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      } catch (e) {
        if (__DEV__) console.warn('Failed to persist language', e);
      }
    },
  })
  .use(initReactI18next)
  .init({
    ns: [
      'common',
      'validation',
      'loginPage',
      'registerPage',
      'homePage',
      'expensesPage',
      'settingsPage',
      'categoriesPage',
      'bankAccountPage',
      'bankCardsPage',
      'transactionPage',
      'recurringRulesPage',
      'budgetsPage',
      'profilePage',
    ],
    // TODO compatibilityJSON: 'v3',
    fallbackLng: DEFAULT_LANG,
    resources: i18nResources,
    debug: false,
    defaultNS: 'common', // default namespace
    react: {
      useSuspense: false,
    },
    interpolation: {
      escapeValue: false,
    },
  });

export const i18n = i18next;
