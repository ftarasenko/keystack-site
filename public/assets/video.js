// Click-to-load video player. Nothing is requested from VK Video or YouTube until the poster is pressed.
// The only hosts this file can load are the two in `embed`; ids come from data-* attributes and are validated.
(function () {
  var embed = {
    yt: function (id) {
      return 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    },
    vk: function (owner, id) {
      return 'https://vkvideo.ru/video_ext.php?oid=' + owner + '&id=' + id + '&hd=2&autoplay=1';
    }
  };

  function valid(root) {
    return /^[\w-]{11}$/.test(root.getAttribute('data-yt-id') || '') &&
      /^-?\d{1,12}$/.test(root.getAttribute('data-vk-owner') || '') &&
      /^\d{1,12}$/.test(root.getAttribute('data-vk-id') || '');
  }

  function init(root) {
    var frame = root.querySelector('[data-video-frame]');
    var poster = root.querySelector('[data-video-poster]');
    var group = root.querySelector('.player-switch');
    var choices = root.querySelectorAll('[data-provider]');
    var article = root.closest('.video-main');
    if (!frame || !poster || !valid(root)) return;

    var active = root.getAttribute('data-default') === 'yt' ? 'yt' : 'vk';
    var player = null;
    var title = root.getAttribute('data-title') || '';

    function source(provider) {
      return provider === 'yt'
        ? embed.yt(root.getAttribute('data-yt-id'))
        : embed.vk(root.getAttribute('data-vk-owner'), root.getAttribute('data-vk-id'));
    }
    function link(provider) {
      var plain = article && article.querySelector('[data-link="' + provider + '"]');
      return plain ? plain.getAttribute('href') : null;
    }
    function label(provider) {
      var button = root.querySelector('[data-provider="' + provider + '"]');
      return title + (button ? ' · ' + button.textContent : '');
    }
    function mount(provider) {
      if (!player) {
        player = document.createElement('iframe');
        player.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
        player.setAttribute('allowfullscreen', '');
        player.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        player.setAttribute('loading', 'lazy');
        player.setAttribute('width', '1280');
        player.setAttribute('height', '720');
        player.setAttribute('title', label(provider));
        player.src = source(provider);
        frame.replaceChildren(player);
      } else {
        player.setAttribute('title', label(provider));
        player.src = source(provider);
      }
      player.focus();
    }
    function select(provider) {
      active = provider;
      choices.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-provider') === provider));
      });
      var href = link(provider);
      if (href && !player) poster.setAttribute('href', href);
    }

    // With a script the poster is a button; without one it stays a link to the video page.
    poster.setAttribute('role', 'button');
    poster.removeAttribute('target');
    poster.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
      event.preventDefault();
      mount(active);
    });
    poster.addEventListener('keydown', function (event) {
      if (event.key === ' ') {
        event.preventDefault();
        mount(active);
      }
    });

    choices.forEach(function (button) {
      button.addEventListener('click', function () {
        var provider = button.getAttribute('data-provider');
        if (provider === active) return;
        select(provider);
        if (player) mount(provider);
      });
    });
    if (group) group.hidden = false;
    select(active);
  }

  document.querySelectorAll('[data-video]').forEach(init);
})();
