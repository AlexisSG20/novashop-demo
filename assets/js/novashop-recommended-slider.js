document.addEventListener('DOMContentLoaded', function () {
  const sliders = document.querySelectorAll('.novashop-recommended-slider.has-slider');

  sliders.forEach(function (slider) {
    const viewport = slider.querySelector('.novashop-recommended-viewport');
    const track = slider.querySelector('.novashop-recommended-track');
    const slides = Array.from(slider.querySelectorAll('.novashop-recommended-slide'));
    const prevButton = slider.querySelector('.novashop-recommended-arrow--left');
    const nextButton = slider.querySelector('.novashop-recommended-arrow--right');
    const dotsContainer = slider.parentElement.querySelector('.novashop-recommended-dots');

    if (!viewport || !track || slides.length <= 1) {
      return;
    }

    let currentIndex = 0;
    let maxIndex = 0;
    let dots = [];
    let touchStartX = 0;
    let touchStartY = 0;

    function updateDots() {
      if (!dotsContainer) {
        return;
      }

      dotsContainer.innerHTML = '';
      dots = [];

      if (maxIndex <= 0) {
        return;
      }

      for (let i = 0; i <= maxIndex; i++) {
        const dot = document.createElement('span');
        dot.className = 'novashop-recommended-dot';
        dot.addEventListener('click', function () {
          currentIndex = i;
          updateSlider();
        });
        dotsContainer.appendChild(dot);
        dots.push(dot);
      }
    }

    function updateSlider() {
      const slideGap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || '0');
      const slideWidth = slides[0].getBoundingClientRect().width;
      const offset = (slideWidth + slideGap) * currentIndex;

      track.style.transform = 'translateX(-' + offset + 'px)';

      dots.forEach(function (dot, index) {
        dot.classList.toggle('novashop-recommended-dot--active', index === currentIndex);
      });
    }

    function rebuild() {
      maxIndex = Math.max(slides.length - 1, 0);

      if (currentIndex > maxIndex) {
        currentIndex = maxIndex;
      }

      updateDots();
      updateSlider();
    }

    function handleSwipe(deltaX) {
      if (Math.abs(deltaX) < 40 || maxIndex <= 0) {
        return;
      }

      currentIndex = deltaX < 0
        ? (currentIndex >= maxIndex ? 0 : currentIndex + 1)
        : (currentIndex <= 0 ? maxIndex : currentIndex - 1);

      updateSlider();
    }

    if (prevButton) {
      prevButton.addEventListener('click', function () {
        currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
        updateSlider();
      });
    }

    if (nextButton) {
      nextButton.addEventListener('click', function () {
        currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        updateSlider();
      });
    }

    slider.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) {
        return;
      }

      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    slider.addEventListener('touchend', function (event) {
      if (!event.changedTouches || event.changedTouches.length !== 1) {
        return;
      }

      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        handleSwipe(deltaX);
      }
    }, { passive: true });

    window.addEventListener('resize', rebuild);
    rebuild();
  });
});
