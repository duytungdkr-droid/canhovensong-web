/* Tùng Sun Group · main.js v0.2 */
(function () {
	var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var hover = matchMedia('(hover: hover)').matches;
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

	/* Menu kính: đậm lên khi rời bìa; menu điện thoại */
	var hd = $('.hd'), btn = $('.hd__burger'), nav = $('#menu');
	var firstDark = $('.fg') || $('.mo') || $('.hm') || $('.hs') || $('.hx') || null;
	var onScroll = function () {
		var lim = firstDark ? firstDark.offsetHeight - 90 : 10;
		hd.classList.toggle('is-solid', window.scrollY > lim);
	};
	if (hd) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
	if (btn && nav) {
		btn.addEventListener('click', function () {
			var open = btn.getAttribute('aria-expanded') !== 'true';
			btn.setAttribute('aria-expanded', open);
			btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
			nav.classList.toggle('is-open', open);
			hd.classList.toggle('is-open', open);
			document.body.style.overflow = open ? 'hidden' : '';
		});
		nav.addEventListener('click', function (e) { if (e.target.closest('a') && nav.classList.contains('is-open')) { btn.click(); } });
	}

	/* Nút bìa chọn sẵn dự án trong form cuối trang */
	$$('[data-preset]').forEach(function (a) {
		a.addEventListener('click', function () {
			var sel = $('#form-f select');
			if (sel) { sel.value = a.getAttribute('data-preset'); }
		});
	});

	/* Tiêu đề hiện theo từng chữ (chữ vẫn nằm sẵn trong HTML cho Google) */
	$$('[data-words]').forEach(function (el) {
		if (reduce) { return; }
		var i = 0;
		(function walk(node) {
			Array.prototype.slice.call(node.childNodes).forEach(function (n) {
				if (n.nodeType === 3) {
					var frag = document.createDocumentFragment();
					n.textContent.split(/(\s+)/).forEach(function (part) {
						if (!part) { return; }
						if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
						var s = document.createElement('span');
						s.className = 'w'; s.textContent = part;
						s.style.animationDelay = (0.15 + i++ * 0.08) + 's';
						frag.appendChild(s);
					});
					n.parentNode.replaceChild(frag, n);
				} else if (n.nodeType === 1) { walk(n); }
			});
		})(el);
	});

	/* Bìa bản đồ: điểm sáng + khung ảnh + nội dung chạy luân phiên */
	var hm = $('.hm');
	if (hm) {
		var ms = $$('.hm__sc', hm), mp = $$('.hm__pin[data-i]', hm), mc = $$('.hm__card', hm), mt = $$('.hm__tab', hm), mi = 0, mtm;
		var mgo = function (i, manual) {
			mi = i;
			ms.forEach(function (e, k) { e.classList.toggle('is-on', k === i); if (k === i) { e.removeAttribute('aria-hidden'); } else { e.setAttribute('aria-hidden', 'true'); } });
			mc.forEach(function (e, k) { e.classList.toggle('is-on', k === i); });
			mp.forEach(function (e, k) { e.classList.toggle('is-on', k === i); e.setAttribute('aria-pressed', k === i); });
			mt.forEach(function (e, k) {
				e.setAttribute('aria-pressed', k === i);
				var b = e.querySelector('i'); b.style.animation = 'none'; void b.getBoundingClientRect(); b.style.animation = '';
				if (k === i && manual && e.scrollIntoView && e.parentNode.scrollWidth > e.parentNode.clientWidth) { e.parentNode.scrollTo({ left: e.offsetLeft - 16, behavior: 'smooth' }); }
			});
			clearTimeout(mtm);
			if (!reduce && !manual && ms.length > 1) { mtm = setTimeout(function () { mgo((mi + 1) % ms.length); }, 6500); }
			hm.classList.toggle('is-held', !!manual);
		};
		mp.concat(mt).forEach(function (b) { b.addEventListener('click', function () { mgo(+b.getAttribute('data-i'), true); }); });
		mgo(0);
	}

	/* Bìa luân phiên từng dự án */
	var hs = $('.hs');
	if (hs) {
		var hh = $$('.hs__half', hs), hb = $$('.hs__sw button', hs), hc = 0, ht;
		var hgo = function (i, manual) {
			hc = i;
			hh.forEach(function (h, k) { h.classList.toggle('is-on', k === i); if (k === i) { h.removeAttribute('aria-hidden'); } else { h.setAttribute('aria-hidden', 'true'); } });
			hb.forEach(function (b, k) {
				b.setAttribute('aria-pressed', k === i);
				var p = b.querySelector('.pg'); p.style.animation = 'none'; void p.getBoundingClientRect(); p.style.animation = '';
			});
			clearTimeout(ht);
			if (!reduce && !manual && hh.length > 1) { ht = setTimeout(function () { hgo((hc + 1) % hh.length); }, 6500); }
			hs.classList.toggle('is-held', !!manual);
		};
		hb.forEach(function (b, k) { b.addEventListener('click', function () { hgo(k, true); }); });
		hgo(0);
	}

	/* Bìa 2 cảnh */
	var hx = $('.hx');
	if (hx) {
		var scs = $$('.hx__sc', hx), metas = $$('.hx__meta', hx), bts = $$('.hx__sw button', hx), cur = 0, tm;
		var go = function (i, manual) {
			cur = i;
			scs.forEach(function (s, j) { s.classList.toggle('is-on', j === i); if (j === i) { var im = s.querySelector('img[loading]'); if (im) { im.loading = 'eager'; } } });
			metas.forEach(function (m, j) { m.classList.toggle('is-on', j === i); });
			bts.forEach(function (b, j) {
				b.setAttribute('aria-pressed', j === i);
				var p = b.querySelector('.pg'); p.style.animation = 'none'; void p.getBoundingClientRect(); p.style.animation = '';
			});
			clearTimeout(tm);
			if (!reduce && !manual) { tm = setTimeout(function () { go((cur + 1) % scs.length); }, 6500); }
			hx.classList.toggle('is-held', !!manual);
		};
		bts.forEach(function (b, j) { b.addEventListener('click', function () { go(j, true); }); });
		go(0);
	}

	/* Lọc dự án theo vùng */
	var fb = $$('.flt__b');
	fb.forEach(function (b) {
		b.addEventListener('click', function () {
			var r = b.getAttribute('data-r');
			fb.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
			$$('.pc').forEach(function (c) { c.hidden = r !== 'all' && c.getAttribute('data-r') !== r; });
		});
	});

	/* Hiện dần khi cuộn */
	var io = new IntersectionObserver(function (es) {
		es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
	}, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
	$$('.reveal').forEach(function (el, k) { el.style.transitionDelay = (k % 4) * 0.08 + 's'; io.observe(el); });

	/* Bảng thông tin dự án */
	var openDlg = function (d) { if (d && typeof d.showModal === 'function') { d.showModal(); } };
	$$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openDlg(document.getElementById(b.dataset.open)); }); });
	$$('dialog').forEach(function (d) {
		var x = d.querySelector('.pdlg__x');
		if (x) { x.addEventListener('click', function () { d.close(); }); }
		d.addEventListener('click', function (e) { if (e.target === d) { d.close(); } });
	});

	/* 2C: cuộn mở vòng tròn */
	var rv = $('.rv');
	if (rv && !reduce) {
		var tick = false;
		var upd = function () {
			tick = false;
			var r = rv.getBoundingClientRect(), total = rv.offsetHeight - innerHeight;
			var p = Math.min(1, Math.max(0, -r.top / total));
			var e = p < .1 ? 0 : Math.min(1, (p - .1) / .7);
			rv.style.setProperty('--p', e.toFixed(3));
			rv.style.setProperty('--r0', (e * 150).toFixed(1) + '%');
			rv.style.setProperty('--p2', Math.min(1, Math.max(0, (e - .45) / .35)).toFixed(3));
		};
		addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
		upd();
	}

	/* Thước phim: rê chuột chạy (máy tính), cuộn tới giữa màn hình chạy (điện thoại) */
	var cards = $$('.rc');
	var play = function (c) { var v = c.querySelector('video'); if (!v.src) { v.src = c.dataset.v; } c.classList.add('is-live'); v.play().catch(function () {}); };
	var stop = function (c) { var v = c.querySelector('video'); c.classList.remove('is-live'); v.pause(); };
	if (!reduce) {
		if (hover) {
			cards.forEach(function (c) {
				c.addEventListener('mouseenter', function () { play(c); });
				c.addEventListener('mouseleave', function () { stop(c); });
			});
		} else {
			var mid = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? play(e.target) : stop(e.target); }); }, { rootMargin: '-38% 0px -38% 0px' });
			cards.forEach(function (c) { mid.observe(c); });
		}
	}
	var lb = $('#lb');
	if (lb) {
		var lv = lb.querySelector('video');
		cards.forEach(function (c) {
			c.addEventListener('click', function () {
				cards.forEach(stop);
				lb.querySelector('h3').textContent = c.dataset.t;
				lb.querySelector('p').textContent = c.dataset.d;
				lv.src = c.dataset.full || c.dataset.v; lv.poster = c.querySelector('video').poster;
				lb.showModal(); lv.play().catch(function () {});
			});
		});
		lb.addEventListener('close', function () { lv.pause(); });
	}

	/* Video nền công trường: chỉ tải khi cuộn tới */
	$$('video[data-lazy]').forEach(function (v) {
		new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (e.isIntersecting) { if (!v.src) { v.src = v.dataset.lazy; } if (!reduce) { v.play().catch(function () {}); } }
				else { v.pause(); }
			});
		}, { rootMargin: '200px' }).observe(v);
	});
})();

