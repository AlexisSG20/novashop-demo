document.addEventListener('DOMContentLoaded', function () {
  const sliders = document.querySelectorAll('.novashop-featured-slider-wrapper');
  const autoplayDelay = 5000;

  sliders.forEach(function (sliderWrapper) {
    const slides = Array.from(sliderWrapper.querySelectorAll('.featured-slider-card'));
    const prevButton = sliderWrapper.querySelector('.featured-slider-arrow--left');
    const nextButton = sliderWrapper.querySelector('.featured-slider-arrow--right');
    const dotsContainer = sliderWrapper.parentElement.querySelector('.featured-slider-dots');
    const dots = dotsContainer ? Array.from(dotsContainer.querySelectorAll('.featured-slider-dot')) : [];

    if (!slides.length) {
      return;
    }

    let currentIndex = slides.findIndex(function (slide) {
      return slide.classList.contains('is-active');
    });

    if (currentIndex < 0) {
      currentIndex = 0;
      slides[0].classList.add('is-active');
    }

    let autoplayId = null;
    let touchStartX = 0;
    let touchStartY = 0;

    function updateSlider(index) {
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('featured-slider-dot--active', dotIndex === index);
      });

      currentIndex = index;
    }

    function showNextSlide() {
      const nextIndex = (currentIndex + 1) % slides.length;
      updateSlider(nextIndex);
    }

    function showPrevSlide() {
      const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateSlider(prevIndex);
    }

    function stopAutoplay() {
      if (autoplayId) {
        window.clearInterval(autoplayId);
        autoplayId = null;
      }
    }

    function startAutoplay() {
      if (slides.length <= 1) {
        return;
      }

      stopAutoplay();
      autoplayId = window.setInterval(showNextSlide, autoplayDelay);
    }

    function restartAutoplay() {
      startAutoplay();
    }

    function handleSwipe(deltaX) {
      if (Math.abs(deltaX) < 40 || slides.length <= 1) {
        return;
      }

      if (deltaX < 0) {
        showNextSlide();
      } else {
        showPrevSlide();
      }

      restartAutoplay();
    }

    if (nextButton) {
      nextButton.addEventListener('click', function () {
        showNextSlide();
        restartAutoplay();
      });
    }

    if (prevButton) {
      prevButton.addEventListener('click', function () {
        showPrevSlide();
        restartAutoplay();
      });
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        updateSlider(dotIndex);
        restartAutoplay();
      });
    });

    sliderWrapper.addEventListener('mouseenter', stopAutoplay);
    sliderWrapper.addEventListener('mouseleave', startAutoplay);

    sliderWrapper.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) {
        return;
      }

      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
      stopAutoplay();
    }, { passive: true });

    sliderWrapper.addEventListener('touchend', function (event) {
      if (!event.changedTouches || event.changedTouches.length !== 1) {
        startAutoplay();
        return;
      }

      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        handleSwipe(deltaX);
      } else {
        startAutoplay();
      }
    }, { passive: true });

    startAutoplay();
  });
});
