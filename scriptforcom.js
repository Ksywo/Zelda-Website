// === COMMUNITY POSTS ===
const form = document.getElementById("post-form");
const postsContainer = document.getElementById("posts");

let posts = JSON.parse(localStorage.getItem("zeldaPosts")) || [];

// Функция отрисовки всех постов
function renderPosts() {
  postsContainer.innerHTML = "";
  posts.forEach((post) => {
    const postElement = document.createElement("div");
    postElement.classList.add("post");

    // Имя пользователя
    const title = document.createElement("h3");
    title.textContent = post.username || "Безымянный герой";

    // Сообщение
    const text = document.createElement("p");
    text.textContent = post.message;

    postElement.appendChild(title);
    postElement.appendChild(text);

    // Изображение или видео-файл
    if (post.mediaType && post.mediaData) {
      const mediaElement = document.createElement(
        post.mediaType === "video" ? "video" : "img"
      );
      mediaElement.src = post.mediaData;
      if (post.mediaType === "video") mediaElement.controls = true;
      postElement.appendChild(mediaElement);
    }

    // YouTube превью
    if (post.videoLink) {
      const videoDiv = document.createElement("div");
      videoDiv.classList.add("youtube-preview");

      // Извлекаем ID из ссылки YouTube
      const match = post.videoLink.match(
        /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/
      );
      const videoId = match ? match[1] : null;

      if (videoId) {
        // Создаём мини-превью
        const thumb = document.createElement("img");
        thumb.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        thumb.alt = "YouTube preview";

        const playButton = document.createElement("div");
        playButton.classList.add("play-button");

        const link = document.createElement("a");
        link.href = `https://www.youtube.com/watch?v=${videoId}`;
        link.target = "_blank";
        link.appendChild(thumb);
        link.appendChild(playButton);

        videoDiv.appendChild(link);
      } else {
        const a = document.createElement("a");
        a.href = post.videoLink;
        a.textContent = "Watch video";
        a.target = "_blank";
        videoDiv.appendChild(a);
      }

      postElement.appendChild(videoDiv);
    }

    postsContainer.prepend(postElement);
  });
}

// Инициализация
if (form) {
  renderPosts();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const message = document.getElementById("message").value;
    const mediaInput = document.getElementById("media");
    const videoLink = document.getElementById("video-link")?.value?.trim();
    const file = mediaInput.files[0];

    const newPost = {
      username,
      message,
      mediaType: null,
      mediaData: null,
      videoLink: videoLink || null,
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        newPost.mediaType = file.type.startsWith("video") ? "video" : "image";
        newPost.mediaData = e.target.result;

        posts.push(newPost);
        localStorage.setItem("zeldaPosts", JSON.stringify(posts));
        renderPosts();
        form.reset();
      };
      reader.readAsDataURL(file);
    } else {
      posts.push(newPost);
      localStorage.setItem("zeldaPosts", JSON.stringify(posts));
      renderPosts();
      form.reset();
    }
  });
}