/* v0.8 · Trang dự án: tab phân khu, menu mục, tính vay */
(function () {
	document.querySelectorAll('[data-tabs]').forEach(function (tabs) {
		var bs = tabs.querySelectorAll('[role=tab]');
		bs.forEach(function (b) {
			b.addEventListener('click', function () {
				bs.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); document.getElementById(x.getAttribute('aria-controls')).hidden = x !== b; });
			});
		});
	});
	var nav = document.querySelector('.pjn');
	if (nav) {
		var links = nav.querySelectorAll('a');
		var io = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (e.isIntersecting) {
					links.forEach(function (a) {
						var on = a.getAttribute('href') === '#' + e.target.id;
						a.classList.toggle('is-on', on);
						if (on && a.scrollIntoView) { nav.querySelector('.pjn__in').scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); }
					});
				}
			});
		}, { rootMargin: '-45% 0px -50% 0px' });
		links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) { io.observe(t); } });
		var top = nav.offsetTop;
		addEventListener('scroll', function () { document.body.classList.toggle('has-pjn', nav.getBoundingClientRect().top <= 0); }, { passive: true });
	}
	var g = document.getElementById('c-gia');
	if (g) {
		var $ = function (id) { return document.getElementById(id); };
		var f = function (ty) { return ty >= 1 ? ty.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : Math.round(ty * 1000).toLocaleString('vi-VN') + ' triệu'; };
		var run = function () {
			var gia = Math.max(0, parseFloat(g.value) || 0), v = parseInt($('c-vay').value, 10) / 100;
			var ls = (parseFloat($('c-ls').value) || 0) / 1200, n = (parseInt($('c-nam').value, 10) || 20) * 12;
			$('c-vay-o').textContent = Math.round(v * 100) + '%';
			var loan = gia * v, von = gia - loan;
			$('c-von').textContent = f(von); $('c-loan').textContent = v ? f(loan) : 'Không vay';
			var m = loan && ls ? loan * ls / (1 - Math.pow(1 + ls, -n)) : 0;
			$('c-thang').textContent = v ? '≈ ' + Math.round(m * 1000).toLocaleString('vi-VN') + ' triệu' : '0';
			var dep = gia >= 8 ? 0.15 : 0.1, s15 = gia * 0.15;
			var li = ['Ký thỏa thuận: ' + f(dep), 'Ngày 10: đóng thêm ' + f(Math.max(0, s15 - dep)) + ' (đủ 15%)'];
			if (v) { li.push('Ký HĐMB: ngân hàng giải ngân ' + f(loan)); if (von - s15 > 0.0005) { li.push('Các đợt sau: ' + f(von - s15) + ' theo tiến độ'); } }
			else { li.push('Các đợt đến khi nhận nhà: ' + f(gia * 0.55) + ' (đủ 70%)'); li.push('Sau nhận nhà: ' + f(gia * 0.3)); }
			$('c-steps').innerHTML = li.map(function (t) { return '<li>' + t + '</li>'; }).join('');
		};
		['c-gia', 'c-vay', 'c-ls', 'c-nam'].forEach(function (id) { $(id).addEventListener('input', run); });
		run();
	}
})();

