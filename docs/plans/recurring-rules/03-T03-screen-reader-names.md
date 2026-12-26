# T03 · Nomi per il lettore di schermo nei pezzi condivisi

**Stato:** pianificato · **Approvato:** 2026-12-26, con il sì del dev all'elenco dei compiti, modo `tutto`
· **Ordine:** dopo T02, prima di T04 · **Dipende da:** niente
· [Struttura](00-STRUCTURE.md) · [Architettura](00-architecture.md) · [Indice](00-INDEX.md)

## Obiettivo

**Sette pezzi condivisi dicono al lettore di schermo come si chiamano e in che stato sono.**
Il lettore di schermo è la voce del telefono che legge gli elementi: VoiceOver su iPhone,
TalkBack su Android. La lista (T04), il menu della riga (T05) e il modulo (T06) usano questi pezzi.

L'aspetto non cambia. Cambiano solo due testi visibili, che oggi mancano: "Salva" e "Fatto".

## Che cosa cambia

| Pezzo | Oggi | Dopo | Prova |
| --- | --- | --- | --- |
| `SliderBar` | Non dice quale scheda è scelta | Ogni scheda è un pulsante, e quella scelta è "selezionata" | `SliderBar.tsx:44-53` |
| `OptionsButton` | È un'icona senza nome | È un pulsante, e accetta un nome facoltativo | `OptionsButton.tsx:20-22` |
| `EmptyData` | Il riquadro intero è un elemento solo, e "Riprova" è dentro | Il testo è un elemento, "Riprova" è un altro | `EmptyData.tsx:69-73`, `:90-102` |
| `SelectInput` | Quando è pieno mostra solo il valore: "Casa" | Nome e valore: "Seleziona la categoria..., Casa" | `SelectInput.tsx:51-80` |
| `DateInputField` | Lo stesso: solo la data | Nome e valore | `DateInputField.tsx:43-45` |
| `InputIconField` | Quando è pieno dice solo il suo contenuto | Il nome è il `placeholder`, il contenuto resta il valore | `InputIconField.tsx:39-52` |
| `Header` | La freccia "indietro" è un'icona senza nome | È un pulsante che si chiama "Indietro" | `Header.tsx:66-75` |
| `common.json` | `save` e `done` non ci sono, in nessuna lingua | "Salva" e "Fatto", "Save" e "Done" | `common:save` in sei file, `done` in `DatePickerSheet.tsx:119` |

## Lavoro

- [ ] `common.json`, in italiano e in inglese: `save`, `done`, `back`.
- [ ] `SliderBar`: `accessibilityRole="button"` e `accessibilityState={{ selected: isSelected }}` su ogni scheda.
- [ ] `OptionsButton`: `accessibilityRole="button"` e la prop facoltativa `accessibilityLabel`, lo stesso nome che usa `IconButton`.
- [ ] `EmptyData`: icona, titolo e sottotitolo entrano in un riquadro interno. Il codice è sotto.
- [ ] `SelectInput` e `DateInputField`: ruolo di pulsante, e un nome con `placeholder` e valore insieme.
- [ ] `DateInputField`: `placeholder` diventa obbligatorio, senza il testo inglese fisso. Chi lo usa lo passa già.
- [ ] `InputIconField`: `accessibilityLabel={placeholder}`.
- [ ] `Header`: ruolo di pulsante e `accessibilityLabel={t('common:back')}` sulla freccia. Il ruolo va anche sul "indietro" scritto, che ha già il suo testo come nome. `t('common:back')` sostituisce anche il `'Back'` fisso (`Header.tsx:62`).
- [ ] I test della tabella sotto.

### `EmptyData`: come si separa "Riprova"

Su iPhone un elemento `accessible` raccoglie tutto quello che contiene (documentazione di
React Native). Per questo `accessible` passa dal riquadro esterno a quello interno.

