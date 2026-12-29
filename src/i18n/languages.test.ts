import { i18n } from '.';

const getTextKeys = (texts: object, parentKey = ''): string[] =>
  Object.entries(texts).flatMap(([key, text]) =>
    typeof text === 'object'
      ? getTextKeys(text, `${parentKey}${key}.`)
      : `${parentKey}${key}`,
  );

describe('the texts of the app', () => {
  it('are the same ones in English and in Italian', () => {
    const { en, it: italian } = i18n.services.resourceStore.data;

    expect(getTextKeys(italian).sort()).toEqual(getTextKeys(en).sort());
  });
});
