export enum ItemType {
  PREFIX = 'Prefix',
  SUFFIX = 'Suffix',
  ROOT = 'Root'
}

export enum FrequencyLevel {
  HIGH = 'High',
  MID = 'Mid'
}

export enum PartOfSpeech {
  NOUN = 'Noun',
  VERB = 'Verb',
  ADJ = 'Adjective',
  ADV = 'Adverb',
  GENERAL = 'General'
}

export interface RootItem {
  id: string;
  key: string; 
  meaning: string;
  type: ItemType;
  frequency: FrequencyLevel;
  pos?: PartOfSpeech;
  example: string; 
  commonWords: string; 
}

export interface WordExample {
  word: string;
  partOfSpeech: string;
  definition: string;
  exampleSentence: string;
  chineseTranslation: string;
}

export interface GeneratedContent {
  rootExplanation: string;
  words: WordExample[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}