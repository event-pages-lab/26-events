const correctPassword = "せんとくん";
// スマホだとローマ字/数字キーボードしか出せず日本語入力できない端末があるため、
// ローマ字・カタカナ表記でも正解にする
const acceptedPasswords = ["せんとくん", "セントくん", "せんと君", "sentokun"].map((p) =>
  p.toLowerCase()
);

const passwordScreen = document.getElementById("passwordScreen");
const openingScreen = document.getElementById("openingScreen");
const titleScreen = document.getElementById("titleScreen");
const introScreen = document.getElementById("introScreen");
const questScreen = document.getElementById("questScreen");

const passwordInput = document.getElementById("passwordInput");
const passwordButton = document.getElementById("passwordButton");

const openingTextElement = document.getElementById("openingText");
const openingButton = document.getElementById("openingButton");

const startButton = document.getElementById("startButton");
const readBookButton = document.getElementById("readBookButton");

const mainQuestClearButton = document.getElementById("mainQuestClearButton");
const bonusQuestClearButton = document.getElementById("bonusQuestClearButton");

const recordList = document.getElementById("recordList");
const saveRecordButton = document.getElementById("saveRecordButton");
const nextChapterButton = document.getElementById("nextChapterButton");

const messageText = document.getElementById("messageText");
const introNextButton = document.getElementById("introNextButton");

const dayQuestTitle = document.getElementById("dayQuestTitle");

const mainQuestTitle = document.getElementById("mainQuestTitle");
const mainQuestText = document.getElementById("mainQuestText");

const bonusQuestTitle = document.getElementById("bonusQuestTitle");
const bonusQuestText = document.getElementById("bonusQuestText");

const clearModal = document.getElementById("clearModal");

const innScreen = document.getElementById("innScreen");
const recordScreen = document.getElementById("recordScreen");

const goBookButton = document.getElementById("goBookButton");

const bookshelfScreen = document.getElementById("bookshelfScreen");
const openBookButton = document.getElementById("openBookButton");
const bookScreen = document.getElementById("bookScreen");
const bookContent = document.getElementById("bookContent");

const continueButton = document.getElementById("continueButton");

// セーブデータが無い時は「つづきから」を押せないようにする
function updateContinueButtonState() {
  const hasSaveData = !!localStorage.getItem("shunQuestSave");
  continueButton.disabled = !hasSaveData;
  continueButton.classList.toggle("disabled", !hasSaveData);
}

const memoModal = document.getElementById("memoModal");
const memoText = document.getElementById("memoText");
const memoTitle = document.getElementById("memoTitle");
const saveMemoButton = document.getElementById("saveMemoButton");
const cancelMemoButton = document.getElementById("cancelMemoButton");
let currentMemoTarget = null;

const days = [
{
day: "DAY 1",
chapter: "第一章 古都の奥へ",

intro: `
古の都へと続く
新たな旅が
いま始まる──
`,
mainQuest: {
  title: "山深き古寺を目指せ",
  text: "静寂の地に眠る、古の景色をその目に焼き付けよ。"
},
bonusQuest: {
  title: "奈良最初のうまいものを発見せよ",
  text: "冒険に腹ごしらえは欠かせない。"
}
},

{
day: "DAY 2",
chapter: "第二章 古都を巡る",
intro: `
迎えた特別な日──

勇者 俊は
Lv.26 に あがった！

俊は
古の都の中心へ
足を踏み入れる──
`,
mainQuest: {
  title: "古都に眠る巨大な仏に会え",
  text: "千年以上の時を越えて待つ、その姿をその目に刻め。"
},

bonusQuest: {
  title: "神の使いと心を通わせよ",
  text: "古都を歩く、不思議な住人たちと交流せよ。"
}
}
];

let albumPage = 0;
let currentDay = 0;
let currentScene = "title";
let adventureBook = [
  {},
  {}
];
let introStep = 0;
// タイトル画面の「冒険の書を読む」から開いた場合は true。
// この場合はまとめ画面・手紙画面へは進ませず、最後まで読んだらタイトルへ戻す。
let isReadingFromTitle = false;
// 2日目に「つづきから」で入った瞬間に誕生日サプライズ画面を出すためのフラグ。
// 一度見せたら次回以降は出さない。
let birthdayShown = false;