/* v0.8 · Hộp đăng ký: hiện sau 30 giây hoặc khi định rời trang (máy tính), 1 lần mỗi phiên */
(function () {
	var d = document.getElementById('pop');
	if (!d || !d.showModal) { return; }
	var k = 'ts_pop', shown = false;
	try { if (sessionStorage.getItem(k) || /dang-ky=ok/.test(location.search)) { return; } } catch (e) {}
	/* Khách đang gõ hoặc đã điền dở một form thì không bật bảng che mất */
	var dangDien = function () {
		var a = document.activeElement;
		return !!(a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) || Array.prototype.some.call(document.querySelectorAll('form.lead input[required]:not([type=checkbox])'), function (i) { return i.value.trim() !== ''; });
	};
	var open = function () {
		if (shown || document.querySelector('dialog[open]')) { return; }
		if (dangDien()) { setTimeout(open, 30000); return; }
		shown = true; try { sessionStorage.setItem(k, '1'); } catch (e) {}
		d.showModal();
	};
	setTimeout(open, 30000);
	document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY < 8) { open(); } });
	d.querySelector('.pdlg__x').addEventListener('click', function () { d.close(); });
	d.addEventListener('click', function (e) { if (e.target === d) { d.close(); } });
})();

/* v0.8.1 · xem ảnh lớn (layout, nhà mẫu) */
(function () {
	var d = document.getElementById('ilb');
	if (!d) { return; }
	document.querySelectorAll('[data-full]').forEach(function (b) {
		b.addEventListener('click', function () { d.querySelector('img').src = b.dataset.full; d.querySelector('p').textContent = b.dataset.cap || ''; d.showModal(); });
	});
	d.querySelector('.pdlg__x').addEventListener('click', function () { d.close(); });
	d.addEventListener('click', function (e) { if (e.target === d) { d.close(); } });
})();

