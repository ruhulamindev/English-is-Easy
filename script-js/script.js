// data fetch
const lessonData = () => {
  fetch("https://openapi.programming-hero.com/api/levels/all")
    .then((res) => res.json()) // Promise of response
    .then((json) => displayLessons(json.data)); // promise of json data
};

const displayLessons = (lessons) => {
  // get the container & empty
  const lessonContainer = document.getElementById("lesson-container");
  lessonContainer.innerHTML = "";

  // get into every lessons
  for (let lesson of lessons) {
    // create element
    const div = document.createElement("div");
    div.innerHTML = `
                <button id="lesson-btn-${lesson.level_no}" onclick="cardLoader(${lesson.level_no})" class ="lesson-btn border border-[#422AD5] mt-4 hover:bg-[#422AD5] hover:text-white p-2 rounded text-[#422AD5]"><span><i class="fa-solid fa-book-open"></i></span> Lesson -${lesson.level_no}</button>
    `;

    // append into container
    lessonContainer.appendChild(div);
  }
};

lessonData();

//-------------------------------------------------------------------------------
// remove active button
const removeButton = () => {
  const lessonButtons = document.querySelectorAll(".lesson-btn");
  // console.log(lessonButtons)
  lessonButtons.forEach((btn) => btn.classList.remove("active"));
};

//----------------------------------------------------------------------------

// cardLoader Function
const cardLoader = (id) => {
  manageSpinner(true);
  fetch(`https://openapi.programming-hero.com/api/level/${id}`)
    .then((res) => res.json())
    .then((json) => {
      removeButton(); // remove all active class

      const clickBtn = document.getElementById(`lesson-btn-${id}`);
      clickBtn.classList.add("active"); // add active class

      displayCard(json.data);
    });
};

const displayCard = (posts) => {
  const cardContainer = document.getElementById("card-container");
  cardContainer.innerHTML = "";

  if (posts.length == 0) {
    cardContainer.innerHTML = `
        <div class="text-center space-y-2 my-8 col-span-full">
        <img class="mx-auto" src="assets/alert-error.png" alt="Empty Logo">
        <p class="text-gray-400 siliguri">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
        <h1 class="text-2xl siliguri">নেক্সট Lesson এ যান</h1>
        </div>
    `;
    manageSpinner(false);
    return;
  }

  posts.forEach((post) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <div class="bg-white rounded text-center p-8 shadow-lg space-y-3">
        <h1 class="font-bold">${post.word ? post.word : "শব্দ পাওয়া যায়নি"}</h1>
        <p class="font-medium">Meaning / pronunciation</p>
        <h1 class="siliguri font-semibold">${
          post.meaning ? post.meaning : "শব্দ পাওয়া যায়নি"
        } / ${
      post.pronunciation ? post.pronunciation : "pronunciation পাওয়া যায়নি"
    }</h1>
        <div class="flex justify-between items-center mt-8">
          <button onclick="loadDetails(${
            post.id
          })" class="bg-[#1A91FF15] cursor-pointer rounded p-3"><i class="fa-solid fa-circle-info"></i></button>
          <button onclick="pronounceWord('${post.word}')" class="bg-[#1A91FF15] cursor-pointer rounded p-3"><i class="fa-solid fa-volume-high"></i></button>
        </div>
      </div>
        
        `;
    cardContainer.appendChild(div);
  });
  manageSpinner(false);
};

//-----------------------------------------------------------------------------
// synonyms function and map loop
const createElement = (arr) => {
  const htmlElements = arr.map((el) => `<span class="btn">${el}</span>`);
  return htmlElements.join(" ");
};

//------------------------------------------------------------------------

// details show
const loadDetails = async (id) => {
  const url = `https://openapi.programming-hero.com/api/word/${id}`;
  const res = await fetch(url);
  const data = await res.json();
  displayDetails(data.data);
};

const displayDetails = (post) => {
  const openModal = document.getElementById("details");

  openModal.innerHTML = `
           <div>
            <h1 class="font-bold text-xl">
              ${post.word} (<span
                ><i class="fa-solid fa-microphone-lines"></i
              ></span>
              :${post.pronunciation})
            </h1>
          </div>
          <div>
            <h2 class="font-semibold">meaning</h2>
            <p class="siliguri semibold">${
              post.meaning ? post.meaning : "শব্দ পাওয়া যায়নি"
            }</p>
          </div>
          <div>
            <h2 class="font-bold">Example</h2>
            <p class="text-gray-400">${post.sentence}</p>
          </div>
          <div>
            <h2 class="mb-4 bg-[#3D26C710] p-2 rounded siliguri">সমার্থক শব্দ গুলো</h2>
            <div>${createElement(post.synonyms)}</div>
          </div>
  `;
  document.getElementById("open_modal").showModal();
};

//--------------------------------------------------------------
// loading spinner
const manageSpinner = (status) => {
  if (status == true) {
    document.getElementById("spinner").classList.remove("hidden");
    document.getElementById("card-container").classList.add("hidden");
  } else {
    document.getElementById("card-container").classList.remove("hidden");
    document.getElementById("spinner").classList.add("hidden");
  }
};

//---------------------------------------------------------------
// search section
document.getElementById("button-search").addEventListener("click", () => {
  removeButton();
  const input = document.getElementById("input-search");
  const searchValue = input.value.trim().toLowerCase();

  fetch("https://openapi.programming-hero.com/api/words/all")
    .then((res) => res.json())
    .then((json) => {
      const allWord = json.data;
      const filterWords = allWord.filter((words) =>
        words.word.toLowerCase().includes(searchValue)
      );

      displayCard(filterWords);
    });
});

//---------------------------------------------------------------------------
// voice section
function pronounceWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-EN"; // English
  window.speechSynthesis.speak(utterance);
}