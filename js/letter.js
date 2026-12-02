// ─────────────────────────────────────────
// letter.js  —  Unlock flow & typewriter
// ─────────────────────────────────────────

const Letter = (() => {
  let unlockTimer = null;
  let typewriterTimer = null;
  let letterStarted = false;

  function initGiftFlow() {
    const openBtn = document.getElementById('gift-open-btn');
    const modal = document.getElementById('gift-modal');
    const closeBtn = document.getElementById('gift-close-btn');
    const addBtn = document.getElementById('gift-add-btn');
    const sendBtn = document.getElementById('gift-send-btn');
    const wishList = document.getElementById('wish-list');
    const senderInput = document.getElementById('sender-name');
    const status = document.getElementById('gift-status');
    const fallback = document.getElementById('gift-email-fallback');
    const sentWishes = document.getElementById('sent-wishes');
    const closeTitle = document.getElementById('close-title');
    const closeText = document.getElementById('close-text');

    if (closeTitle) closeTitle.textContent = CONFIG.giftClosingTitle;
    if (closeText) closeText.textContent = CONFIG.giftClosingText;

    openBtn?.addEventListener('click', () => {
      modal?.classList.remove('hidden');
    });

    closeBtn?.addEventListener('click', () => {
      modal?.classList.add('hidden');
    });

    addBtn?.addEventListener('click', () => {
      if (!wishList) return;
      const count = wishList.querySelectorAll('.wish-input').length;
      if (count >= 5) return;
      const input = document.createElement('input');
      input.className = 'wish-input';
      input.type = 'text';
      input.maxLength = 120;
      input.placeholder = `Wish #${count + 1}`;
      wishList.appendChild(input);
    });

    sendBtn?.addEventListener('click', async () => {
      if (!wishList) return;
      const senderName = senderInput?.value.trim() || '';
      if (!senderName) {
        if (status) status.textContent = 'Enter your name before sending.';
        senderInput?.focus();
        return;
      }

      const wishes = [...wishList.querySelectorAll('.wish-input')]
        .map(el => el.value.trim())
        .filter(Boolean);

      if (!wishes.length) {
        if (status) status.textContent = 'Add at least one wish before sending.';
        wishList.querySelector('.wish-input')?.focus();
        return;
      }

      const composeBody = `Hi love,\n\nHere are my wishes:\n${wishes.map((w, i) => `${i + 1}. ${w}`).join('\n')}\n\nFrom,\n${senderName}`;

      fallback?.classList.add('hidden');
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending...';
      if (status) status.textContent = 'Sending...';

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONFIG.giftRecipientEmail)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: CONFIG.giftMailSubject,
            name: senderName,
            message: composeBody,
            _template: 'basic',
            _captcha: 'false'
          })
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || (result.success !== true && result.success !== 'true')) {
          throw new Error('Email delivery failed');
        }

        if (sentWishes) {
          sentWishes.replaceChildren(...wishes.map(wish => {
            const item = document.createElement('li');
            item.textContent = wish;
            return item;
          }));
        }

        if (status) status.textContent = 'Sent! to the creator.';
        if (closeTitle) closeTitle.textContent = 'Sent! to the creator.';
        if (closeText) closeText.textContent = 'Your wishes reached the creator.';
        modal?.classList.add('hidden');
        Screen.show('s-close');
      } catch {
        if (status) status.textContent = 'Could not send. Open the FormSubmit activation email once, then try again.';
      } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send To Creator';
      }
    });
  }

  /** Show unlock envelope, then transition to letter */
  function goUnlock() {
    letterStarted = false;
    if (unlockTimer) clearTimeout(unlockTimer);
    if (typewriterTimer) clearInterval(typewriterTimer);

    Screen.show('s-unlock');
    const envelope = document.getElementById('open-letter-btn');
    envelope?.addEventListener('click', goLetter, { once: true });
    unlockTimer = setTimeout(goLetter, CONFIG.unlockDuration);
  }

  /** Populate and show the letter with typewriter effect */
  function goLetter() {
    if (letterStarted) return;
    letterStarted = true;

    if (unlockTimer) clearTimeout(unlockTimer);
    if (typewriterTimer) clearInterval(typewriterTimer);

    // Inject config values into DOM
    const dateEl = document.getElementById('l-date');
    const textEl = document.getElementById('l-text');
    const dearEl = document.querySelector('.letter-dear');
    const nameEl = document.querySelector('.letter-sign-name');

    if (dateEl) dateEl.textContent = CONFIG.letterDate;
    if (dearEl) dearEl.textContent = CONFIG.salutation;
    if (nameEl) nameEl.textContent = CONFIG.senderName;

    Screen.show('s-letter');

    // Typewriter
    if (textEl) {
      textEl.textContent = '';
      let i = 0;
      const body = CONFIG.letterBody;
      typewriterTimer = setInterval(() => {
        textEl.textContent += body[i];
        i++;
        if (i >= body.length) {
          clearInterval(typewriterTimer);
          typewriterTimer = null;
        }
      }, CONFIG.typewriterSpeed);
    }
  }

  return { goUnlock, goLetter, initGiftFlow };
})();