const birthdayScreen = document.getElementById("birthdayScreen");
const birthdayText = document.getElementById("birthdayText");
const birthdayContinueButton = document.getElementById("birthdayContinueButton");

const birthdayMessage = `
🎉

Happy Birthday, 俊！

勇者 俊は
Lv.26 になった！

さあ、Lv.26
最初の冒険をはじめよう。
`;

function showBirthdaySurprise() {
  birthdayText.textContent = birthdayMessage;
  titleScreen.classList.add("hidden");
  birthdayScreen.classList.remove("hidden");
}

birthdayContinueButton.addEventListener("click", () => {
  birthdayScreen.classList.add("hidden");
  questScreen.classList.remove("hidden");
  loadDay();
});

const openingText = `
勇者 俊は
25年間の冒険を終えようとしていた。

次なるレベルは──Lv.26。

しかし、レベルアップするためには
新たな地で経験値を積まなければならない。

今回の冒険の舞台は──古都・奈良。

すべての冒険を終えたとき、
勇者 俊は Lv.26へ──

さあ、レベル上げの旅をはじめよう！
`;

function typeText(element, text, speed = 50, callback = null) {
element.innerHTML = "";
let i = 0;

function typing() {
if (i < text.length) {
if (text[i] === "\n") {
element.innerHTML += "<br>";
} else {
element.innerHTML += text[i];
}
  i++;
  setTimeout(typing, speed);
} else {
  if (callback) callback();
}

}

typing();
}

passwordButton.addEventListener("click", () => {
const inputValue = passwordInput.value.trim().toLowerCase();
if (acceptedPasswords.includes(inputValue)) {
passwordScreen.classList.add("hidden");
openingScreen.classList.remove("hidden");
typeText(
  openingTextElement,
  openingText,
  50,
  () => openingButton.classList.remove("hidden")
);

} else {
alert("あいことばが ちがいます");
}
});

openingButton.addEventListener("click", () => {
openingScreen.classList.add("hidden");
titleScreen.classList.remove("hidden");
updateContinueButtonState();
});

readBookButton.addEventListener("click", () => {
  isReadingFromTitle = true;

  titleScreen.classList.add("hidden");
  bookScreen.classList.remove("hidden");

  albumPage = 0;
  showAlbumPage();
});

startButton.addEventListener("click", () => {
  currentDay = 0;
  saveGame();

  titleScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");

  introStep = 0;

  messageText.classList.remove("day-text");
  messageText.innerHTML = days[currentDay].intro;

  introNextButton.textContent = "▶ つぎへ";
});

introNextButton.addEventListener("click", () => {
  if (introStep === 0) {
    messageText.innerHTML = days[currentDay].day;
    messageText.classList.add("day-text");

    introNextButton.textContent = "▶ はじめる";
    introStep = 1;

    return;
  }

  introScreen.classList.add("hidden");
  questScreen.classList.remove("hidden");

  loadDay();
});

