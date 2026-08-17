const correctPassword = "SR";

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

const memoModal = document.getElementById("memoModal");
const memoText = document.getElementById("memoText");
const memoTitle = document.getElementById("memoTitle");
const saveMemoButton = document.getElementById("saveMemoButton");
const cancelMemoButton = document.getElementById("cancelMemoButton");
let currentMemoTarget = null;

const days = [
{
day: "DAY 1",
chapter: "第一章 旅立ち",

intro: `

火の国への旅が
いま始まる──
`,
mainQuest: {
  title: "火の国への道を進め",
  text: "新たな冒険の始まりだ。"
},
bonusQuest: {
  title: "ご当地の味を発見せよ",
  text: "旅の楽しみは食にもある。"
}
},

{
day: "DAY 2",
chapter: "第二章 試練",
intro: `

試練の地へ
足を踏み入れる──
`,
mainQuest: {
  title: "絶景をその目に焼き付けよ",
  text: "忘れられない景色を探そう。"
},

bonusQuest: {
  title: "旅の幸運を見つけよ",
  text: "小さな発見も冒険の一部だ。"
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

const openingText = `
2026年 9月──

またひとりの冒険者に
新たな旅が訪れた。

これは
ふたりで完成させる
冒険の書である。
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
if (passwordInput.value === correctPassword) {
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
        resolve(resizedDataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
  const resizedDataUrl = canvas.toDataURL("image/jpeg", quality);

console.log("画像サイズ(KB):", Math.round(resizedDataUrl.length * 0.75 / 1024));

resolve(resizedDataUrl);
}

async function buildRecordScreen() {
  recordList.innerHTML = `
    <div class="quest-card">
      <h3>🏆 BEST SHOT</h3>
      <input id="bestShotImage" type="file" accept="image/*">
      <img id="bestShotPreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestShot">
      <button class="memo-button" data-target="bestShot">📝 思い出を書く</button>
    </div>
    <div class="quest-card">
      <h3>🍖 No.1 GOURMET</h3>
      <input id="bestGourmetImage" type="file" accept="image/*">
      <img id="bestGourmetPreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestGourmet">
      <button class="memo-button" data-target="bestGourmet" data-title="🍖 No.1 GOURMET">📝 思い出を書く</button>
      <p id="bestGourmetMemoPreview" class="memo-preview"></p>
    </div>
    <div class="quest-card">
      <h3>😊 No.1 HAPPY</h3>
      <input id="bestHappyImage" type="file" accept="image/*">
      <img id="bestHappyPreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestHappy">
      <button class="memo-button" data-target="bestHappy" data-title="😊 No.1 HAPPY">📝 思い出を書く</button>
      <p id="bestHappyMemoPreview" class="memo-preview"></p>
    </div>
    </div>
    <div class="quest-card">
      <h3>💛 No.1 CUTE</h3>
      <input id="bestCuteImage" type="file" accept="image/*">
      <img id="bestCutePreview" class="record-preview" style="display:none;">
      <input type="hidden" id="bestCute">
      <button class="memo-button" data-target="bestCute" data-title="💛 No.1 CUTE">📝 思い出を書く</button>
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
    adventureBook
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
            ? `<button id="prevAlbumButton">◀ 前のページ</button>`
            : ""
          }
          <button id="nextAlbumButton">
            ページをめくる ▶
          </button>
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
          <button id="prevAlbumButton">◀ 前のページ</button>
          ${
            albumPage < albumPages.length - 1
            ? `<button id="nextAlbumButton">ページをめくる ▶</button>`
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
冒険者は
今日の冒険を終え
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
letterButton.addEventListener("click", () => {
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

});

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

summaryButton.addEventListener("click", () => {
  currentScene = "bookshelf";
  saveGame();

  bookScreen.classList.add("hidden");
  summaryScreen.classList.remove("hidden");

  summaryContent.innerHTML = `
    <div class="quest-card">
      <h3>冒険の記録</h3>
      <p>第一章　旅立ち</p>
      <p>第二章　試練</p>
      <p>第三章　帰還</p>
      <br>
      <p>ADVENTURE COMPLETE!</p>
    </div>
  `;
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

currentScene = saveData.currentScene;
  switch(currentScene) {
    case "recordComplete":
      titleScreen.classList.add("hidden");
      recordScreen.classList.remove("hidden");
      buildRecordScreen();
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
  冒険者は
  今日の冒険を終え

  宿屋へたどり着いた。
  `.replace(/\n/g, "<br>");
      return;
    case "quest":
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