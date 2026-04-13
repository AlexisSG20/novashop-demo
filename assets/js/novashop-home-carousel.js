document.addEventListener('DOMContentLoaded', function () {
  const carousels = document.querySelectorAll('.novashop-home-carousel.has-slider');

  carousels.forEach(function (carousel) {
    const track = carousel.querySelector('.novashop-home-carousel__track');
    const cards = Array.from(carousel.querySelectorAll('.novashop-home-card'));
    const prevButton = carousel.querySelector('.novashop-home-carousel__arrow--left');
    const nextButton = carousel.querySelector('.novashop-home-carousel__arrow--right');
    const dotsContainer = carousel.parentElement.querySelector('.novashop-home-carousel__dots');

    if (!track || cards.length <= 1) {
      return;
    }

    let currentIndex = 0;
    let maxIndex = 0;
    let dots = [];
    let touchStartX = 0;
    let touchStartY = 0;

    function getVisibleCards() {
      if (window.matchMedia('(max-width: 640px)').matches) {
        return parseInt(carousel.dataset.visibleMobile || '1', 10);
      }

      if (window.matchMedia('(max-width: 980px)').matches) {
        return parseInt(carousel.dataset.visibleTablet || '2', 10);
      }

      return parseInt(carousel.dataset.visibleDesktop || '3', 10);
    }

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
        dot.className = 'novashop-home-carousel__dot';
        dot.addEventListener('click', function () {
          currentIndex = i;
          updateSlider();
        });
        dotsContainer.appendChild(dot);
        dots.push(dot);
      }
    }

    function updateSlider() {
      const gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || '0');
      const cardWidth = cards[0].getBoundingClientRect().width;
      const offset = (cardWidth + gap) * currentIndex;

      track.style.transform = 'translateX(-' + offset + 'px)';

      dots.forEach(function (dot, index) {
        dot.classList.toggle('novashop-home-carousel__dot--active', index === currentIndex);
      });
    }

    function rebuild() {
      const visibleCards = Math.min(getVisibleCards(), cards.length);
      maxIndex = Math.max(cards.length - visibleCards, 0);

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

    carousel.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) {
        return;
      }

      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    carousel.addEventListener('touchend', function (event) {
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