function resizeImage(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(maxWidth / img.width, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const resizedDataUrl = canvas.toDataURL("image/jpeg", quality);
        console.log("画像サイズ(KB):", Math.round(resizedDataUrl.length * 0.75 / 1024));
        resolve(resizedDataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function buildRecordScreen() {
  recordList.innerHTML = `
    <div class="quest-card">
      <h3>🏆 BEST SHOT</h3>
      <input id="bestShotImage" type="file" accept="image/*">
      <img id="bestShotPreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestShot">
      <button class="memo-button" data-target="bestShot" data-title="🏆 BEST SHOT">思い出を書く</button>
      <p id="bestShotMemoPreview" class="memo-preview"></p>
    </div>
    <div class="quest-card">
      <h3>🍖 No.1 GOURMET</h3>
      <input id="bestGourmetImage" type="file" accept="image/*">
      <img id="bestGourmetPreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestGourmet">
      <button class="memo-button" data-target="bestGourmet" data-title="🍖 No.1 GOURMET">思い出を書く</button>
      <p id="bestGourmetMemoPreview" class="memo-preview"></p>
    </div>
    <div class="quest-card">
      <h3>😊 No.1 HAPPY</h3>
      <input id="bestHappyImage" type="file" accept="image/*">
      <img id="bestHappyPreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestHappy">
      <button class="memo-button" data-target="bestHappy" data-title="😊 No.1 HAPPY">思い出を書く</button>
      <p id="bestHappyMemoPreview" class="memo-preview"></p>
    </div>
    <div class="quest-card">
      <h3>💛 No.1 CUTE</h3>
      <input id="bestCuteImage" type="file" accept="image/*">
      <img id="bestCutePreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestCute">
      <button class="memo-button" data-target="bestCute" data-title="💛 No.1 CUTE">思い出を書く</button>
      <p id="bestCuteMemoPreview" class="memo-preview"></p>
    </div>
  `;
  document.getElementById("bestShot").value =
    adventureBook[currentDay]?.bestShot || "";
  document.getElementById("bestGourmet").value =
    adventureBook[currentDay]?.bestGourmet || "";
  document.getElementById("bestHappy").value =
    adventureBook[currentDay]?.bestHappy || "";
  document.getElementById("bestCute").value =
    adventureBook[currentDay]?.bestCute || "";

function setupImagePreview(inputId, previewId, dataKey) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  input.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const resizedImage = await resizeImage(file);
      const imageKey = `${inputId}_${currentDay}`;
      await saveImage(imageKey, resizedImage);
      preview.src = resizedImage;
      preview.dataset.imageKey = imageKey;
      preview.style.display = "block";
      // 写真を選んだ時点で画像キーを保存
      if (!adventureBook[currentDay]) {
        adventureBook[currentDay] = {};
      }
      adventureBook[currentDay][dataKey] = imageKey;
      console.log("画像キー保存:", dataKey, imageKey);
    } catch (error) {
      console.error("画像保存エラー:", error);
    }
  });
}
setupImagePreview("bestShotImage", "bestShotPreview", "bestShotImage");
setupImagePreview("bestGourmetImage", "bestGourmetPreview", "bestGourmetImage");
setupImagePreview("bestHappyImage", "bestHappyPreview", "bestHappyImage");
setupImagePreview("bestCuteImage", "bestCutePreview", "bestCuteImage");

  async function restoreSavedImage(dataKey, previewId) {
    const imageKey = adventureBook[currentDay]?.[dataKey];
    if (!imageKey) return;
    const preview = document.getElementById(previewId);
    try {
      const imageData = await loadImage(imageKey);
      console.log("画像復元:", imageKey, imageData ? "成功" : "データなし");
      if (!imageData) return;
      preview.src = imageData;
      preview.dataset.imageKey = imageKey;
      preview.style.display = "block";
    } catch (error) {
      console.error("画像復元エラー:", error);
    }
  }
  await restoreSavedImage("bestShotImage", "bestShotPreview");
  await restoreSavedImage("bestGourmetImage", "bestGourmetPreview");
  await restoreSavedImage("bestHappyImage", "bestHappyPreview");
  await restoreSavedImage("bestCuteImage", "bestCutePreview");
}
recordList.addEventListener("click", (e) => {
  const button = e.target.closest(".memo-button");
  if (!button) return;
  currentMemoTarget = button.dataset.target;
  console.log("メモを開く:", currentMemoTarget);
  memoTitle.textContent =
    button.dataset.title + " の思い出";
  const hiddenInput =
    document.getElementById(currentMemoTarget);
  memoText.value =
    hiddenInput ? hiddenInput.value : "";
  memoModal.classList.remove("hidden");
  memoText.focus();
});

  saveMemoButton.addEventListener("click", () => {
    if (!currentMemoTarget) return;
    const text = memoText.value;
    document.getElementById(currentMemoTarget).value = text;
    const preview =
      document.getElementById(
        currentMemoTarget + "MemoPreview"
      );
    if (preview) {
      preview.textContent = text;
    }
    memoModal.classList.add("hidden");
    currentMemoTarget = null;
  });
  cancelMemoButton.addEventListener("click", () => {
    memoModal.classList.add("hidden");
    currentMemoTarget = null;
  });

