import { DrawingColor } from '../enums/DrawingColor';
import { EditorKind } from '../enums/EditorKind';
import { Expansion } from '../enums/Expansion';
import { FilterPreset } from '../enums/FilterPreset';
import { FloorKind } from '../enums/FloorKind';
import { IconSize } from '../enums/IconSize';
import { ImportProblem } from '../enums/ImportProblem';
import { LoadState } from '../enums/LoadState';
import { Locale } from '../enums/Locale';
import { MapBrightness } from '../enums/MapBrightness';
import { MapFeature } from '../enums/MapFeature';
import { MarkerGroup } from '../enums/MarkerGroup';
import { MarkerType } from '../enums/MarkerType';
import { SaveProblem } from '../enums/SaveProblem';
import { ShareProblem } from '../enums/ShareProblem';
import { SpotState } from '../enums/SpotState';
import { SurvivalMode } from '../enums/SurvivalMode';
import { FactKind } from '../enums/FactKind';
import { MarkerNote } from '../enums/MarkerNote';
import { SURVIVAL_MODES } from '../constants/modes';
import type { FactItem } from '../data/factSchema';
import { pluralFor } from '../utils/plural';
import type { TextResources } from '.';

// Names of places and things come from the game and cannot be put in another case, so sentences keep them apart: after
// a colon or in quotation marks. Words that the game has, such as those of the difficulties, are the game's own.

const plural = pluralFor(Locale.Ukrainian);
// Made once: the search puts thousands of numbers into words for every letter typed.
const numbers = new Intl.NumberFormat(Locale.Ukrainian);

type CountText = Parameters<TextResources['marker']['chance']>[0];

const markers = (count: number) =>
  `${count} ${plural(count, { one: 'маркер', few: 'маркери', other: 'маркерів' })}`;
const containers = (count: number) =>
  `${count} ${plural(count, { one: 'контейнер', few: 'контейнери', other: 'контейнерів' })}`;

/** "11% (Пілігрим); 22% (Таємниця)" */
const percentList = (percents: CountText) =>
  percents
    .map(({ count, modes }) => `${count}%${modes.length > 0 ? ` (${modes.join(', ')})` : ''}`)
    .join('; ');

const countList = (counts: CountText) =>
  counts
    .map(({ count, modes }) => (modes.length > 0 ? `${count} (${modes.join(', ')})` : count))
    .join(', ');

const unknownModes = (modes: readonly string[]) =>
  modes.length > 0 ? ` Невідомо для: ${modes.join(', ')}.` : '';

const bulletList = (items: readonly string[]) => items.map((item) => `• ${item}`).join('\n');

const modeNames = {
  [SurvivalMode.Pilgrim]: 'Пілігрим',
  [SurvivalMode.Voyageur]: 'Блукач',
  [SurvivalMode.Stalker]: 'Сталкер',
  [SurvivalMode.Interloper]: 'Незваний гість',
  [SurvivalMode.Misery]: 'Таємниця',
} satisfies Record<SurvivalMode, string>;

const markerNotes: Record<MarkerNote, string> = {
  [MarkerNote.Combination]: 'Відчиняється кодом.',
  [MarkerNote.UnsafeWater]: 'Тут є вода, яку треба закип’ятити або очистити.',
  [MarkerNote.CheatDeath]: 'Належить до можливості гри «Обдурити смерть».',
  [MarkerNote.Keypad]: 'Відчиняє замок за кодом.',
  [MarkerNote.Trader]: 'Викличте звідси трейдера, щоб обмінятися речами.',
  [MarkerNote.TradeBox]: 'Тут залишають і забирають речі для обміну з трейдером.',
  [MarkerNote.AuroraScreen]: 'Екран працює під час полярного сяйва.',
  [MarkerNote.Boat]:
    'Човен до іншого острова. Щоб відчалити, підніміть біля нього восковий валик 01 і поповніть припаси човна. Спершу вилікуйте всі недуги.',
  [MarkerNote.TaleBunker]: 'Схований під снігом, доки до нього не приведе оповідь із доповнення.',
  [MarkerNote.SupplyCache]:
    'Закопана в снігу. До неї веде портативна короткохвильова рація, щойно запрацює передавач поблизу.',
  [MarkerNote.Vista]: 'Краєвид: відкриває частину мапи в грі.',
  [MarkerNote.WeakIce]: 'Лід тут може проламатися під гравцем.',
  [MarkerNote.LargeWashedUp]: 'Місце, де море може залишити щось велике.',
  [MarkerNote.SteamTrain]: 'Потяг, яким можна керувати. Працює на воді та китовому жирі.',
};

const modeList = (modes: readonly SurvivalMode[]) =>
  modes.map((mode) => modeNames[mode]).join(', ');

/** "2", or "1–3" */
const range = ([low, high]: readonly [number, number]) =>
  (low === high ? [low] : [low, high]).map((value) => numbers.format(value)).join('–');