/* v0.8.2 · Thanh toán thế nào? */
(function () {
	var el = document.getElementById('pay-data');
	if (!el) { return; }
	var D = JSON.parse(el.textContent), z = Object.keys(D)[0], m = 'self';
	var gia = document.getElementById('pay-gia'), tl = document.getElementById('pay-tl');
	var $ = function (id) { return document.getElementById(id); };
	var f = function (ty) { return ty >= 1 ? ty.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : Math.round(ty * 1000).toLocaleString('vi-VN') + ' triệu'; };
	var depOf = function (P) { var d = D[z].dep, v = d[0][1]; d.forEach(function (x) { if (P >= x[0]) { v = x[1]; } }); return v; };
	var row = function (when, pct, amt, note, cum, cls) {
		return '<li class="pay__s' + (cls ? ' ' + cls : '') + '"><span class="pay__w">' + when + '</span><span class="pay__a">' + (amt || '') + (pct ? '<small>' + pct + '%</small>' : '') + '</span><span class="pay__n">' + (note || '') + '</span>' + (cum !== null ? '<span class="pay__bar"><i style="width:' + cum + '%"></i><em>' + cum + '%</em></span>' : '') + '</li>';
	};
	var run = function () {
		var Z = D[z], P = Math.max(0, parseFloat(gia.value) || Z.price), dep = depOf(P), h = '', cum = 0;
		$('ps-dep').textContent = f(dep); $('ps-15').textContent = f(P * 0.15); $('ps-key').textContent = Z.key;
		h += row('Ký thỏa thuận', 0, f(dep), 'Giữ căn, ký Hợp đồng thực hiện nguyện vọng', Math.round(dep / P * 100));
		if (m === 'self') {
			$('ps-xl').textContent = 'Chiết khấu không vay'; $('ps-x').textContent = Z.ck;
			Z.self.forEach(function (s, i) {
				if (s[3]) { h += row(s[0], 0, '', s[2], null, 'is-key'); return; }
				cum += s[1]; var amt = P * s[1] / 100; if (i === 0) { amt -= dep; }
				h += row(s[0], s[1], f(amt), s[2] || (i === 0 ? '' : 'Đóng thêm'), cum);
			});
		} else {
			$('ps-xl').textContent = 'Hỗ trợ lãi suất'; $('ps-x').textContent = Z.ht;
			h += row('Ngày 10', 15, f(P * 0.15 - dep), 'Đủ 15% vốn tự có', 15);
			h += row('Ký HĐMB', 70, f(P * 0.7), 'Ngân hàng giải ngân, chủ đầu tư trả lãi thay ' + Z.ht, 85, 'is-bank');
			h += row('Ngày 100', 10, f(P * 0.1), 'Vốn tự có', 95);
			h += row(Z.key, 0, '', 'Nhận nhà ở, cho thuê. Bắt đầu trả ngân hàng khi hết hỗ trợ lãi (' + Z.ht + ')', null, 'is-key');
			h += row('Khi nhận sổ', 5, f(P * 0.05), 'Đợt cuối', 100);
		}
		tl.innerHTML = h;
	};
	document.querySelectorAll('[data-z]').forEach(function (b) { b.addEventListener('click', function () { z = b.dataset.z; document.querySelectorAll('[data-z]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); gia.value = D[z].price; run(); }); });
	document.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { m = b.dataset.m; document.querySelectorAll('[data-m]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); run(); }); });
	gia.value = D[z].price; gia.addEventListener('input', run); run();
})();

/* v0.9.5 · Video / tour 360 bấm mới tải */
document.querySelectorAll('.lzv').forEach(function (b) {
	b.addEventListener('click', function () {
		var f = document.createElement('iframe');
		if (b.dataset.yt) {
			f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
			f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
			f.title = 'Video tiến độ';
		} else {
			f.src = b.dataset.src;
			f.allow = 'fullscreen; gyroscope; accelerometer; xr-spatial-tracking';
			f.title = 'Tour 360°';
		}
		f.className = 'lzv-frame';
		f.setAttribute('allowfullscreen', '');
		if (b.dataset.yt) f.style.aspectRatio = '16/9';
		b.replaceWith(f);
	});
});

/* Menu điện thoại: bấm tên nhóm để mở danh sách dự án */
(function () {
	var mq = window.matchMedia('(max-width:860px)');
	var ps = document.querySelectorAll('.hd__nav .menu-item-has-children');
	if (!ps.length) return;
	document.documentElement.classList.add('js-menu');
	ps.forEach(function (li) {
		var a = li.querySelector('a');
		var set = function (open) { li.classList.toggle('is-open', open); if (mq.matches) a.setAttribute('aria-expanded', open); else a.removeAttribute('aria-expanded'); };
		set(false);
		a.addEventListener('click', function (e) {
			if (!mq.matches) return;
			e.preventDefault(); e.stopImmediatePropagation();
			var open = !li.classList.contains('is-open');
			ps.forEach(function (o) { if (o !== li) { o.classList.remove('is-open'); o.querySelector('a').setAttribute('aria-expanded', 'false'); } });
			set(open);
		}, true);
	});
})();

/* 22/12/2026 · Đếm khách liên hệ. Dán mã đo GA4 (G-...) vào GA; để trống thì không tải gì của Google. */
(function () {
	var GA = 'G-B8YTZ8PX64';
	if (GA) {
		var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(s);
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () { window.dataLayer.push(arguments); };
		window.gtag('js', new Date()); window.gtag('config', GA);
	}
	var send = function (name, p) { if (window.gtag) { window.gtag('event', name, p || {}); } };
	var get = function (k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } };
	var set = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };
	/* Nhớ nguồn khách vào web (utm, tên sale) để ghi kèm form */
	if (!get('ts_src')) {
		var u = new URLSearchParams(location.search), a = ['utm_source', 'utm_medium', 'utm_campaign', 'sale'].filter(function (k) { return u.get(k); }).map(function (k) { return k + '=' + u.get(k).slice(0, 60); });
		var r = ''; try { r = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
		set('ts_src', a.join(', ') || (r && r !== location.hostname ? r : 'vào thẳng'));
	}
	document.addEventListener('click', function (e) {
		var l = e.target.closest && e.target.closest('a[href]'); if (!l) { return; }
		if (/zalo\.me/.test(l.href)) { send('bam_zalo', { trang: location.pathname }); }
		else if (/^tel:/.test(l.href)) { send('bam_goi', { trang: location.pathname }); }
	});
	document.addEventListener('submit', function (e) {
		var f = e.target; if (!f.classList.contains('lead')) { return; }
		var d = f.querySelector('select'), put = function (n, v) { var i = f.querySelector('[name="' + n + '"]'); if (i) { i.value = v; } };
		put('Trang đăng ký', location.host + location.pathname); put('Kênh khách đến', get('ts_src') || 'không rõ');
		if (d) { put('subject', 'Khách mới quan tâm ' + d.value + ' (canhovensong.com)'); }
		set('ts_da', d ? d.value : ''); set('ts_gui', '1');
	});
	/* Chỉ tính là khách khi form gửi xong và quay về trang cảm ơn */
	if (/^\/cam-on\//.test(location.pathname)) {
		set('ts_pop', '1');
		if (get('ts_gui')) { set('ts_gui', ''); send('generate_lead', { du_an: get('ts_da') }); }
	}
})();

/* Nút mũi tên cạnh Blanca City: mở các mục con, bấm tên thì vào trang dự án */
document.querySelectorAll('.menu-group__t').forEach(function (b) {
	b.addEventListener('click', function (e) {
		e.stopPropagation();
		b.setAttribute('aria-expanded', b.parentNode.classList.toggle('is-open'));
	});
});

/* Số điện thoại: nhận mọi cách viết (gạch, ngoặc, +84), báo bằng tiếng Việt khi thiếu số */
document.querySelectorAll('form.lead input[type=tel]').forEach(function (i) {
	var xem = function () {
		var v = i.value.trim(), so = v.replace(/\D/g, '');
		if (/^(\+|00)?84/.test(v.replace(/[^\d+]/g, '')) && so.length > 10) { so = '0' + so.replace(/^(00)?84/, '').replace(/^0/, ''); }
		var nuocNgoai = /^(\+|00)(?!84)/.test(v.replace(/[^\d+]/g, '')) && so.length >= 9;
		i.setCustomValidity(!v || nuocNgoai || /^0\d{9,10}$/.test(so) ? '' : 'Số điện thoại chưa đúng, anh chị kiểm tra lại giúp (ví dụ 0902 638 743).');
	};
	i.addEventListener('input', xem);
	i.addEventListener('change', xem);
	xem();
});

/* Thanh dưới trên điện thoại: thêm nút Bảng giá. Trang có form thì cuộn tới form, không có thì mở bảng đăng ký */
(function () {
	var bar = document.querySelector('.bar'), f = document.getElementById('form-f'), d = document.getElementById('pop');
	if (!bar || !(f || (d && d.showModal))) { return; }
	var b = document.createElement('button');
	b.type = 'button'; b.className = 'bar__gia'; b.textContent = /2c-thu-thiem/.test(location.pathname) ? 'Nhận tin' : 'Bảng giá';
	b.addEventListener('click', function () {
		if (window.gtag) { window.gtag('event', 'bam_bang_gia', { trang: location.pathname }); }
		if (f) { f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
		else if (!d.open) { d.showModal(); }
	});
	bar.insertBefore(b, bar.children[1]); bar.classList.add('has-gia');
})();