function saveGame() {
const saveData = {
    currentDay,
    currentScene,
    adventureBook,
    birthdayShown
  };
  try {
    localStorage.setItem(
      "shunQuestSave",
      JSON.stringify(saveData)
    );
    console.log("保存成功");
  } catch (e) {
    console.error("保存失敗", e);
    alert(e.message);
  }
}

function loadDay() {
  dayQuestTitle.textContent = days[currentDay].chapter;

  mainQuestTitle.textContent = days[currentDay].mainQuest.title;
  mainQuestText.textContent = days[currentDay].mainQuest.text;

  bonusQuestTitle.textContent = days[currentDay].bonusQuest.title;
  bonusQuestText.textContent = days[currentDay].bonusQuest.text;
}

  function resetQuestScreen() {
    // MAIN QUEST
    mainQuestClearButton.disabled = false;
    mainQuestClearButton.textContent = "▶ CLEAR";
    // BONUS QUEST
    bonusQuestClearButton.disabled = false;
    bonusQuestClearButton.textContent = "▶ CLEAR";
    // 見た目
    document
      .querySelector(".main-quest")
      .classList.remove("clear");
    document
      .querySelector(".bonus-quest")
      .classList.remove("clear");
  }

// 冒険の書 //
const albumPages = [];
const coverTexts = {
  "🏆 BEST SHOT": "この旅で見つけた最高の景色たち",
  "🍖 No.1 GOURMET": "この旅で出会った最高のごはん",
  "😊 No.1 HAPPY": "この旅で一番楽しかった思い出",
  "💛 No.1 CUTE": "この旅で見つけた可愛い瞬間"
};
// アルバムカテゴリ //
const categories = [
  {
    title: "🏆 BEST SHOT",
    imageKey: "bestShotImage",
    textKey: "bestShot"
  },
  {
    title: "🍖 No.1 GOURMET",
    imageKey: "bestGourmetImage",
    textKey: "bestGourmet"
  },
  {
    title: "😊 No.1 HAPPY",
    imageKey: "bestHappyImage",
    textKey: "bestHappy"
  },
  {
    title: "💛 No.1 CUTE",
    imageKey: "bestCuteImage",
    textKey: "bestCute"
  }
];
function createAlbumPages() {
  albumPages.length = 0;
  categories.forEach(category => {
    albumPages.push({
      type: "cover",
      title: category.title
    });
    for (let day = 0; day < 2; day++) {
      albumPages.push({
        type: "memory",
        title: category.title,
        imageKey: category.imageKey,
        textKey: category.textKey,
        day
      })
    }
  });
}
createAlbumPages();

async function showAlbumPage() {
  const page = albumPages[albumPage];
  if (page.type === "cover") {
    showCoverPage(page);
  } else {
    await showMemoryPage(page);
  }
  setupAlbumButtons();
}

