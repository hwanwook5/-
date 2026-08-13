const LANGUAGE_NAMES = {
  ko: "한국어",
  en: "영어",
  ja: "일본어",
  "zh-CN": "중국어",
};

const sourceText = document.querySelector("#source-text");
const targetLanguage = document.querySelector("#target-language");
const translateButton = document.querySelector("#translate-button");
const clearButton = document.querySelector("#clear-button");
const directionBadge = document.querySelector("#direction-badge");
const statusMessage = document.querySelector("#status-message");
const translatedText = document.querySelector("#translated-text");

function containsKorean(text) {
  return /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(text);
}

function getTranslationDirection(text, selectedForeignLanguage) {
  if (containsKorean(text)) {
    return {
      source: "ko",
      target: selectedForeignLanguage,
      label: `${LANGUAGE_NAMES.ko} → ${LANGUAGE_NAMES[selectedForeignLanguage]}`,
    };
  }

  return {
    source: selectedForeignLanguage,
    target: "ko",
    label: `${LANGUAGE_NAMES[selectedForeignLanguage]} → ${LANGUAGE_NAMES.ko}`,
  };
}

function updateDirectionPreview() {
  const text = sourceText.value.trim();

  if (!text) {
    directionBadge.textContent = "대기 중";
    return;
  }

  directionBadge.textContent = getTranslationDirection(text, targetLanguage.value).label;
}

async function translateWithMyMemory(text, direction) {
  const languagePair = `${direction.source}|${direction.target}`;
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", text);
  url.searchParams.set("langpair", languagePair);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`번역 서버 오류: ${response.status}`);
  }

  const data = await response.json();
  const translation = data?.responseData?.translatedText;

  if (!translation) {
    throw new Error("번역 결과를 찾을 수 없습니다.");
  }

  return translation;
}

async function handleTranslate() {
  const text = sourceText.value.trim();

  if (!text) {
    statusMessage.textContent = "번역할 문장을 먼저 입력해 주세요.";
    translatedText.textContent = "아직 번역 결과가 없습니다.";
    directionBadge.textContent = "대기 중";
    return;
  }

  const direction = getTranslationDirection(text, targetLanguage.value);
  directionBadge.textContent = direction.label;
  statusMessage.textContent = "번역 중입니다...";
  translateButton.disabled = true;

  try {
    const translation = await translateWithMyMemory(text, direction);
    translatedText.textContent = translation;
    statusMessage.textContent = "번역이 완료되었습니다.";
  } catch (error) {
    translatedText.textContent = "번역에 실패했습니다. 잠시 후 다시 시도해 주세요.";
    statusMessage.textContent = error.message;
  } finally {
    translateButton.disabled = false;
  }
}

function handleClear() {
  sourceText.value = "";
  translatedText.textContent = "아직 번역 결과가 없습니다.";
  directionBadge.textContent = "대기 중";
  statusMessage.textContent = "문장을 입력한 뒤 번역하기를 누르세요.";
  sourceText.focus();
}

translateButton.addEventListener("click", handleTranslate);
clearButton.addEventListener("click", handleClear);
sourceText.addEventListener("input", updateDirectionPreview);
targetLanguage.addEventListener("change", updateDirectionPreview);
