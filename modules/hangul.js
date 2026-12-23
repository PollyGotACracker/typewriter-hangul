import { JUNG_LENGTH, JONG_LENGTH, CHO_TABLE } from "./table.js";

const CHO_STRIDE = JUNG_LENGTH * JONG_LENGTH;
const JUNG_STRIDE = JONG_LENGTH;

const UNICODE_HANGUL_FIRST = 0xac00;
const UNICODE_HANGUL_LAST = 0xd7a3;

// 표시 단계별 2차원 배열 생성
export default function genCharSteps(string) {
  const result = [];

  // 이모지, 결합 문자는 복수의 유니코드 조합이므로 for 문이나 for of 문 대신 Intl.Segmenter로 순회
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  // 자모가 분리된 한글(NFD)은 완성형 음절로 변환해야 단계별 표시 가능
  const normalized = string.normalize("NFC");

  for (const { segment } of segmenter.segment(normalized)) {
    result.push(genSteps(segment));
  }

  return result;
}

// 글자 하나의 표시 단계 배열 생성
function genSteps(segment) {
  const sCode = segment.charCodeAt(0);

  // 한글 완성형 유니코드: 0xAC00 ~ 0xD7A3
  if (
    segment.length === 1 &&
    sCode >= UNICODE_HANGUL_FIRST &&
    sCode <= UNICODE_HANGUL_LAST
  ) {
    const arr = [];

    // 1. 초성, 중성, 종성 인덱스 생성
    const offset = sCode - UNICODE_HANGUL_FIRST;
    const cho = Math.floor(offset / CHO_STRIDE);
    const jung = Math.floor((offset % CHO_STRIDE) / JUNG_STRIDE);
    const jong = offset % JONG_LENGTH;

    // 2. 표시할 문자 생성
    // 초성만 표시, 유니코드 사용 시 반각으로 표시되므로 별도의 테이블 데이터 사용
    const textFirst = CHO_TABLE[cho];
    // 초성 + 중성
    const codeSecond =
      UNICODE_HANGUL_FIRST + cho * CHO_STRIDE + jung * JUNG_STRIDE;
    const textSecond = String.fromCharCode(codeSecond);
    // 초성 + 중성 + 종성
    const codeThird = codeSecond + jong;
    const textThird = String.fromCharCode(codeThird);

    // 3. 표시할 문자 저장
    arr.push(textFirst, textSecond);
    // 받침이 있는 경우
    if (codeSecond !== codeThird) {
      arr.push(textThird);
    }
    return arr;
  } else {
    // 기타 영어, 한글 초성, 개행문자, 이모지 등
    if (segment === " ") {
      // \u00A0(160): &nbsp;로 개행되지 않음
      // \u200B(8203): 필요한 경우 강제 개행
      // 기본 공백 타이핑 효과 미적용, 개행 이슈 해결
      return ["\u200B\u00A0"];
    }
    return [segment];
  }
}

// const offset = "안".charCodeAt() - 0xac00;
// const cho = Math.floor(offset / (21 * 28));
// const jung = Math.floor((offset % (21 * 28)) / 28);
// const jong = offset % 28;

// const code = 0xac00 + cho * 21 * 28 + jung * 28 + jong;
// const char = String.fromCharCode(code);
// console.log(char);