function showCoverPage(page){
    bookContent.innerHTML = `
      <div class="album-page album-cover-page">
        <h2>${page.title}</h2>
        <div class="cover-page">
          <p>${coverTexts[page.title]}</p>
        </div>
        <div class="album-nav">
          ${
            albumPage > 0
            ? `<button id="prevAlbumButton" class="album-nav-arrow" aria-label="前のページ">◀</button>`
            : ""
          }
          <button id="nextAlbumButton" class="album-nav-arrow" aria-label="次のページ">▶</button>
        </div>
      </div>
    `;
  }
  async function showMemoryPage(page) {
  const imageKey = adventureBook[page.day]?.[page.imageKey];

  console.log("=== アルバム画像確認 ===");
  console.log("DAY:", page.day);
  console.log("画像項目:", page.imageKey);
  console.log("画像キー:", imageKey);

  let imageSrc = "";

  if (imageKey) {
    imageSrc = await loadImage(imageKey);
    console.log("IndexedDB画像:", imageSrc ? "取得成功" : "データなし");
  }
    bookContent.innerHTML = `
      <div class="album-page">
        <div class="album-content">
          <div class="album-left">
            <div class="day-label">
              DAY${page.day + 1}
            </div>
            <div class="photo-card">
              <img class="book-image" src="${imageSrc}">
            </div>
          </div>
          <div class="album-right">
            <h2>${page.title || ""}</h2>
            <div class="memory-comment">
              ${(adventureBook[page.day]?.[page.textKey] || "").replace(/\n/g,"<br>")}
            </div>
          </div>
        </div>  
        <div class="album-nav">
          <button id="prevAlbumButton" class="album-nav-arrow" aria-label="前のページ">◀</button>
          ${
            albumPage < albumPages.length - 1
            ? `<button id="nextAlbumButton" class="album-nav-arrow" aria-label="次のページ">▶</button>`
            : isReadingFromTitle
              ? `<button id="finishAlbumButton">▶ タイトルへもどる</button>`
              : `<button id="finishAlbumButton">冒険の記録を見る</button>`
          }
        </div>
      </div>
    `;
  }
  function setupAlbumButtons() {
    const prevButton = document.getElementById("prevAlbumButton");
    const nextButton = document.getElementById("nextAlbumButton");
    const finishButton = document.getElementById("finishAlbumButton");
    if (prevButton) {
      prevButton.addEventListener("click", () => {
        changeAlbumPage(-1);
      });
    }
    if (nextButton) {
      nextButton.addEventListener("click", () => {
        changeAlbumPage(1);
      });
    }
    if (finishButton) {
      finishButton.addEventListener("click", () => {
        if (isReadingFromTitle) {
          isReadingFromTitle = false;
          bookScreen.classList.add("hidden");
          titleScreen.classList.remove("hidden");
          updateContinueButtonState();
          return;
        }
        summaryButton.click();
      });
    }
  }
  function changeAlbumPage(direction) {
    const nextPage = albumPage + direction;
    if (
      nextPage < 0 ||
      nextPage >= albumPages.length
    ) return;
    animatePage(direction, () => {
      albumPage = nextPage;
      showAlbumPage();
    });
  }

let touchStartX = 0;
bookContent.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
});
bookContent.addEventListener("touchend", (e) => {
  const touchEndX = e.changedTouches[0].screenX;
  const diff = touchEndX - touchStartX;
  // 右フリック
  if (diff > 60 && albumPage > 0) {
    changeAlbumPage(-1);
  }
  // 左フリック
  if (
    diff < -60 &&
    albumPage < albumPages.length - 1
  ) {
    changeAlbumPage(1);
  }
});
function animatePage(direction, callback) {
  const currentPage = document.querySelector(".album-page");
  if (!currentPage) {
    callback();
    return;
  }
  const exitClass =
    direction > 0
      ? "page-exit-left"
      : "page-exit-right";
  const enterClass =
    direction > 0
      ? "page-enter-left"
      : "page-enter-right";
  currentPage.classList.remove(
    "page-exit-left",
    "page-exit-right",
    "page-enter-left",
    "page-enter-right"
  );
  // 再描画してアニメーションをリセット
  void currentPage.offsetWidth;
  currentPage.classList.add(exitClass);
  setTimeout(() => {
    callback();
    requestAnimationFrame(() => {
      const newPage =
        document.querySelector(".album-page");
      if (!newPage) return;
      newPage.classList.remove(
        "page-exit-left",
        "page-exit-right",
        "page-enter-left",
        "page-enter-right"
      );
      void newPage.offsetWidth;
      newPage.classList.add(enterClass);
    });
  }, 350);
}
bonusQuestClearButton.addEventListener("click", () => {
  bonusQuestClearButton.disabled = true;
  bonusQuestClearButton.textContent = "CLEAR済";
  document.querySelector(".bonus-quest").classList.add("clear");
  showModal("QUEST CLEAR!");
});
const endingButton = document.getElementById("endingButton");
const endingScreen = document.getElementById("endingScreen");
const endingText = document.getElementById("endingText");
const nextDayButton = document.getElementById("nextDayButton");
endingButton.addEventListener("click", () => {
  currentScene = "ending";
  saveGame();
  questScreen.classList.add("hidden");
  endingScreen.classList.remove("hidden");
  endingText.innerHTML = `
DAY ${currentDay + 1} CLEAR!
俊は
今日という一日を
めいっぱい楽しんだ。

思い出をたずさえて
宿屋へたどり着いた。
  `.replace(/\n/g, "<br>");
});
nextDayButton.addEventListener("click", () => {
  currentScene = "inn";
  saveGame();
  endingScreen.classList.add("hidden");
  innScreen.classList.remove("hidden");
});
goBookButton.addEventListener("click", () => {
  currentScene = "record";
  saveGame();
  innScreen.classList.add("hidden");
  recordScreen.classList.remove("hidden");
  buildRecordScreen();
});


