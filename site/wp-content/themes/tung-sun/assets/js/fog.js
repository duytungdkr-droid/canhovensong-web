/* Bìa sương mù · v0.7 (chỉ chạy ở trang chủ) */
(function () {
	var hero = document.querySelector('.fg');
	if (!hero) { return; }
	var $$ = function (s) { return Array.prototype.slice.call(hero.querySelectorAll(s)); };
	var tabs = $$('.fg__tab'), sets = $$('.fg__set'), skies = $$('.fg__skyi');
	var groups = [$$('.fg__txt'), $$('.fg__info'), $$('.fg__cap'), $$('.fg__credits span')];
	var N = tabs.length; if (!N) { return; }
	var K = tabs.map(function (t) { return +t.getAttribute('data-k'); });
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var SINK = 260, RISE = 860, DEPTH = 0.27, AUTO = 8000;
	var clamp = function (x, a, b) { a = a || 0; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, x)); };
	var smooth = function (a, b, x) { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
	var st = hero.style;
	var cur = 0, target = 0, prev = 0, from = K[0], k = K[0], start = -1e9, queued = null, swapped = true, animating = false, clock = 0, user = false, last = 0, sp = 1, visible = true;

	function show(i) {
		sets.forEach(function (s, j) { s.classList.toggle('is-on', j === i); });
		groups.forEach(function (g) { g.forEach(function (el, j) { el.classList.toggle('is-on', j === i); }); });
	}
	function pick(i) {
		if (i === target && queued === null) { return; }
		tabs.forEach(function (t, j) { t.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
		if (calm) { prev = target = cur = i; k = K[i]; show(i); skies.forEach(function (s, j) { s.style.opacity = j === i ? 1 : 0; }); paint(0, 0, k); return; }
		if (animating) { queued = i; } else { begin(i, clock); }
	}
	function begin(i, now) { prev = target; target = i; from = k; start = now; swapped = false; animating = true; last = now; }
	tabs.forEach(function (t, i) { t.addEventListener('click', function () { pick(i); }); });
	// vuốt trên điện thoại
	var sx = null;
	hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
	hero.addEventListener('touchend', function (e) {
		if (sx === null) { return; }
		var dx = e.changedTouches[0].clientX - sx; sx = null;
		if (Math.abs(dx) > 50) { pick((target + (dx < 0 ? 1 : N - 1)) % N); }
	});

	/* Sương: WebGL2, không có thì bỏ qua (ảnh vẫn hiện bình thường) */
	var cv = hero.querySelector('.fg__fog'), gl = null, U = {};
	try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (e) { gl = null; }
	if (gl) {
		var vs = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
		var fs = '#version 300 es\nprecision highp float;uniform vec2 R;uniform float T,S,K;out vec4 O;' +
			'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
			'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
			'float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);p=mat2(.8,.6,-.6,.8)*p+5.3;for(int i=0;i<5;i++){s+=a*n(p);p=m*p;a*=.5;}return s;}' +
			'void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);float t=T*.05;' +
			'vec2 w=vec2(fbm(p*1.3+vec2(t,-t*.6)),fbm(p*1.3+vec2(-t*.8,t)+7.));' +
			'float d=fbm(p*1.9+w*1.7+vec2(t*1.6,-t*1.1+S*.5));float e=fbm(p*.9-w+vec2(-t,t*.5)+3.);' +
			'float low=smoothstep(.74,1.06,uv.y+(d-.5)*.34);' +
			'float side=smoothstep(.2,.0,uv.x+(e-.5)*.28)+smoothstep(.8,1.,uv.x+(e-.5)*.28);side*=smoothstep(.25,.6,uv.y)*.18;' +
			'float wisps=smoothstep(.5,.78,d)*smoothstep(.22,.5,uv.y)*smoothstep(.86,.6,uv.y)*.14;' +
			'float rest=clamp(low+side+wisps,0.,1.);float front=1.02-S*.68;' +
			'float rise=smoothstep(front-.02,front+.26,uv.y+(d-.5)*.5);float haze=S*(.3+.46*d);' +
			'float a=clamp(max(rest,max(rise*.97,haze)),0.,1.);' +
			'vec3 c=mix(mix(vec3(.85,.82,.76),vec3(.98,.95,.89),d*1.15),mix(vec3(.11,.10,.10),vec3(.36,.33,.30),d*1.1),K);' +
			'vec2 q=(uv-vec2(.62,.8))*vec2(1.6,2.6);c=mix(c,vec3(.85,.54,.18),K*exp(-dot(q,q)*3.)*.4*(1.-S));' +
			'O=vec4(c*a,a);}';
		var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
		var pr = gl.createProgram();
		gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
		if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; } else {
			gl.useProgram(pr);
			['R', 'T', 'S', 'K'].forEach(function (u) { U[u] = gl.getUniformLocation(pr, u); });
		}
	}
	function size() {
		if (!gl) { return; }
		var r = hero.getBoundingClientRect(), w = Math.round(Math.min(r.width, 960)), h = Math.round(w * r.height / r.width);
		if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
	}
	addEventListener('resize', size); size();
	// dừng khi cuộn qua bìa (đỡ hao pin)
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !looping) { requestAnimationFrame(loop); } }).observe(hero);
	}

	function paint(y, dip, k2) {
		st.setProperty('--sink', (y * hero.offsetHeight).toFixed(1) + 'px');
		st.setProperty('--k', k.toFixed(3)); st.setProperty('--k2', k2.toFixed(3)); st.setProperty('--dip', dip.toFixed(3));
	}
	function frame(now) {
		clock = now;
		var d = now - start, y = 0, s = 0, dip = 0, k2 = k;
		if (animating) {
			if (d < SINK) { var x = d / SINK; y = x * x * (3 - 2 * x) * DEPTH; }
			else {
				if (!swapped) { swapped = true; cur = target; show(target); }
				y = Math.pow(1 - clamp((d - SINK) / RISE), 3.4) * DEPTH;
			}
			s = smooth(0, SINK * 0.92, d) * (1 - smooth(SINK + 70, SINK + RISE * 0.92, d));
			dip = smooth(30, 190, d) * (1 - smooth(330, 720, d));
			var tk = K[target];
			k = from + (tk - from) * smooth(120, 520, d);
			k2 = from + (tk - from) * smooth(340, 760, d);
			sp = smooth(120, 520, d);
			skies.forEach(function (el, j) { el.style.opacity = j === target ? sp : (j === prev ? 1 - sp : 0); });
			if (d >= SINK + RISE) {
				animating = false; sp = 1; k = k2 = tk; y = s = dip = 0;
				if (queued !== null && queued !== target) { var q = queued; queued = null; begin(q, now); } else { queued = null; }
			}
		} else if (!user && !calm && N > 1 && now - last > AUTO) { pick((cur + 1) % N); }
		paint(y, dip, k2);
		tabs.forEach(function (t, j) {
			t.style.setProperty('--on', (j === target ? sp : (j === prev && animating ? 1 - sp : 0)).toFixed(3));
			t.style.setProperty('--p', (!user && !animating && j === cur) ? clamp((now - last) / AUTO).toFixed(3) : 0);
		});
		if (gl) { gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, now / 1000); gl.uniform1f(U.S, s); gl.uniform1f(U.K, k); gl.drawArrays(gl.TRIANGLES, 0, 3); }
	}
	var looping = false;
	function loop(t) {
		if (!visible) { looping = false; return; }
		looping = true; frame(t); requestAnimationFrame(loop);
	}
	paint(0, 0, k);
	requestAnimationFrame(function (t) { last = t; loop(t); });
})();
