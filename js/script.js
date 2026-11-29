document.addEventListener('DOMContentLoaded', function () {
	const header = document.querySelector('header');
	const menuButton = header.querySelector('.btn-menu');
	const mobileMenu = window.matchMedia('(max-width: 768px)');

	function setMenu(open) {
		header.classList.toggle('menu-show', open);
		menuButton.setAttribute('aria-expanded', String(open));
		menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
	}

	menuButton.addEventListener('click', function () {
		setMenu(menuButton.getAttribute('aria-expanded') === 'false');
	});
	header.querySelector('.gnb-box').addEventListener('click', function (event) {
		if (mobileMenu.matches && event.target.closest('a')) setMenu(false);
	});
	header.addEventListener('keydown', function (event) {
		if (event.key === 'Escape' && header.classList.contains('menu-show')) {
			setMenu(false);
			menuButton.focus();
		}
	});
	mobileMenu.addEventListener('change', function () { setMenu(false); });

	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const video = document.querySelector('#bgVideo');
	if (video) {
		const toggle = document.querySelector('.video-toggle');
		let pausedByUser = false;

		function syncVideoButton() {
			toggle.textContent = video.paused ? '영상 재생' : '영상 일시정지';
		}

		function updateVideoMode() {
			const canPlay = !mobileMenu.matches && !reducedMotion.matches;
			toggle.hidden = !canPlay;

			if (!canPlay) {
				video.pause();
				if (video.hasAttribute('src')) {
					video.removeAttribute('src');
					video.load();
				}
				return;
			}

			if (!video.hasAttribute('src')) video.src = video.dataset.src;
			if (!pausedByUser) video.play().catch(syncVideoButton);
		}

		video.addEventListener('play', syncVideoButton);
		video.addEventListener('pause', syncVideoButton);
		toggle.addEventListener('click', function () {
			pausedByUser = !video.paused;
			if (pausedByUser) video.pause();
			else video.play().catch(syncVideoButton);
		});
		mobileMenu.addEventListener('change', updateVideoMode);
		reducedMotion.addEventListener('change', updateVideoMode);
		updateVideoMode();
	}

	if (window.AOS) {
		AOS.init({ disable: function () { return reducedMotion.matches; } });
	} else {
		document.querySelectorAll('[data-aos]').forEach(element => element.removeAttribute('data-aos'));
	}

	const cards = Array.from(document.querySelectorAll('#work .list-anchor'));
	const dialogs = cards.map(card => document.getElementById(card.getAttribute('aria-controls')));
	let opener;
	let currentDialog;
	let previewTimer;

	function showProject(index) {
		const previousDialog = currentDialog;
		const dialog = dialogs[index];
		clearTimeout(previewTimer);
		currentDialog = dialog;
		if (previousDialog) previousDialog.close();
		dialog.showModal();
		document.body.classList.add('over-hidden');
		dialog.querySelector('.pop-con-box').scrollTop = 0;

		if (window.jQuery && !reducedMotion.matches) {
			previewTimer = setTimeout(function () { mockupScrolling(jQuery(dialog)); }, 500);
		}
	}

	dialogs.forEach(function (dialog, index) {
		const prev = dialog.querySelector('.btn-popup-prev');
		const next = dialog.querySelector('.btn-popup-next');
		const close = dialog.querySelector('.btn-popup-close');
		prev.disabled = index === 0;
		next.disabled = index === dialogs.length - 1;
		prev.addEventListener('click', function () { showProject(index - 1); });
		next.addEventListener('click', function () { showProject(index + 1); });
		close.addEventListener('click', function () { dialog.close(); });

		cards[index].addEventListener('click', function () {
			opener = cards[index];
			showProject(index);
		});

		dialog.addEventListener('close', function () {
			if (window.jQuery) jQuery(dialog).find('.pop-img-box > div > div').stop().scrollTop(0);
			if (currentDialog !== dialog || dialog.open) return;
			clearTimeout(previewTimer);
			currentDialog = undefined;
			document.body.classList.remove('over-hidden');
			opener.focus();
		});

		dialog.addEventListener('keydown', keepFocusInDialog);
	});

	function keepFocusInDialog(event) {
		const dialog = event.currentTarget;
		if (event.key !== 'Tab') return;
		const focusable = Array.from(dialog.querySelectorAll('a[href], button:not(:disabled), [tabindex="0"]'))
			.filter(element => element.getClientRects().length > 0);
		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	function mockupScrolling(param) {
		var $box = param;
		var moImgHeight = $box.find('.pop-img-box .mo img').height();
		var calcMoHeight = Math.ceil(moImgHeight / 100) * 100;
		//var timer = 2000;
		var timer = parseInt(calcMoHeight * 2.25);

		$box.find('.pop-img-box > div').each(function () {
			var boxHeight = $(this).height();
			var imgHeight = $(this).find('img').height();
			var scrollHeight = imgHeight - boxHeight;

			if (!$box.prop('open')) {
				$(this).children('div').finish();
				$(this).children('div').scrollTop(0);
			} else {
				$(this).children('div').stop().animate({
					scrollTop: scrollHeight
				}, timer, 'linear', function () {
					$(this).stop().animate({
						scrollTop: 0
					}, timer, 'linear');
				});
			}
		});
	};

	const envelope = document.querySelector('.env-box');
	if (envelope) {
		const opener = envelope.closest('.open-env');
		const popup = document.querySelector('.contact-popup-outer');
		const info = popup.querySelector('.contact-info');
		const close = popup.querySelector('.btn-popup-close');
		let openTimer;
		envelope.classList.add('alarm');

		opener.addEventListener('click', function (event) {
			event.preventDefault();
			opener.closest('.env-outer').dataset.emails = '0';
			envelope.classList.remove('alarm');
			envelope.classList.add('open');
			clearTimeout(openTimer);
			openTimer = setTimeout(function () {
				popup.showModal();
				document.body.classList.add('over-hidden');
				info.classList.add('on');
				close.focus();
			}, reducedMotion.matches ? 0 : 1000);
		});

		function closeContact() {
			clearTimeout(openTimer);
			document.body.classList.remove('over-hidden');
			envelope.classList.remove('open');
			info.classList.remove('on');
			opener.focus();
		}

		close.addEventListener('click', function () { popup.close(); });
		popup.addEventListener('keydown', keepFocusInDialog);
		popup.addEventListener('close', closeContact);
		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && !popup.open && envelope.classList.contains('open')) closeContact();
		});
	}
});