/*手紙*/
const letterButton = document.getElementById("letterButton");
const letterScreen = document.getElementById("letterScreen");
const closeLetterButton = document.getElementById("closeLetterButton");
const finalScreen = document.getElementById("finalScreen");
const finalText = document.getElementById("finalText");
letterButton.addEventListener("click", () => {
  if (summaryDay < days.length - 1) {
    summaryDay++;
    renderSummaryDigest();
    return;
  }

  currentScene = "bookshelf";
  saveGame();
  summaryScreen.classList.add("hidden");
  letterScreen.classList.remove("hidden");
});
closeLetterButton.addEventListener("click", () => {
  currentScene = "bookshelf";
  saveGame();
  letterScreen.classList.add("hidden");
  finalScreen.classList.remove("hidden");

  playFinalSequence();
});

function playFinalSequence() {
  finalText.classList.remove("fade-out");
  finalText.innerHTML = `
たくさんの経験値と<br>
たくさんの思い出を手に入れた！<br><br>

こうして、奈良でのレベル上げの旅は<br>
無事に幕を閉じた──
  `;

  setTimeout(() => {
    finalText.classList.add("fade-out");

    setTimeout(() => {
      finalText.classList.remove("fade-out");
      finalText.innerHTML = `
しかし──<br><br>

ふたりの冒険は<br>
まだまだ終わらない──！！！
      `;

      setTimeout(() => {
        finalText.innerHTML += `
<div class="to-be-continued">つぎの冒険へ つづく…</div>
        `;
      }, 2500);
    }, 600);
  }, 3800);
}

/*CLEARボタン*/
function showModal(text = "QUEST CLEAR!") {
  const modalText =
    clearModal.querySelector("p");
  modalText.innerHTML = text;
  clearModal.classList.remove("hidden");
  clearModal.classList.add("show");
  setTimeout(() => {
    clearModal.classList.remove("show");
    clearModal.classList.add("hidden");
  }, 1200);
}
mainQuestClearButton.addEventListener("click", () => {
  mainQuestClearButton.disabled = true;
  mainQuestClearButton.textContent = "CLEAR済";
  document.querySelector(".main-quest").classList.add("clear");
  showModal("QUEST CLEAR!");
});
// 最終日(最後のDAY)は「次の日」が存在せず本棚画面へ進むだけなので、
// ボタンの文言を日によって変える
function updateNextChapterButtonLabel() {
  nextChapterButton.textContent =
    currentDay === days.length - 1 ? "▶ 思い出の本棚へ" : "▶ 次の日へ";
}

saveRecordButton.addEventListener("click", () => {
  const oldData = adventureBook[currentDay] || {};
  adventureBook[currentDay] = {
    ...oldData,
    bestShot: document.getElementById("bestShot").value,
    bestGourmet: document.getElementById("bestGourmet").value,
    bestHappy: document.getElementById("bestHappy").value,
    bestCute: document.getElementById("bestCute").value
  };
  currentScene = "recordComplete";
  saveGame();
  showModal("冒険の書に記録された！");
  updateNextChapterButtonLabel();
  nextChapterButton.classList.remove("hidden");
});