```tsx
<View style={[styles.container, variantStyle, style]}>
  <View
    style={styles.message}
    accessible
    accessibilityRole="summary"
    accessibilityLabel={a11yLabel}>
    {/* icona, titolo, sottotitolo: come oggi */}
  </View>
  {/* il pulsante: come oggi */}
</View>
```

```ts
message: { alignSelf: 'stretch', alignItems: 'center', gap: 12 },
```

`alignSelf: 'stretch'` serve. Titolo e sottotitolo sono larghi al massimo il 75% del loro
riquadro (`EmptyData.tsx:45`). Senza, il riquadro interno si stringe e il testo va a capo
prima (dedotto).

### `SelectInput` e `DateInputField`: nome e valore

```ts
// src/utils/field-name.ts
export const getSpokenFieldName = (placeholder: string, value?: string): string =>
  value ? `${placeholder}, ${value}` : placeholder;
```

Nome e valore stanno nello stesso testo. `accessibilityValue` non si usa: su Android un
campo che si svuota terrebbe il valore vecchio, perché React Native 0.81.5 non toglie una
descrizione che manca (`BaseViewManager.java`, `setAccessibilityValue`). La persona
sentirebbe una carta che non è più scelta.

## Decisioni chiuse

| Decisione | Dove |
| --- | --- |
| Ogni azione ha un nome, e la scheda scelta si sente | Architettura, Accessibilità |
| Il nome di `OptionsButton` è facoltativo | Struttura, pezzi condivisi |
| "Riprova" è un elemento a sé | Struttura, pezzi condivisi |

## File

```
src/
├── components/
│   ├── common/
│   │   ├── EmptyData.tsx                            cambiato
│   │   └── EmptyData.test.tsx                       nuovo
│   └── ui/
│       ├── DateInputField/DateInputField.tsx        cambiato
│       ├── DateInputField/DateInputField.test.tsx   nuovo
│       ├── InputIconField/InputIconField.tsx        cambiato
│       ├── Header/Header.tsx                        cambiato
│       ├── Header/Header.test.tsx                   nuovo
│       ├── OptionsButton/OptionsButton.tsx          cambiato
│       ├── OptionsButton/OptionsButton.test.tsx     nuovo
│       ├── SelectInput/SelectInput.tsx              cambiato
│       ├── SelectInput/SelectInput.test.tsx         nuovo
│       ├── SliderBar/SliderBar.tsx                  cambiato
│       └── SliderBar/SliderBar.test.tsx             nuovo
├── i18n/{it,en}/common.json                         cambiati
├── utils/field-name.ts                              nuovo
└── test/
    ├── ui-kitten-providers.tsx                      nuovo   esporta `UiKittenProviders`
    └── balance-screens.test.tsx                     cambiato: usa `UiKittenProviders`
```

`UiKittenProviders` dà ai test le icone e il tema di UI Kitten, la libreria grafica
dell'app. Oggi quel codice sta dentro un solo test (`balance-screens.test.tsx:38-45`).

## Errori

Nessun errore nuovo. Il compito tocca la prima riga della matrice della struttura: "Riprova"
dopo un caricamento fallito si raggiunge con il lettore di schermo.

## Test

I test sono di livello componente, con React Native Testing Library. Ognuno sta accanto al suo file.

