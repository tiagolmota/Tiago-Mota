/** Languages shown on the code-sample badge. */
export type CodeLanguage = 'java' | 'xml' | 'plaintext';

/** Icon names resolved by IconComponent (decoupled from any icon library's path data). */
export type TopicIcon =
  | 'info'
  | 'database'
  | 'code'
  | 'shield'
  | 'terminal'
  | 'key'
  | 'package'
  | 'lock';

export interface CodePractice {
  readonly title: string;
  /** Supports **bold** and `code` inline markup (rendered safely, never as HTML). */
  readonly description: string;
  readonly code: string;
  readonly language: CodeLanguage;
}

export interface SecurityTopic {
  /** Must be unique and a valid URL fragment: lowercase letters, digits and hyphens. */
  readonly id: string;
  readonly title: string;
  readonly icon: TopicIcon;
  /** Supports **bold** and `code` inline markup (rendered safely, never as HTML). */
  readonly description: string;
  readonly badPractice: CodePractice;
  readonly goodPractice: CodePractice;
}