nextChapterButton.addEventListener("click", () => {
if (currentDay === days.length - 1) {
  currentScene = "bookshelf";
  saveGame();
  recordScreen.classList.add("hidden");
  bookshelfScreen.classList.remove("hidden");
return;
}

currentDay++;
currentScene = "quest";
saveGame();
resetQuestScreen();

recordScreen.classList.add("hidden");
introScreen.classList.remove("hidden");

introStep = 0;

messageText.classList.remove("day-text");
messageText.innerHTML = days[currentDay].intro;

introNextButton.textContent = "▶ つぎへ";

nextChapterButton.classList.add("hidden");

});

openBookButton.addEventListener("click", () => {
  isReadingFromTitle = false;

  currentScene = "bookshelf";
  saveGame();

  bookshelfScreen.classList.add("hidden");
  bookScreen.classList.remove("hidden");

  albumPage = 0;
  showAlbumPage();
});

const summaryButton = document.getElementById("summaryButton");
const summaryScreen = document.getElementById("summaryScreen");
const summaryContent = document.getElementById("summaryContent");
const summaryTitle = document.getElementById("summaryTitle");

let summaryDay = 0;

async function renderSummaryDigest() {
  const day = summaryDay;
  summaryTitle.textContent = `DAY${day + 1} の思い出`;

  const cards = await Promise.all(
    categories.map(async (category) => {
      const imageKey = adventureBook[day]?.[category.imageKey];
      const imageSrc = imageKey ? await loadImage(imageKey) : "";
      return `
        <div class="digest-card">
          <div class="digest-photo">
            ${
              imageSrc
              ? `<img src="${imageSrc}" alt="${category.title}">`
              : `<div class="digest-photo-empty">NO PHOTO</div>`
            }
          </div>
          <p class="digest-label">${category.title}</p>
        </div>
      `;
    })
  );

  summaryContent.innerHTML = `<div class="digest-grid">${cards.join("")}</div>`;

  letterButton.textContent =
    summaryDay < days.length - 1 ? "▶ 次のページへ" : "▶ 手紙を読む";
}

summaryButton.addEventListener("click", () => {
  currentScene = "bookshelf";
  saveGame();

  bookScreen.classList.add("hidden");
  summaryScreen.classList.remove("hidden");

  summaryDay = 0;
  renderSummaryDigest();
});

continueButton.addEventListener("click", () => {

  const saveData = JSON.parse(
    localStorage.getItem("shunQuestSave")
  );

  if (!saveData) {
    alert("セーブデータがありません");
    return;
  }

  currentDay = saveData.currentDay;
  if (saveData.adventureBook) {
    adventureBook = saveData.adventureBook;
  }
  birthdayShown = !!saveData.birthdayShown;

currentScene = saveData.currentScene;
  switch(currentScene) {
    case "recordComplete":
      titleScreen.classList.add("hidden");
      recordScreen.classList.remove("hidden");
      buildRecordScreen();
      updateNextChapterButtonLabel();
      nextChapterButton.classList.remove("hidden");
      return;
    case "record":
      titleScreen.classList.add("hidden");
      recordScreen.classList.remove("hidden");
      buildRecordScreen();
      return;
    case "inn":
      titleScreen.classList.add("hidden");
      innScreen.classList.remove("hidden");
      return;
    case "ending":
      titleScreen.classList.add("hidden");
      endingScreen.classList.remove("hidden");
      endingText.innerHTML = `
  DAY ${currentDay + 1} CLEAR!
  俊は
  今日という一日を
  めいっぱい楽しんだ。

  思い出をたずさえて
  宿屋へたどり着いた。
  `.replace(/\n/g, "<br>");
      return;
    case "quest":
      if (currentDay === 1 && !birthdayShown) {
        birthdayShown = true;
        saveGame();
        showBirthdaySurprise();
        return;
      }
      titleScreen.classList.add("hidden");
      questScreen.classList.remove("hidden");
      loadDay();
      return;
    case "bookshelf":
      titleScreen.classList.add("hidden");
      bookshelfScreen.classList.remove("hidden");
      return;
  }

  introStep = 0;

  messageText.classList.remove("day-text");
  messageText.innerHTML =
    days[currentDay].intro;

  introNextButton.textContent =
    "▶ つぎへ";

});