| Comportamento | Test | Che cosa lo fa diventare rosso |
| --- | --- | --- |
| Dopo un tocco, la scheda toccata è selezionata e l'altra no | `SliderBar.test.tsx` | Togliere `selected` |
| Il pulsante del menu si trova con il nome che riceve | `OptionsButton.test.tsx` | Non passare il nome a `Pressable` |
| "Riprova" è fuori dall'elemento che legge il messaggio | `EmptyData.test.tsx` | Rimettere `accessible` e il ruolo sul riquadro esterno |
| Un campo di scelta pieno dice il suo nome e il valore | `SelectInput.test.tsx` | Usare il valore come nome |
| Un campo data pieno dice il suo nome e la data | `DateInputField.test.tsx` | Usare la data come nome |
| La freccia si chiama "Back" e porta indietro | `Header.test.tsx` | Togliere il nome |
| "Salva" e "Fatto" hanno un testo | Nessuno: ripeterebbe il valore del file dei testi. Si guarda in T07 | |
| Un campo che si svuota dice solo il nome, senza il valore vecchio | `SelectInput.test.tsx` | Tenere il valore nel nome |
| Un campo di testo pieno si trova con il suo nome | Nessuno qui: lo usano i test del modulo in T06 | |
| L'aspetto non cambia | Nessuno: Jest non calcola le misure. Lo guarda `screen-checker` | |

Il test di `EmptyData` cerca il pulsante **dentro** l'elemento con ruolo `summary`, e non
deve trovarlo. Cercare solo il pulsante non basta: la libreria di test lo trova anche oggi
(dedotto: `balance-screens.test.tsx` trova già "Retry" per testo).

## Accettazione

- [ ] La scheda scelta si annuncia come selezionata in categorie, impostazioni e transazioni.
- [ ] "Riprova" è un elemento separato dal messaggio.
- [ ] Un campo pieno dice nome e valore.
- [ ] La freccia "indietro" ha un nome in italiano e in inglese.
- [ ] I pulsanti mostrano "Salva" e "Fatto", non `save` e `done`.
- [ ] L'aspetto dei sette pezzi è uguale a prima, con titoli lunghi in `EmptyData`.
- [ ] I 52 test di oggi restano verdi (misurato il 2026-12-26: 17 file, 52 test).
- [ ] `pnpm run lint:check`, `pnpm run format:check`, `pnpm run typecheck` e `pnpm test` sono verdi.
- [ ] VoiceOver e TalkBack: li prova il dev sul suo telefono, dopo T07.

## Scelte fatte senza il dev

| Scelta | Alternativa e suo costo | Perché |
| --- | --- | --- |
| La scheda è un "pulsante selezionato" | Il ruolo "scheda" (`tab`). Su iPhone React Native non lo traduce, quindi VoiceOver non dice che si può toccare (`accessibilityPropsConversions.h:22-108`) | Funziona sui due telefoni |
| Il nome del campo è il suo `placeholder` | Una prop nuova con un'etichetta breve. Costa un testo in due lingue per ogni campo e tutti i moduli da cambiare | Non cambia chi usa i campi. Costo: si sente "Seleziona la categoria..., Casa" |
| Il testo `back` entra in `common.json` | Un testo fisso in inglese nel codice, sbagliato in italiano | La struttura chiede un nome per la freccia, ma elenca solo `save` e `done` |
| `UiKittenProviders` è un file comune dei test | Copiare lo stesso codice in sei test | La regola del codice vieta le copie. La struttura non elenca questo file, e nemmeno i sei test |

## Che cosa cambia dopo negli stessi pezzi

T05 usa `OptionsButton` nella riga nuova, e gli passa il nome. Durante un'attesa T05 deve
anche spegnerlo, e oggi il pezzo non ha una prop `disabled`: la aggiunge T05. Ruolo e nome
di questo compito restano.

## Fuori da questo compito

- Le righe di conti e carte. Il pulsante del menu sta dentro una riga che si tocca
  (`BankAccountListCard.tsx:47`, `BankCardListCard.tsx:60`), quindi un nome non basta. È nel [TODO](TODO.md).
- Gli altri pulsanti di `Header`: immagine del profilo, menu e occhio (`Header.tsx:80`, `:121`, `:135`).
  Restano senza nome, perché la struttura chiede solo la freccia.
- `SelectPickerInput`, usato solo nel modulo delle carte: resta senza nome.
- I disegni approvati: non sono stati riaperti per questo piano, perché il compito non cambia l'aspetto.