/** The number after the name, which cannot be put in another case: "Палка × 7". */
const itemText = ({ name, count = 1, modes }: FactItem) =>
  `${name}${count > 1 ? ` × ${count}` : ''}${modes ? ` (лише в режимах: ${modeList(modes)})` : ''}`;

const itemList = (items: readonly FactItem[]) => items.map(itemText).join(', ');

const countInModes = ({ count, modes }: { count: number; modes: readonly SurvivalMode[] }) =>
  `${count} (${modeList(modes)})`;

export const uk: TextResources = {
  pages: {
    siteName: 'TLD Interactive Map',
    home: {
      title: 'Інтерактивна карта The Long Dark (фанатська) – TLD Interactive Map',
      description:
        'Фанатська інтерактивна карта The Long Dark. Шукайте укриття, здобич, рослини й тварин, заглядайте в будівлі та позначайте знайдене.',
    },
    region: (name, markerCount) => ({
      title: `${name}: інтерактивна карта The Long Dark (фанатська)`,
      description: `Фанатська інтерактивна карта The Long Dark: ${name}. На ній ${numbers.format(markerCount)} ${plural(markerCount, { one: 'маркер', few: 'маркери', other: 'маркерів' })}: укриття, здобич, рослини й тварини. Заглядайте в будівлі та позначайте знайдене.`,
    }),
    regionLink: (name) => `Карта: ${name}`,
    places: (names) => `Місця на цій карті: ${names.join(', ')}.`,
  },
  app: {
    disclaimer:
      'Фанатська карта. TLD Interactive Map є незалежним проєктом, який Hinterland Studio Inc. не санкціонувала, не фінансувала й жодним іншим чином не схвалювала.',
    trademark:
      'The Long Dark є торговельною маркою Hinterland Studio Inc., зареєстрованою у Сполучених Штатах та інших країнах.',
    dataUse:
      'Сайт рахує відвідування через Cloudflare Web Analytics, без файлів cookie. Усе, що ви додаєте на карту, зберігається лише у вашому браузері.',
    legalNotice: 'Приватність і правова інформація (англійською)',
  },
  welcome: {
    title: 'Карта ще в роботі',
    message:
      'Ми ще доробляємо цю карту. Можуть траплятися помилки, затримки або брак деталей. Дякуємо за терпіння!',
    close: 'Зрозуміло',
  },
  nav: {
    label: 'Розділи',
    map: 'Карта',
    runs: 'Ігри',
    share: 'Поділитися',
    backup: 'Копія',
  },
  map: {
    northUp: 'Північ угорі',
    turnLeft: 'Повернути карту ліворуч',
    turnRight: 'Повернути карту праворуч',
    loading: 'Завантаження карти…',
    loadingDetails: 'Завантаження деталей…',
    loadFailed:
      'Не вдалося завантажити карту. Перевірте з’єднання й оновіть сторінку. Без інтернету відкриваються лише збережені карти.',
    markerCount: (count) => `${markers(count)} на карті`,
    markerGroup: (type, count) => `${type}: тут ${count}, наблизьте карту`,
    markerKeys: 'Маркери. Переходьте між ними клавішами зі стрілками.',
  },
  sidebar: {
    toggle: 'Пошук і фільтри',
    hide: 'Сховати бічну панель',
    hideShort: 'Сховати',
    showShort: 'Показати',
    show: 'Показати бічну панель',
    showAll: 'Показати все',
    hideAll: 'Сховати все',
    change: 'Змінити',
    menu: 'Відкрити панель',
    showAllShort: 'усі',
    hideAllShort: 'жодного',
    count: (found, total) => (total === 0 ? '0' : `${found}/${total}`),
    region: 'Регіон',
    markers: 'Легенда',
    presets: 'Показати лише',
    presetNames: {
      [FilterPreset.ShelterAndTravel]: 'Укриття й шлях',
      [FilterPreset.Loot]: 'Здобич',
      [FilterPreset.Hunting]: 'Полювання',
      [FilterPreset.Gathering]: 'Збиральництво',
    },
    showRandom: 'Може не бути на місці',
    showExpansion: (name) => `Доповнення ${name}`,
    mapKey: 'Намальовано на карті',
    mapKeySamples: {
      [MapFeature.Height]: 'Суша, від низької до високої',
      [MapFeature.Ice]: 'Міцний лід',
      [MapFeature.WeakIce]: 'Неміцний лід: ламається за кілька секунд',
      [MapFeature.OpenWater]: 'Відкрита вода: не заходьте',
      [MapFeature.ToxicWater]: 'Токсична водойма',
      [MapFeature.FootBridge]: 'Пішохідний міст або настил',
      [MapFeature.LogBridge]: 'Стовбур, яким можна перейти',
      [MapFeature.Waterfall]: 'Водоспад',
      [MapFeature.WornTrail]: 'Ґрунтова дорога або протоптана стежка',
      [MapFeature.FaintTrail]: 'Ледь помітна стежка: приблизний шлях',
      [MapFeature.Passage]: 'Інші входи відкритої печери або шахти',
    },
    ropeKey: 'Підйоми мотузкою: стрілка внизу показує вгору по скелі',
    ropeInPlace: 'Мотузка вже є',
    bringRope: 'Мотузки немає: принесіть свою',
    randomHint:
      'Частини з них у вашій грі може не бути. Відкрийте маркер, щоб побачити ймовірність.',
    randomLootHint:
      'Випадкова здобич: контейнери, трупи й місця, де речі в кожній грі різні. Відкрийте маркер, щоб побачити, що там може бути. Якщо є ще й «?», то й самого місця може не бути.',
    expansionHint: 'Додано доповненням. Вимкніть, якщо його у вас немає.',
    showTypes: (group) => `Показати типи: ${group}`,
    toggleSection: (title) => `Показати або сховати: ${title}`,
    about: 'Про цю карту',
    mode: 'Складність',
    allModes: 'Усі режими',
  },
  world: {
    title: 'Острів Великого Ведмедя',
    hint: 'Виберіть регіон, щоб відкрити його карту.',
    map: 'Карта світу',
    way: 'Прямий шлях',
    passage: 'Через печеру, шахту чи греблю або човном',
    note: 'Регіони показано в справжньому розмірі, крім двох зменшених: Порту Забуття й острова Анни. Їхнє розташування обчислено за виходами, які їх сполучають, тому північ може не збігатися з картами регіонів. Землю між ними й узбережжя домальовано лише для заповнення карти.',
  },
  connections: {
    title: 'Регіони та виходи',
    exits: (count) =>
      `${count} ${plural(count, { one: 'вихід', few: 'виходи', other: 'виходів' })} до інших регіонів`,
    show: 'карта світу',
    hint: 'Виберіть вихід, щоб побачити його на карті, або регіон, щоб перейти туди.',
    leadsTo: 'Веде до',
    open: (region) => `Перейти: ${region}`,
    noMap: (region) => `Веде сюди: ${region} (карти ще немає)`,
    through: (passages) => `Через: ${passages.join(', ')}`,
  },
  search: {
    label: 'Пошук на карті',
    empty: {
      [LoadState.Loading]: 'Готуємо пошук…',
      [LoadState.Ready]: 'Нічого не знайдено.',
      [LoadState.Failed]: 'Не вдалося завантажити пошук. Перевірте з’єднання й оновіть сторінку.',
    },
    resultDetail: (type, region) => `${type}, ${region}`,
    place: 'Місце',
    itemDetail: (count, region) => `Показати на карті: ${containers(count)}, ${region}`,
    containerDetail: (item, chance, where, isMaybe) =>
      [`${item} ${chance}`, ...where, ...(isMaybe ? ['може не бути на місці'] : [])].join(', '),
    inSave: 'у вашому збереженні',
    inside: (building) => `усередині: ${building}`,
    indoorDetail: (type, building, region) => `${type}, усередині: ${building}, ${region}`,
  },
  highlight: {
    containers: (item, count, known = 0) => {
      if (count === 0) return `${item}: на цій карті немає таких контейнерів`;
      if (known === 0) return `${item}: може бути тут: ${containers(count)}`;
      const others = count - known;
      const inSave = `${item}: є у вашому збереженні: ${containers(known)}`;
      return others === 0 ? inSave : `${inSave}, ще ${others} можливо`;
    },
    group: (name, count, spots) => `${name}: ${markers(count)}, можливих місць: ${spots}`,
    clear: 'Знову показати всі маркери',
  },
  runs: {
    label: 'Гра',
    firstName: 'Моя гра',
    mode: (mode) => `/ ${mode}`,
    manage: 'Керувати',
    dialogTitle: 'Ваші ігри',
    close: 'Закрити',
    name: 'Назва',
    current: 'Ви тут',
    summary: (mode, found, hasSave) =>
      `${mode}, знайдено: ${found}${hasSave ? ', зі збереження гри' : ''}`,
    open: 'Відкрити',
    openNamed: (name) => `Відкрити: ${name}`,
    edit: 'Змінити',
    editNamed: (name) => `Змінити: ${name}`,
    save: 'Зберегти',
    cancel: 'Скасувати',
    delete: 'Видалити',
    deleteNamed: (name) => `Видалити: ${name}`,
    confirmDelete: (name) =>
      `Видалити «${name}»? Знайдене, нотатки й намальоване лише для цієї гри буде втрачено. Збереження в самій грі залишиться. Скасувати це неможливо.`,
    confirm: 'Так, видалити',
    keep: 'Залишити',
    newRun: 'Нова гра',
    create: 'Створити гру',
  },
  explore: {
    name: 'Просто оглянути',
    hint: 'Уся карта: нічого не приховано через збереження, усі рівні складності. Ваші ігри не зміняться.',
  },
  saveRun: {
    titleNew: 'Нова гра для вашого збереження',
    titleKnown: 'Для цього збереження вже є гра',
    save: (name, fileName) =>
      `«${name || fileName}»${name && fileName ? ` (файл ${fileName})` : ''}`,
    hint: (save) => `${save} отримає власну гру, яка пам’ятатиме збереження й те, що ви знайшли.`,
    question: (save) =>
      `Ви вже відкривали ${save}. Продовжити в тій самій грі, з усім знайденим, чи почати нову?`,
    switchTo: (run) => `Перейти: ${run}`,
    name: 'Назва нової гри',
    create: 'Створити нову гру',
    cancel: 'Скасувати',
  },
  editor: {
    titles: {
      [EditorKind.Closed]: '',
      [EditorKind.PickingSpot]: '',
      [EditorKind.NewMarker]: 'Новий маркер',
      [EditorKind.OwnMarker]: 'Ваш маркер',
      [EditorKind.Note]: 'Нотатка',
      [EditorKind.DrawingRoute]: '',
      [EditorKind.NewRoute]: 'Новий маршрут',
      [EditorKind.Route]: 'Ваш маршрут',
      [EditorKind.DrawingArea]: '',
      [EditorKind.NewArea]: 'Нова ділянка',
      [EditorKind.Area]: 'Ваша ділянка',
    },
    add: 'Додати маркер',
    pickSpot: 'Торкніться карти там, де має бути маркер.',
    cancel: 'Скасувати',
    close: 'Закрити',
    name: 'Назва',
    type: 'Тип',
    typeOption: (group, type) => `${group}: ${type}`,
    note: 'Нотатка (необов’язково)',
    noteFor: (marker) => `Нотатка: ${marker}`,
    noteHint: 'Зберігається в поточній грі. Залиште порожньою, щоб видалити нотатку.',
    inAllRuns: 'Показувати в усіх іграх',
    save: 'Зберегти',
    delete: 'Видалити',
    confirmDelete: (name) => `Видалити «${name}»? Скасувати це неможливо.`,
  },
  drawings: {
    edit: 'Змінити',
    editNamed: (name) => `Змінити: ${name}`,
    color: 'Колір',
    colors: {
      [DrawingColor.Red]: 'Червоний',
      [DrawingColor.Orange]: 'Помаранчевий',
      [DrawingColor.Green]: 'Зелений',
      [DrawingColor.Blue]: 'Синій',
      [DrawingColor.Purple]: 'Фіолетовий',
    },
  },
  routes: {
    title: 'Маршрути',
    show: 'Показувати маршрути',
    draw: 'Намалювати маршрут',
    drawHint: (points) =>
      points === 0 ? 'Торкайтеся карти, щоб додавати точки.' : `Точок: ${points}`,
    finish: 'Готово',
    undo: 'Крок назад',
  },
  areas: {
    title: 'Ділянки',
    show: 'Показувати ділянки',
    draw: 'Позначити ділянку',
    centerHint: 'Торкніться середини ділянки.',
    edgeHint: 'Тепер торкніться її краю.',
  },
  share: {
    open: 'Поділитися з другом',
    title: 'Поділитися з другом',
    hint: 'Посилання містить те, що ви виберете, разом із нотатками ваших маркерів. Нічого не завантажується в інтернет.',
    markers: 'Маркери',
    copy: 'Копіювати посилання',
    copied: 'Посилання скопійовано',
    copyFailed: 'Не вдалося скопіювати посилання.',
    tooLong: 'Для посилання це забагато. Виберіть менше або експортуйте свої ігри.',
    receivedTitle: 'З вами поділилися',
    receivedFor: (region) => `Для карти «${region}»:`,
    addTo: (run) => `Додати до «${run}»`,
    addToAll: 'Додати до всіх ігор',
    decline: 'Не додавати',
    unknownRegion: 'Це посилання на карту, якої тут немає.',
    problems: {
      [ShareProblem.Newer]:
        'Це посилання створено в новішій версії сайту. Оновіть сторінку й відкрийте його ще раз.',
      [ShareProblem.Damaged]: 'Посилання пошкоджене. Можливо, його обрізано; попросіть нове.',
    },
  },
  settings: {
    language: 'Мова',
    iconSize: 'Розмір значків',
    iconSizes: {
      [IconSize.Small]: 'Малі',
      [IconSize.Medium]: 'Середні',
      [IconSize.Large]: 'Великі',
    },
    mapDetails: 'На карті',
    placeNames: 'Назви місць',
    paperGrain: 'Текстура паперу',
    heights: 'Кольори висот',
    groupMarkers: 'Групувати близькі маркери',
    mapBrightness: 'Яскравість карти',
    mapBrightnesses: {
      [MapBrightness.Normal]: 'Звичайна',
      [MapBrightness.Dim]: 'Тьмяна',
      [MapBrightness.Dark]: 'Темна',
    },
  },
  feedback: {
    question: 'Знайшли помилку?',
    open: 'напишіть нам',
    report: 'Повідомити про помилку',
    title: 'Написати нам',
    hint: 'Розкажіть про помилку на карті чи в перекладі, проблему із сайтом або свою ідею. Форма відкриється на Google Forms у новій вкладці. Обліковий запис не потрібен.',
    place: (names) =>
      `У формі вже буде вказано відкрите місце, і його можна змінити: ${names.join(', ')}.`,
    privacy: 'Ваші ігри, нотатки й власні маркери не надсилаються.',
    openForm: 'Відкрити форму',
    offline: 'Немає з’єднання. Щоб написати нам, потрібен інтернет: спробуйте пізніше.',
  },
  donation: {
    question: 'Подобається карта?',
    open: 'підтримайте її',
    title: 'Підтримати карту',
    hint: 'Карта безкоштовна й такою залишиться. Пожертва є добровільною подякою фанатам, які її роблять, і нічого не відкриває. Hinterland Studio її не отримує.',
    accepted: (coins, networks) =>
      `Приймаємо монети: ${coins.join(', ')}. Використовуйте одну з цих мереж: ${networks.join(', ')}.`,
    qrCode: 'QR-код адреси гаманця',
    copy: 'Копіювати адресу',
    copied: 'Скопійовано. Після вставлення звірте перші й останні символи.',
    copyFailed: 'Не вдалося скопіювати адресу. Виділіть текст вручну.',
    warning:
      'Не надсилайте іншими мережами, як-от Tron чи Solana: монети може бути втрачено. Платежі не можна повернути.',
  },
  save: {
    title: 'Ваше збереження гри',
    open: 'Вибрати файл (без автооновлення)',
    close: 'Закрити збереження',
    hint: 'Дізнайтеся, що насправді є у вашій грі. Файл залишається на вашому пристрої.',
    steps: {
      folder: 'У Windows відкрийте цю папку у Провіднику:',
      copyFolder: 'Копіювати шлях',
      folderCopied: 'Скопійовано. Вставте в адресний рядок Провідника.',
      folderCopyFailed: 'Не вдалося скопіювати шлях. Виділіть текст вручну.',
      file: 'Знайдіть своє збереження: sandbox1, sandbox2 і так далі. Найновіший файл належить грі, у яку ви грали останньою.',
      drag: 'Перетягніть цей файл на сторінку.',
    },
    dropTitle: 'Важливо: автоматично оновлюється лише перетягнутий файл',
    dropHere:
      'Перетягніть файл сюди, і карта оновлюватиметься після кожного збереження гри. Якщо вибрати його кнопкою, доведеться вибирати знову після кожного збереження.',
    dropNow: 'Відпустіть будь-де на сторінці.',
    isLive: 'Оновлюється автоматично, поки ви граєте.',
    isNotLive: 'Не оновлюється автоматично.',
    savedAt: (time) =>
      `Збережено грою: ${time.toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`,
    file: (fileName) => `Файл: ${fileName}`,
    refresh: 'Оновити збереження',
    chooseAgain: 'Вибрати файл знову',
    name: (name, mode) => [name, mode].filter(Boolean).join(', '),
    counts: (here, missing) =>
      `Підтверджено маркерів: ${here}, немає на місці: ${missing}. Про решту у збереженні нічого не сказано.`,
    loading: 'Читаємо збереження…',
    onlyInside: (region, here, missing) =>
      `У цій грі ви ще не були надворі в регіоні «${region}», тому йдеться лише про те, що всередині. Підтверджено маркерів: ${here}, немає на місці: ${missing}.`,
    notVisited: (region) => `У цій грі ви ще не були в регіоні «${region}».`,
    hideMissing: 'Сховати те, чого немає',
    markEmpty: (count) => `Позначити порожні контейнери (${count})`,
    neverInside:
      'У вашому збереженні: ви ще не були всередині. Гра вирішує, що там є, коли ви заходите.',
    layout: (name, wasInside) =>
      `У вашому збереженні: ${name}.${wasInside ? '' : ' Ви ще не були всередині, тому невідомо, які випадкові речі там є.'}`,
    neverInsideHere:
      'Цієї будівлі ще немає у вашому збереженні, тому показано все, що тут може бути. Зайдіть усередину в грі, збережіться й відкрийте збереження знову.',
    taken:
      'Ця гра пов’язана з вашим збереженням і пам’ятає його. Те, що ви берете у грі, позначається як знайдене.',
    onlyVisited:
      'Будівлі з екраном завантаження з’являються у збереженні після того, як ви побували всередині.',
    problems: {
      [SaveProblem.TooLarge]: 'Файл завеликий для збереження.',
      [SaveProblem.Unreadable]:
        'Не вдалося прочитати файл як збереження. Виберіть файл на зразок sandbox1, без розширення.',
      [SaveProblem.NotLoaded]:
        'Не вдалося порівняти збереження з картою. Перевірте з’єднання й оновіть сторінку.',
    },
    states: {
      [SpotState.Possible]:
        'У вашому збереженні: гра вибрала це місце, але воно все одно може виявитися порожнім.',
      [SpotState.LeftOut]: 'У вашому збереженні: у цій грі немає.',
      [SpotState.Gone]:
        'У вашому збереженні: тут немає. Це взяли чи використали або гра цього не створила.',
    },
    lies: (items) => `У вашому збереженні:\n${bulletList(items)}`,
    searched: (items) =>
      items.length > 0
        ? `У вашому збереженні: обшукано. Ще всередині:\n${bulletList(items)}`
        : 'У вашому збереженні: обшукано, порожньо.',
    unsearched: (items) =>
      items.length > 0
        ? `У вашому збереженні: ще не обшукано. Усередині:\n${bulletList(items)}`
        : 'У вашому збереженні: ще не обшукано, але порожньо.',
    itemCount: (name, count) => (count > 1 ? `${name} × ${count}` : name),
  },
  backup: {
    title: 'Резервна копія',
    hint: 'Ігри зберігаються лише в цьому браузері. Експортуйте їх, щоб мати копію або перенести на інший пристрій.',
    export: 'Експортувати всі ігри',
    import: 'Імпортувати ігри',
    imported: (count) => `Додано ігор до списку: ${count}.`,
    problems: {
      [ImportProblem.TooLarge]: 'Нічого не імпортовано: файл завеликий.',
      [ImportProblem.Newer]:
        'Нічого не імпортовано: файл із новішої версії. Оновіть сторінку й спробуйте ще раз.',
      [ImportProblem.Damaged]: 'Нічого не імпортовано: це не файл з іграми або він пошкоджений.',
    },
  },
  found: {
    progress: (found, total) => `Знайдено: ${found} з ${total}`,
    bigCount: (found) => String(found).padStart(2, '0'),
    ofTotal: (total) => `/ ${total} знайдено`,
    shortCount: (found, total) => `${String(found).padStart(2, '0')}/${total}`,
    hide: 'Ховати знайдені маркери',
    reset: 'Скинути',
    confirmReset: (place) => `Позначити все як не знайдене: ${place}?`,
    notSaved: 'Браузер блокує збереження, тож це зникне, коли ви закриєте сторінку.',
  },
  marker: {
    edit: 'Змінити',
    hideType: 'Сховати цей тип',
    showGroup: 'Показати всі можливі місця',
    addNote: 'Додати нотатку',
    editNote: 'Змінити нотатку',
    note: (note) => `Ваша нотатка: ${note}`,
    found: 'Знайдено',
    close: 'Закрити',
    copyLink: 'Копіювати посилання',
    linkCopied: 'Посилання скопійовано',
    linkCopyFailed: 'Не вдалося скопіювати. Скористайтеся адресним рядком.',
    kind: (group, type) => `${group} · ${type}`,
    chance: (percents) => `Імовірність, що це тут є: близько ${percentList(percents)}.`,
    onlyWithExpansion: (name) => `Лише з доповненням ${name}.`,
    onlyInModes: (modes) => `Лише в режимах: ${modes.join(', ')}`,
    climb: (height, ledges) =>
      `Підйом на ${height} м${ledges > 0 ? `, дорогою ${ledges} ${plural(ledges, { one: 'виступ', few: 'виступи', other: 'виступів' })}` : ''}.`,
    bringRope: 'На початку гри мотузки тут немає: принесіть альпіністський трос для кріплення.',
    climbBottom: (name) => `${name}, низ`,
    randomSpots: (counts, of, unknown) =>
      `Може не бути на місці. Таких місць ${of}, а в кожній грі використано: ${countList(counts)}.${unknownModes(unknown)}`,
    randomLayouts: (counts, of, within, unknown) =>
      `Може не бути на місці. Варіантів цього місця ${of}, і це є в ${within} з них. У кожній грі використано: ${countList(counts)}.${unknownModes(unknown)}`,
  },
  facts: {
    [FactKind.Note]: ({ note }) => markerNotes[note],
    [FactKind.Gives]: ({ items, needsTool }) =>
      `Можна отримати: ${itemList(items)}.${needsTool ? ' Потрібен інструмент.' : ''}`,
    [FactKind.SomeOf]: ({ count, items }) => `Тут буде ${range(count)} із: ${itemList(items)}.`,
    [FactKind.Holds]: ({ items, modes }) =>
      `Завжди всередині: ${itemList(items)}${modes ? ` (${modeList(modes)})` : ''}.`,
    [FactKind.Scatter]: ({ count, radius, length, days }) => {
      const back = days
        ? `з’являються знову за ${range(days)} дн. після збору, з часом дедалі пізніше`
        : 'більше не з’являються';
      const area =
        length === undefined
          ? `у радіусі ${numbers.format(radius ?? 0)} м`
          : `уздовж лінії приблизно ${length} м`;
      return `Розкидані речі: ${range(count)} ${area}, ${back}.`;
    },
    [FactKind.Spots]: ({ count }) => `Таких місць тут: ${count}.`,
    [FactKind.Pile]: ({ count, upTo }) => `Кількість тут: ${upTo ? 'до ' : ''}${count}.`,
    [FactKind.Animals]: ({ radius, most }) => {
      const [first, ...others] = most;
      const spot =
        radius === undefined ? 'Місце появи' : `Зона появи, радіус ${numbers.format(radius)} м`;
      return first && others.length === 0
        ? `${spot}. Одночасно до ${first.count}.`
        : `${spot}. Найбільше одночасно: ${most.map(countInModes).join('; ')}.`;
    },
    [FactKind.Territory]: ({ level, days }) =>
      `${level === undefined ? '' : `Її територія за рівня загрози ${level}. `}Перша пума приходить через стільки днів: ${SURVIVAL_MODES.map((mode) => `${range(days[mode])} (${modeNames[mode]})`).join('; ')}.`,
    [FactKind.Storm]: ({ hours }) =>
      `Протягом ${hours} год після хуртовини море може викинути й рідкісніші речі.`,
    [FactKind.Repair]: ({ items }) =>
      `Не працює, доки не полагодити. Потрібно: ${itemList(items)}.`,
    [FactKind.Climb]: ({ height }) =>
      `Можна вилізти без мотузки${height === undefined ? '' : `, приблизно ${height} м`}.`,
    [FactKind.Caches]: ({ counts }) =>
      `У кожній грі вміст таких бункерів перемішується. ${counts
        .map(
          ({ of, stocked, rifles, modes }) =>
            `${modeList(modes)}: припаси є в ${stocked} з ${of}${rifles ? `, мисливська гвинтівка в ${rifles}` : ''}`,
        )
        .join('. ')}. Решта порожні.`,
    [FactKind.Start]: ({ counts }) => {
      const [first, ...others] = counts;
      if (!first || others.length > 0) {
        return `Місце просто неба, де може початися нова гра в цьому регіоні. Усього таких місць: ${counts.map(countInModes).join('; ')}.`;
      }
      return first.count === 1
        ? 'Єдине місце просто неба, де може початися нова гра в цьому регіоні.'
        : `Одне з місць просто неба, де може початися нова гра в цьому регіоні. Усього їх ${first.count}.`;
    },
    [FactKind.Part]: (name, facts) => `${name}: ${facts}`,
  },
  expansions: {
    [Expansion.FarTerritory]: 'Far Territory',
    [Expansion.IronRoad]: 'Iron Road',
  },
  loot: {
    title: 'Що може бути всередині',
    count: (items) =>
      `${items} ${plural(items, { one: 'можлива річ', few: 'можливі речі', other: 'можливих речей' })}`,
    percent: (min, max) => {
      const short = (value: number) => (value > 0 && value < 1 ? '<1' : String(Math.round(value)));
      return short(min) === short(max) ? `${short(max)}%` : `${short(min)}–${short(max)}%`;
    },
    empty: (percent) => `Нічого з цього: ${percent}`,
    hint: (expansion) =>
      `Обчислено за файлами гри, ${expansion ? `з речами доповнення ${expansion}` : 'без речей із доповнень'}.`,
    chooseMode: 'Виберіть складність, щоб побачити точніші числа.',
  },
  interior: {
    lookInside: 'Зазирнути всередину',
    goOutside: 'Вийти надвір',
    goThrough: 'Пройти далі',
    contents: (things, floors) =>
      `Маркерів усередині: ${things}${floors > 1 ? `, поверхів: ${floors}` : ''}`,
    label: (building) => `Усередині: ${building}`,
    back: (region) => `Назад: ${region}`,
    close: 'Назад до карти',
    floors: 'Поверхи',
    stairsTo: (floor) => `Сходи: ${floor}`,
    planUpright: 'Вирівняти план',
    turnLeft: 'Повернути план ліворуч',
    turnRight: 'Повернути план праворуч',
    metres: (length) => `${length} м`,
    list: 'На цьому поверсі',
    empty: 'На цьому поверсі нічого показати. Перевірте легенду.',
    foundNamed: (name) => `Знайдено: ${name}`,
    maybe: 'може не бути на місці',
    layouts: 'Можливі варіанти всередині',
    layoutsHint: 'У кожній грі тут один із них. Гра вибирає його випадково.',
    layoutChance: (percents, onlyIn) =>
      `${percentList(percents)}${onlyIn.length > 0 ? `, лише в режимах: ${onlyIn.join(', ')}` : ''}`,
    isLayout: (name) => `${name}. Гра вибирає варіант випадково, тому у вас може бути інший.`,
    kinds: {
      [FloorKind.Upper]: 'Верхній поверх',
      [FloorKind.Upstairs]: 'Другий поверх',
      [FloorKind.Loft]: 'Горище',
      [FloorKind.Ground]: 'Перший поверх',
      [FloorKind.Basement]: 'Підвал',
      [FloorKind.Lower]: 'Нижній поверх',
      [FloorKind.Level1]: 'Рівень 1',
      [FloorKind.Level2]: 'Рівень 2',
      [FloorKind.Level3]: 'Рівень 3',
      [FloorKind.Level4]: 'Рівень 4',
      [FloorKind.Level5]: 'Рівень 5',
      [FloorKind.Level6]: 'Рівень 6',
    },
  },
  groups: {
    [MarkerGroup.Shelter]: 'Укриття',
    [MarkerGroup.Crafting]: 'Виготовлення',
    [MarkerGroup.Loot]: 'Здобич',
    [MarkerGroup.Items]: 'Речі',
    [MarkerGroup.Resources]: 'Ресурси',
    [MarkerGroup.Wildlife]: 'Дикі тварини',
    [MarkerGroup.Travel]: 'Пересування',
    [MarkerGroup.Discovery]: 'Відкриття',
  },
  types: {
    [MarkerType.Building]: 'Будівля',
    [MarkerType.Cave]: 'Печера',
    [MarkerType.Vehicle]: 'Транспорт',
    [MarkerType.FishingHut]: 'Рибальська хатина',
    [MarkerType.Bed]: 'Ліжко',
    [MarkerType.Workbench]: 'Верстак',
    [MarkerType.Forge]: 'Ковальське горно',
    [MarkerType.MillingMachine]: 'Фрезерний верстат',
    [MarkerType.AmmunitionBench]: 'Верстак для набоїв',
    [MarkerType.Container]: 'Контейнер',
    [MarkerType.Safe]: 'Сейф',
    [MarkerType.HiddenCache]: 'Схованка з каміння',
    [MarkerType.SupplyCache]: 'Схованка з припасами',
    [MarkerType.Bunker]: 'Бункер',
    [MarkerType.Corpse]: 'Труп',
    [MarkerType.Firearm]: 'Вогнепальна зброя',
    [MarkerType.Ammunition]: 'Набої',
    [MarkerType.Archery]: 'Лук і стріли',
    [MarkerType.Knife]: 'Ніж',
    [MarkerType.Hatchet]: 'Сокира',
    [MarkerType.Tool]: 'Інструмент',
    [MarkerType.FireAndLight]: 'Вогонь і світло',
    [MarkerType.Food]: 'Їжа та питво',
    [MarkerType.Medicine]: 'Ліки',
    [MarkerType.Clothing]: 'Одяг і спальні мішки',
    [MarkerType.Supplies]: 'Матеріали',
    [MarkerType.Campfire]: 'Багаття',
    [MarkerType.Stove]: 'Піч',
    [MarkerType.SnowShelter]: 'Снігове укриття',
    [MarkerType.RecoveryCamp]: 'Табір порятунку',
    [MarkerType.Acorns]: 'Жолуді',
    [MarkerType.Breakdown]: 'Можна розібрати',
    [MarkerType.Stone]: 'Каміння',
    [MarkerType.Salt]: 'Сіль',
    [MarkerType.Cattail]: 'Рогіз',
    [MarkerType.Sapling]: 'Деревце',
    [MarkerType.RoseHip]: 'Плід шипшини',
    [MarkerType.Reishi]: 'Гриб рейші',
    [MarkerType.OldMansBeard]: 'Уснея бородата',
    [MarkerType.Burdock]: 'Лопух',
    [MarkerType.Plants]: 'Інша рослина',
    [MarkerType.Stick]: 'Палки',
    [MarkerType.Branch]: 'Гілки',
    [MarkerType.Limb]: 'Великі гілки',
    [MarkerType.Wood]: 'Дрова',
    [MarkerType.Coal]: 'Вугілля',
    [MarkerType.FishingSpot]: 'Місце для риболовлі',
    [MarkerType.Beachcombing]: 'Знахідки на березі',
    [MarkerType.Water]: 'Вода',
    [MarkerType.Deer]: 'Олень',
    [MarkerType.Rabbit]: 'Кролик',
    [MarkerType.Ptarmigan]: 'Куріпка',
    [MarkerType.Wolf]: 'Вовк',
    [MarkerType.Timberwolf]: 'Лісовий вовк',
    [MarkerType.Bear]: 'Ведмідь',
    [MarkerType.Moose]: 'Лось',
    [MarkerType.Cougar]: 'Пума',
    [MarkerType.Carcass]: 'Туша',
    [MarkerType.PlayerSpawn]: 'Початок гри',
    [MarkerType.RegionTransition]: 'Перехід між регіонами',
    [MarkerType.RopeClimb]: 'Підйом мотузкою',
    [MarkerType.CliffClimb]: 'Підйом скелею',
    [MarkerType.WeakIce]: 'Неміцний лід',
    [MarkerType.Door]: 'Двері',
    [MarkerType.Landmark]: 'Орієнтир',
    [MarkerType.Cairn]: 'Купа каміння',
    [MarkerType.Collectible]: 'Предмет колекціонування',
    [MarkerType.Machine]: 'Механізм',
    [MarkerType.Transmitter]: 'Передавач',
    [MarkerType.Trader]: 'Трейдер',
  },
  modes: modeNames,
};
