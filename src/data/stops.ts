import heroSnowglobeImg from '../assets/images/hero_snowglobe_1797497420067.jpg';
import stopCharacterImg from '../assets/images/stop_character_1797497420271.jpg';
import stopHomeImg from '../assets/images/stop_home_1797497421957.jpg';
import stopShakeImg from '../assets/images/stop_shake_1797497420522.jpg';
import stopVacationImg from '../assets/images/stop_vacation_1797497423029.jpg';
import {CoverTheme, StopDefinition} from '../types/story';

export const HERO_SNOWGLOBE_IMAGE = heroSnowglobeImg;

export const DEFAULT_STORY_TITLE = 'Мій маленький світ усередині снігової кулі';
export const DEFAULT_AUTHOR_NAME = 'Юний автор';

export const STOPS: StopDefinition[] = [
  {
    id: 'stop1',
    number: 1,
    shortTitle: 'Хто я?',
    title: 'Зупинка 1. Хто я?',
    question: 'Ким я є в цьому маленькому світі?',
    prompts: [
      'Як мене звати?',
      'Який я маю вигляд?',
      'Який у мене характер?',
      'Що я найбільше люблю?',
    ],
    magicWordsLabel: 'Слова про зовнішність і характер',
    magicWords: [
      'усміхнений',
      'допитливий',
      'кучерявий',
      'доброзичливий',
      'сріблястий',
    ],
    illustration: stopCharacterImg,
    illustrationAlt: 'Маленький казковий мешканець снігової кулі з ліхтариком',
    encouragement: 'Чудовий початок твоєї історії!',
  },
  {
    id: 'stop2',
    number: 2,
    shortTitle: 'Де я живу?',
    title: 'Зупинка 2. Де я живу?',
    question: 'Який мій дім і що є поруч?',
    prompts: [
      'Як виглядає мій будинок?',
      'Хто живе поруч?',
      'Які цікаві місця є неподалік?',
      'Де я люблю бувати?',
    ],
    magicWordsLabel: 'Слова про дім і зимовий світ',
    magicWords: [
      'затишний',
      'засніжений',
      'мерехтливий',
      'казковий',
      'кришталевий',
    ],
    illustration: stopHomeImg,
    illustrationAlt: 'Засніжений будиночок, ялинки, місток і ліхтарик',
    encouragement: 'Ти створюєш цілий світ!',
  },
  {
    id: 'stop3',
    number: 3,
    shortTitle: 'Коли куля струшується',
    title: 'Зупинка 3. Коли куля струшується...',
    question: 'Що відбувається, коли хтось струшує снігову кулю? Як змінюється моє життя?',
    prompts: [
      'Що відбувається зі сніжинками?',
      'Що бачать мешканці?',
      'Чи змінюється навколишній світ?',
      'Що відчуває мій персонаж?',
    ],
    magicWordsLabel: 'Слова про події та рух',
    magicWords: [
      'раптом',
      'несподівано',
      'закружляли',
      'здійнялася',
      'засяяло',
    ],
    illustration: stopShakeImg,
    illustrationAlt: 'Снігова куля, у якій кружляють сніжинки',
    encouragement: 'Яка цікава вигадка!',
  },
  {
    id: 'stop4',
    number: 4,
    shortTitle: 'Власник у відпустці',
    title: 'Зупинка 4. Власник кулі йде у відпустку...',
    question: 'Що станеться, якщо власник кулі піде у відпустку? Як ми житимемо без нього?',
    prompts: [
      'Чи зможуть мешканці самостійно подбати про свій світ?',
      'Хто стане головним?',
      'Що нового з’явиться?',
      'Яка пригода може трапитися?',
    ],
    magicWordsLabel: 'Слова для зимових пригод',
    magicWords: [
      'відважний',
      'таємничий',
      'незвичайний',
      'дивовижний',
      'вирушили',
    ],
    illustration: stopVacationImg,
    illustrationAlt: 'Маленька валіза, капелюх і чарівна снігова куля',
    encouragement: 'Ти справжній автор!',
  },
];

export const ENCOURAGING_MESSAGES = [
  'Чудовий початок твоєї історії!',
  'Яка цікава вигадка!',
  'Ти створюєш цілий світ!',
  'Додай ще одну маленьку деталь — і твоя історія стане ще яскравішою!',
  'Ти справжній автор!',
];

export const EDITOR_REFLECTION_QUESTIONS = [
  {
    key: 'clearHero' as const,
    label: 'Чи зрозуміло, хто головний герой?',
  },
  {
    key: 'clearSetting' as const,
    label: 'Чи можу я уявити місце, де він живе?',
  },
  {
    key: 'interestingEvents' as const,
    label: 'Чи відбуваються цікаві події?',
  },
  {
    key: 'extraDetail' as const,
    label: 'Чи хочу я додати ще одну подробицю?',
  },
];

export const SENTENCE_WORKSHOP_EXAMPLES = [
  {
    technique: 'Додай ознаку',
    before: 'Ялинка стояла.',
    after: 'Висока пухнаста ялинка стояла біля будинку.',
  },
  {
    technique: 'Додай почуття',
    before: 'Мені було добре.',
    after: 'Я відчував радість і спокій.',
  },
  {
    technique: 'Додай порівняння',
    before: 'Сніг падав.',
    after: 'Сніг падав, наче тисячі маленьких зірочок.',
  },
];

export const COVER_THEMES: CoverTheme[] = [
  {
    id: 'crystal',
    name: 'Кришталевий світанок',
    subtitle: 'Ніжно-блакитна зимова класика',
    previewBg: 'bg-gradient-to-b from-[#edf5fc] via-[#f8fbff] to-[#e4eef8]',
    previewBorder: 'border-[#8cb2d9]',
    previewText: 'text-[#1c324f]',
    previewAccent: 'text-[#2c609e]',
    pdfBgHex: '#EEF5FC',
    pdfBorderHex: '#6F9AC7',
    pdfTextHex: '#1C324F',
    pdfAccentHex: '#2C609E',
    docxBgHex: 'EEF5FC',
    docxBorderHex: '6F9AC7',
    docxTextHex: '1C324F',
  },
  {
    id: 'starry',
    name: 'Зоряна ніч у кулі',
    subtitle: 'Глибокий вечірній сапфір і золоті іскри',
    previewBg: 'bg-gradient-to-b from-[#1e3150] via-[#263d63] to-[#1a2944]',
    previewBorder: 'border-[#89a5cc]',
    previewText: 'text-[#f6f9fe]',
    previewAccent: 'text-[#f5cf86]',
    pdfBgHex: '#1F3354',
    pdfBorderHex: '#A8C1E0',
    pdfTextHex: '#F7FAFF',
    pdfAccentHex: '#F4CE84',
    docxBgHex: '1F3354',
    docxBorderHex: 'A8C1E0',
    docxTextHex: 'F7FAFF',
  },
  {
    id: 'cottage',
    name: 'Бузковий ліхтарик',
    subtitle: 'Сіро-бузкова казка біля теплого вікна',
    previewBg: 'bg-gradient-to-b from-[#f0edf7] via-[#faf9fd] to-[#e8e3f3]',
    previewBorder: 'border-[#9c8ec0]',
    previewText: 'text-[#2d2642]',
    previewAccent: 'text-[#634f8f]',
    pdfBgHex: '#F1EEF8',
    pdfBorderHex: '#9383BA',
    pdfTextHex: '#2D2642',
    pdfAccentHex: '#634F8F',
    docxBgHex: 'F1EEF8',
    docxBorderHex: '9383BA',
    docxTextHex: '2D2642',
  },
];
