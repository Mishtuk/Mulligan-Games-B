// What counts as an email address, for rules.js. None of the signs that split or quote an address list, and nothing that cannot be seen.
export const BLANK = '\\s\\p{Cc}\\p{Cf}\\p{Default_Ignorable_Code_Point}\\u2800'; // u2800: a blank Braille sign
const PART = '[^' + BLANK + '@"(),:;<>[\\]\\\\]+', EMAIL = new RegExp('^' + PART + '@' + PART + '\\.' + PART + '$', 'u');
export const emailOk = (v) => EMAIL.test(String(v).trim());
