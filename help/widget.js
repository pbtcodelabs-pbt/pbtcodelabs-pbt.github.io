/* PBT Help Desk — ہر ایپ میں لگنے والا مشترک بٹن / پاپ اپ
   ایپ میں ایک لائن:
     <script src="https://pbtcodelabs-pbt.github.io/help/widget.js" data-app="SM" defer></script>
   پھر:
     PBTHelp.open({ ver: APP_VERSION, phone: '0300…', name: '…', lang: 'ur' })   // پاپ اپ کھولیں
     PBTHelp.button({ ver: APP_VERSION })   // تیار بٹن (آئیکن + «PBT Help Desk») — مینو میں appendChild کریں
     <div data-pbthd-btn></div>             // یہاں بٹن خود لگ جاتا ہے
   ہیلپ ڈیسک ایپ کے اندر ہی کھلتا ہے (iframe)؛ فون کا «پیچھے» بٹن پاپ اپ بند کرتا ہے۔ */
(function () {
  'use strict';
  /* 🧭 ایپ کا تالا (HD#391، PBT-PLAN قدم 3 — «ایپس ایک دوسرے کے اندر کھلتی ہیں»): سب ایپس ایک ہی پتے pbtcodelabs-pbt.github.io پر ہیں؛
     پرانی پلے اسٹور / TWA ایپ (جس کا لنک پکڑنا پوری ویب سائٹ کا تھا) کسی دوسری ایپ کا لنک اپنے اندر کھول لیتی تھی۔ اب TWA کے اندر (referrer = android-app://پیکج)
     کسی اور ایپ کا صفحہ کھلے تو فوراً اسی ایپ کے اپنے فولڈر پر واپس۔ ہیلپ ڈیسک (/help/) ہر ایپ میں کھلتا ہے۔ یہی فہرست جڑ کی index.html کے «گھر کا تالا» میں بھی۔ */
  try { if (location.hostname === 'pbtcodelabs-pbt.github.io') { var tw = (document.referrer || '').match(/^android-app:\/\/([\w.]+)/), TH = {'com.pbtcodelabs.aiopos':'/AIO/','com.pbtcodelabs.mycityshines':'/MCS/','com.pbtcodelabs.pbtportal':'/agent/','com.pbtcodelabs.aioposdirect':'/AIO-POS-DIRECT/','com.pbtcodelabs.sm':'/SM/','com.pbtcodelabs.ma':'/MA/','com.pbtcodelabs.ddl':'/DDL/','io.github.pbtcodelabs_pbt.twa':'/hafiz-musab-app/'};
    if (tw && TH[tw[1]]) { var tp = location.pathname.toLowerCase(), th = TH[tw[1]].toLowerCase(); if (tp.indexOf(th) !== 0 && tp.indexOf('/help/') !== 0) { var tg = TH[tw[1]] + 'index.html';
      /* HD#469: AIO کا نیا گھر — جس فون کا ڈیٹا منتقل ہو چکا (aioHomeDone) وہ نئے پتے پر؛ باقی پرانے /AIO/ پر (ڈیٹا نہ ہلے) */
      try { if (tw[1] === 'com.pbtcodelabs.aiopos' && localStorage.getItem('aioHomeDone')) tg = 'https://pbt-aio-pos.pages.dev/'; } catch (e2) {}
      location.replace(tg); return; } } } } catch (e) {}
  if (window.PBTHelp) return;
  var S = document.currentScript;
  var BASE = (S && S.src) ? S.src.replace(/widget\.js(\?.*)?$/, '') : 'https://pbtcodelabs-pbt.github.io/help/';
  var CFG = { app: (S && S.getAttribute('data-app')) || '', ver: (S && S.getAttribute('data-ver')) || '', phone: '', name: '', lang: '' };
  var ov = null, pushed = false;

  var SOS_IMG = 'data:image/webp;base64,UklGRjoPAABXRUJQVlA4WAoAAAAQAAAAdwAAdwAAQUxQSC0CAAABkCPZtmo3+90zBFHo/8SxGSbCGLNoGmY7Zmb/0IwjYPqhmPmfe882CKveiRURE4BligDId55+VhmdYyHOjVaend6ZAxDBKoYAtHW+Hmfhjr3ubANCWDEBdtypkkwxmRWFWYqJZPXOdkBWJgtovE5So7FwLSrJ6zlCtgIBODpKi8aCtmgcPQKEZQlq7pDKQlfydg1kGYLWL1RjwZvycytkSYKNvVQ6qOzdCFlCQNsAI11U9rchLBKyup+MdDLyZ10ICwnKVLqpLEMWEHRQ6aiyAwIgZPl0Mk8sTeVZAAT3Gemq8i4Ego1MdDZxI0Rwh+qN8g4EedXMG7NqDnRS6a6yA9lHRn8iP2ZNMzR/jDNNB5jocOLhS4weRV58zuRR4rMKzSPj72Gvhufo9CzX/L/2/Tmv5kZoHhmHK15VnjN5lPj8IqNHkRf2M3mUeLBphuaPcaqUfWD0J/Jdhg6qP8qTQD5v5o3ZfAmC21RvlLcggg2WzJlk6yEQ3KX6orwNAUKWTyXzxNJUKQsABB1UT5QdEPwvKFP9UD6FYMEQan9QvVD+qA1hIQS09jP6ENnXgoDFBRv7qB4o+zZCsFRB+3eqFZ0pv7VDsHRBw2NSi03JRw0QLDcAx0Zo0YrKonHkGBCw/CygdIWkJiseS0ry8jqEDCsqwNbbVZIppmRFYSnFRLJ6eysgWOkQgPae9xMs3In3Pe1ACFhFEQCN+0+VP/VOF8N076fyqX2NAESwTABWUDgg5gwAAHA1AJ0BKngAeAA+PRqKQ6IhoRdLVMwgA8SzAzgF9WHyi75n8nPxJ+Z+xP2j8N/lN2jU7eaJyp/uP7p+TnwD/wHsn8wD9Rv9v/Wus3+33qA/YT9c/eC/z3qn/wf9d/Sv4AP6f/c/SS9iL0Bv5Z/Y/S4/bf4Pf7P/tP2v9nz/zXZLlkfa/QN+nb4n8vuTH1KfkZ+M32Bfiv8o/vn5M/lNy1HLP6P/g/zU5h/mq9Vv9X/z/5hc3NQA/mf999AP/j/y35b+3r6H/7v+E+An+Uf1X/cf3n95e8P+6Xss/q9//wsZ30AC+v5dGsh/Svnq6E8c8lEmBOINkP966ax2yILbJVdvwz8Epc+o9kjMqAwhRQBGh/THgEHrANaV6sq5bi6ca1bHwdCWlt89EG/97PkHEjYV8ifJHO9Ta/VsnAOJvi5A2bHOB1SpF10K1QhupSW6AOxnS3PLHFm4l7QHelvXicI3JO73scwj7Pej+phcGiU/IV0NQTIG2oBbVMK0ul8rp9OVIILNd9F5/OZ1THDBGZFTVlEynkZSZQ9LQ9kHbL79ZhuidO34R/a4oD03WG7Mp/ho1AAA/vvaeyvTMjLjQ2hhzorx9AG6VhT74ZsWtElep4P15EMGh24G3tuVs195v+CH66Gj4/7G/fZ3m3OXphJgtXPtvF2e19PzKShQMw7qmlxWFzhFQNueorS2aO8F/8JwP2AXBio+IDToByUM6yuGSRwukzuWlpbZ/lkm5Pnz1xtN6OkRmKv/SpLWX8UygWvxQ+dbX1gPM3jcuZYX4gaUt+8R/db/cMo9cl+VUB5ehWX9XeVcQfp3m2g6XmhvnvTbzeKGna1Qc4W6SBL/N7tOkZXKlQfEIQ1vPwiHS+9FuMV5/RBHZcn5GJlo4n3LYzj9z45yqt6idYN+g+VCrc5xH9yXjqGw8GKgnoKGl7mVjrJpmfFTxLcQ5XIB3L/eKgDZUt6geDTYxjKRh7h5xoHEmzeqZcdSKdmPGnHBseK4JAAZJJntzYvjTGX8CiI1KDOddYYuzA5NxnByIEd9cEupnesOtpeYHc2l46ChRsT77qM8MuEhrW3nz+NrFhjh3ePgj+R1vJfB5NzpJxeEDSykbM7HpGP+0YO0nwt1kbEEi65yk+dch+18FsUt2s18QdRB3E9tpTCetP+MVYL2/Hh9LJy4VKtxYpZUdTdl9jdAh9+dIEbE1tHD8IlU8kp/D62t9IzK1ujr12vuh2ckvBE0lNgCJtWlHGxQgOvtseYIjxTkldAxMu2/pYjJgUjyKW/ejE7BBErU62TZcrrRnbxgTdOGpKBXfEOsFS7UvRNW/9XnqSHKT9P30DUohot1MB1NbJ7OqHidg8jl7156rVyGp3kbv8j4OueNjgxPy0OakTMeTKva7Slo4Q0srzmxJvOZ/AhuK7ujO2wfXpX70D5f5LDpbO632mu6dizZF71Z4pFv5+q8Z9BeKKQFo4bHxnXGnBxzL+YtRTmlsHAuQ4JV3/YkLxwblAL6ZHyw/wae8vke+35wENr2bkh+H4ms+Yfeyq0aPodVFNyIFUGTwqLFawM31t0wzZ9BuWaw2jRkkV2uZPvZunbVfh3R/jGZ7i4m6Xred2uPukn4p2Gf+GpvA/fPPeliTy4p8wg2wL0IeTv6fZrmsA0w97Pzd+7nlCjIaQTaojSuHj+0wnKAuw4SlrbU7ahA0+l3SvAHBWMKo5IOp8OG/0GSecRiebPvtG/XoBW0HUgKwU25/bjRKRpqAfToH+RfO+Ci3JrY1mSQCnhBfo8ARLIXjAJ04mo7Z9eOgUdrfAF83EPqG89E1dLkoCdF4d5VwpL+aA1lIe8UJhPiMyD80NJ+8Bvsnd1lc6BmsBM0LJgpiZDw+fPr3LF2bcLt62pMT8jeau/DGN9S4CiAzJDsANNa6dfrL5IuyzaKmbFZQSzLZDxpPCL6f6fERpIe5bYVlG+pZ53WQxBUW3GWtPRTlTIy9GK19OPj2VrP6KXtOLqQRanCsX0HY6jelPJyj+sY//78asya99FruYbOtwBT/TCUTIBL35ZKZAb7YLr90WUfjX8CIgTZUYwCRGnMIcwqSDdJDkRkL0VRGGn+nEbanuRsXm/G2SkbzjMjq3RoEl/au3rnmVqbpClkTsHP+qi/NU7/ys/g7ic11q/K8XxRRS5JCV7QWZb4Tv7ESarKbI8/luipZZvjKj8l4Kp0dgbSLToPxcLXIsCyltAohFx4xc9Ui3McVEcEKDWedgImCRBNakatmB2+IYcgtRRxF8t7pO7hahKOWw3yZCfBXkX6in/Wh3lE7+0V6zOAED8wcfm8oBDHuh3SFrZDt60rM94BiMr1F2PJH2DBu/DPvOrXLWAg6tEIdfPFMzBSgRsDVt4HM4kBhUjslk+Q/1sdCmXuFsLk0v/+spO+n6lDp8+Dg4Tz4xDu5CrcOfZp0afAg/kqyWnRp3bD1CKdnjq+MzhbO5yKpDnZRNBf1Bd5C5lvrN5MVk+0Dt5BoR0c1SFG25n/5STf9f31dHPMmbWze31OEg7o/UHUoBDOgQAy+31OiQfJSdrdL9C8CSpxQj1sQ3D2zsHvuJJA4fbnKDl2NEKw86WK+ty+wV7crJD9DIIJiImDO1G30qZoOdWNpqfIWEFnP22kHKUsHgcVoygUjmXsdUVYcbRwMLcHIa1EiJ17p1lDGjYeUz6JQFK9nCPs/+OtiCNhk3FN+lt+eAzNOv24wWkLtqL6E5PwQXOvtOKfnO6qyOicLrWzDcIh9J2pwlytlEH2r7U450ly6tesyIV4OLoLXZP6c35FyHqcAmt4scx27WclwXGV+gBCg7wHyeIJMkTmkLeZ3prTlnqkS9+aLEpDzsIIEhXrHFfdo72yR3XiHyRKNDsZajbu04TJexbdZbhSnmCGF1HtCgUTNZ/3G4WplIXvGs09uTrGifLvH+3/+LpJ686PUg4DsMr7bPBg2lHivEGlpWx/XmDb8TDPq78nfqEg9q+BZxByM87eyMGGKnq20BbdzRIVhOZA+fLu8mOA8gyvLZsMIzbtr+/66sIvK4ZXCKmqoIOfr7UxyM2+hQ3uN1ksEasccnxepT9M2y6/lLo/frX5J+WswgrUUo/Y9gsBsMNBQDUA/N8lXC3WzKEAzeQmy54H9w+CNJ/j6yPKH0Z/1dUILaJ5jUi9fv5+gUSST+Ml7/57Uu67xmPsREY9uYB1kqdB4zjDoDKWdJGxQ5FF3EOMjRg4vIVdDUDu9ndX9j/dA+MXWXUdJHvoGie7j0kWr6oqxvOaK7csQmMiOh8ncC95W1KaZ1OQk7o/9e/kX9WZXX2Xv+yyIS8lJeifZg7bXIZCQIe8LiSO5ciUb4q96aSkNWEyzYmnITUX2ajsCx36VUl3ZyFepifXxEIPjnV/8xnzz50LzP+0H2tviG3zXMr/7QVwzDdUr7rheinV8iPF/2YzsbKbd9W5PbrMlhurwe3IoVuRleya06OigbNf03bkNw2Cakb3gqUFg3GOYmZt8JX5CoxQfiZvwxK4qV9Z1nh4x/8nb8j4cBjACPD/Fa60fz33+1FHD2zvy7zb4MLSl2myV3K/Lo0Qmwo2oRK4tL5IUu0m5eggxf+AFoyc4iBzGXsXJkcYekT77J/ONI90avcWl9PtXJiFGj5aWcfZ/yvMkZC/CareXzN8v0xtakslzgw+JbiSZ56ToPbY/OOSwIsfgWbDphKrTJyqEjQNeHf7IUb2djE/JKfshJnbWKUPZme31WEiLWUIPAlOf9Tf2GuA40a01eX1dW7VUefCSd0ak1CsqU1dALQx1yI9Fp7naFrFD4g75jo8B2LbFIcRS9z6V6VzyQXJeKGebBR1BycLoJXgG0G7jB2n9eW+b4JqJlJXqJHoecdhqb2zuvWHbhuhBRoIizUvtoQ4qIpJcIuJaDswAzoo13nbXom9yoY4QvdG+PX/huWr9ibUQUh2X3dOv5FfGJCZQ90hYDh57fcUBDz/NZuxP7N2T0LbQh6Lcq11XuwCyWVf791Oh2QR+cC54Cofo+gWZS0c7761S8VtcjIvKkfrD4u7fMikb3j6reBPT2hEl8/iY8ApEpp4qyP4a6kPbp8fwMjL/oJ8fziRyD6jOKKcLE0YkF75XUeCDfRlm3cMrrc5satf/R8bO83mk6xTmH+DTNHF/Gf9tY4V/UMF0NLR8lWIlR6rn++QT0+o7QEXCnvsDvbwQR4heBNQJvlDNQ2tOqawV4c+kUQfIn0W3+KZFxH3rW/+GElNfkjYAt/do0JPOfnfYP70uqTTwc9Dx0dSFOg/7lU8QHn6fla6+vxlwn2q3flGs5xpwLx4cLYLqYU5GzNlawAXL9gAHGeiHEOdQpEJx8dsjs6sA0MQRSc7E8rWPqYbSe+nKzd+SqUexkuBZTGbTKoimrbKYAAA';
  var CSS = ''
    + '.pbthd-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(10,18,40,.6);display:flex;align-items:flex-end;justify-content:center;animation:pbthdF .2s}'
    + '.pbthd-box{position:relative;width:100%;height:100%;background:#f3f5fb;overflow:hidden;animation:pbthdU .25s ease}'
    + '.pbthd-box iframe{width:100%;height:100%;border:0;display:block;background:#f3f5fb}'
    + '.pbthd-x{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));inset-inline-end:8px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;'
    + 'background:rgba(0,0,0,.35);color:#fff;font:700 17px Arial,sans-serif;cursor:pointer;display:none}'
    + '@media (min-width:700px){.pbthd-ov{align-items:center}.pbthd-box{width:min(760px,94vw);height:min(900px,92vh);border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.4)}.pbthd-x{display:block}}'
    + '.pbthd-btn{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:14px;padding:6px 14px 6px 8px;cursor:pointer;'
    + 'background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;font:700 15px system-ui,Arial,sans-serif;box-shadow:0 4px 0 #10245c;line-height:1.3}'
    + '.pbthd-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #10245c}'
    + '.pbthd-btn img{width:32px;height:32px;border-radius:9px;background:#fff}'
    + '.pbthd-btn small{display:block;font-weight:400;font-size:11.5px;opacity:.9}'
    + '@keyframes pbthdF{from{opacity:0}}@keyframes pbthdU{from{transform:translateY(40px);opacity:.5}}'
    /* 🎧 HD#552 (مالک کا حکم، 26 دسمبر 2026): پیلا «? Help Desk» ختم — ہر ایپ میں یہی نیلا «PBT HELP» آئیکن (وہی جو ہیلپ ڈیسک ایپ کا ہے)۔ آئیکن بدلے تو SOS_IMG بھی بدلیں (help/icons/icon-512.png سے 120px webp) */
    + '.pbthd-sos{display:inline-block;width:42px;height:42px;flex:none;border-radius:11px;box-sizing:border-box;position:relative;vertical-align:middle;cursor:pointer;font-size:0;line-height:0;'
    + 'background:url(' + SOS_IMG + ') center/100% 100% no-repeat;box-shadow:0 0 0 1px rgba(255,255,255,.55),0 2px 6px rgba(10,22,80,.45);animation:pbthdSos 2.6s ease-in-out infinite}'
    + '.pbthd-sos:active{filter:brightness(1.15)}'
    + '@keyframes pbthdSos{50%{box-shadow:0 0 0 1px rgba(255,255,255,.55),0 0 0 4px rgba(250,204,21,.4),0 2px 6px rgba(10,22,80,.45)}}'
    + '.pbthd-host{background:transparent !important;background-image:none !important;box-shadow:none !important;border:0 !important;width:auto !important;min-width:0 !important;max-width:none !important;height:auto !important;min-height:0 !important;padding:0 2px !important;overflow:visible !important;display:inline-flex !important;align-items:center;justify-content:center;outline:0 !important}'
    + '.pbthd-wrap{background:transparent !important;background-image:none !important;box-shadow:none !important;border:0 !important;padding:0 !important;width:auto !important;height:auto !important;min-width:0 !important;min-height:0 !important;transform:none !important;overflow:visible !important;display:inline-flex !important;align-items:center;justify-content:center}'
    + '.pbthd-solo>:not(.pbthd-wrap):not(.pbthd-sos){display:none !important}.pbthd-solo{display:flex !important;width:100% !important;margin-left:auto !important;margin-right:auto !important}'
    + '.pbthd-sos[data-ok]{transform:none !important;margin:0 !important}'
    /* کنارے والی پٹی (data-float): بائیں کنارے پر، درمیان میں، آدھی باہر */
    + '.pbthd-tab{position:fixed;left:0;top:46%;z-index:2147483000;border:0;cursor:pointer;padding:8px 6px 8px 4px;border-radius:0 16px 16px 0;'
    + 'background:linear-gradient(135deg,#1e3a8a,#0f766e);box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;gap:3px;'
    + 'color:#fff;font:700 10px/1.2 Arial,sans-serif;opacity:.95}'
    + '.pbthd-tab:active{transform:scale(.95)}'
    + '@media print{.pbthd-tab{display:none !important}}';
  function css() {
    if (document.getElementById('pbthdCss')) return;
    var st = document.createElement('style'); st.id = 'pbthdCss'; st.textContent = CSS; document.head.appendChild(st);
  }
  function url(o) {
    var q = ['embed=1'];
    ['app', 'ver', 'phone', 'name', 'lang', 'text', 'type'].forEach(function (k) {
      if (o[k]) q.push((k === 'ver' ? 'v' : k) + '=' + encodeURIComponent(o[k]));
    });
    // HD0411WE038: پہلے سے لکھا پیغام (text) ہو تو سیدھا فارم
    // HD2311MO171: type 'chat' = سیدھا «💬 سوال پوچھیں» کی چیٹ
    // HD2511WE188 (مالک کا حکم — «ہر ایپ میں یکساں»): ہر ایپ سے ہمیشہ ایپ کا صفحہ — «➕ اپنا مسئلہ یا مشورہ بتائیں» + «💬 سوال پوچھیں / رہنمائی (چیٹ)» دونوں؛
    //   پہلے سے لکھا پیغام (text) ہو تو بھی یہی صفحہ، اور فارم کھولنے پر وہی پیغام خود لکھا ملتا ہے (فارم `text` URL سے پڑھتا ہے)۔
    //   صرف اکاؤنٹ / اشتہار کی درخواست (خود بھیجی جاتی ہے) سیدھی فارم پر۔
    var t = String(o.text || ''), req = o.type === 'acct' || (/(^|\n)\s*UID\s*:/i.test(t) && /(^|\n)\s*(Gmail|Mobile)/i.test(t)) || /📢\s*Ad request|Account sign-in request/i.test(t);
    return BASE + '?' + q.join('&') + (o.app ? (o.type === 'chat' ? '#/chat/' : req ? '#/new/' : '#/app/') + encodeURIComponent(o.app) : '#/');
  }
  function open(o) {
    o = Object.assign({}, CFG, o || {});
    if (ov) return;
    css();
    ov = document.createElement('div'); ov.className = 'pbthd-ov';
    ov.innerHTML = '<div class="pbthd-box"><button class="pbthd-x" type="button" aria-label="close">✕</button>'
      + '<iframe allow="camera; microphone; clipboard-read; clipboard-write" title="PBT Help Desk"></iframe></div>';
    ov.querySelector('iframe').src = url(o);
    ov.querySelector('.pbthd-x').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
    try { history.pushState({ pbthd: 1 }, ''); pushed = true; } catch (e) {}
  }
  function close(fromPop) {
    if (!ov) return;
    ov.remove(); ov = null;
    if (pushed && fromPop !== true) { pushed = false; try { history.back(); } catch (e) {} }
    pushed = false;
  }
  window.addEventListener('popstate', function () { if (ov) close(true); });
  window.addEventListener('message', function (e) { if (e.data && e.data.pbthd === 'close') close(); });
  function button(o) {
    css();
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pbthd-btn';
    b.innerHTML = '<img src="' + BASE + 'icons/icon-192.png" alt=""><span>PBT Help Desk<small>اپنا مسئلہ یا مشورہ یہاں بتائیں</small></span>';
    b.onclick = function () { open(o); };
    return b;
  }
  function mount() {
    var els = document.querySelectorAll('[data-pbthd-btn]');
    for (var k = 0; k < els.length; k++) if (!els[k].firstChild) els[k].appendChild(button());
    if (S && S.getAttribute('data-float') === '1' && !document.querySelector('.pbthd-tab')) {
      var t = document.createElement('button'); t.type = 'button'; t.className = 'pbthd-tab'; t.title = 'PBT Help Desk';
      t.innerHTML = '<span class="pbthd-sos" data-ok="1"></span>';
      // انگلی سے اوپر نیچے سرکائیں (ہر ایپ اپنی جگہ یاد رکھے)؛ ہلکا سا چھونا = کھولیں
      var key = 'pbthd_tabY_' + (CFG.app || location.pathname), moved = false, y0 = 0, t0 = 0;
      try { var sv = parseFloat(localStorage.getItem(key)); if (sv >= 5 && sv <= 90) t.style.top = sv + '%'; } catch (e) {}
      t.addEventListener('pointerdown', function (e) { moved = false; y0 = e.clientY; t0 = t.getBoundingClientRect().top; try { t.setPointerCapture(e.pointerId); } catch (x) {} });
      t.addEventListener('pointermove', function (e) {
        if (!e.buttons && e.pointerType === 'mouse') return;
        if (Math.abs(e.clientY - y0) > 6) moved = true;
        if (moved) { var top = Math.min(innerHeight - 70, Math.max(10, t0 + e.clientY - y0)); t.style.top = (top / innerHeight * 100) + '%'; }
      });
      t.addEventListener('pointerup', function () { if (moved) { try { localStorage.setItem(key, parseFloat(t.style.top)); } catch (e) {} } });
      t.onclick = function (e) { if (moved) { e.preventDefault(); moved = false; return; } open(); };
      t.style.touchAction = 'none';
      document.body.appendChild(t);
    }
    sos();
  }
  /* ایپ کے ہر 🆘 (ہیلپ ڈیسک والے بٹن میں) کو گول «SOS» نشان سے بدلیں — مینیو دوبارہ بنے تب بھی */
  var EN_APPS = { AIO: 1, 'AIO-POS-DIRECT': 1, FFPOS: 1, DG: 1, MT: 1 };
  var SOS_TITLE = EN_APPS[CFG.app] ? 'Help Desk — Report problems & issues' : 'Help Desk — مسائل و تجاویز';
  function sosName(e) { e.title = SOS_TITLE; e.setAttribute('role', 'img'); e.setAttribute('aria-label', SOS_TITLE); }
  var SOS_SEL = '[onclick*="elpDesk"],[data-nav-id="22"],.pbthd-host';
  /* HD0412FR298 (مالک کا حکم — «ہر ایپ میں Help Desk کا بٹن ایک جیسا»): بٹن کے اندر Help Desk کے سوا کچھ نہ لکھا ہو تو باہر کا ڈبہ (کالا / لمبا پس منظر، چھوٹا بڑا) ہٹ کر صرف یہی ایک پیلا بٹن؛ ایپ کی اپنی کلاس / سائز (scale) بھی نہیں */
  function bare(t) { try { return String(t || '').replace(/[\s\u200d\uFE0F\u2022\u00b7|\-–—:]/g, '').replace(/\p{Extended_Pictographic}/gu, ''); } catch (e) { return String(t || '').trim(); } }
  function sos() {
    var hosts = document.querySelectorAll(SOS_SEL);
    // HD0511TH047: ایپ میں پہلے سے رکھا پیلا «Help Desk» (بغیر widget کے بھی پیلا، `pbthd-sos` + inline style) — یہاں اصل انداز میں
    var pre = document.querySelectorAll('.pbthd-sos:not([data-ok])');
    for (var q0 = 0; q0 < pre.length; q0++) { var sp = pre[q0]; sp.removeAttribute('style'); sp.className = 'pbthd-sos'; sp.innerHTML = ''; sosName(sp); sp.setAttribute('data-ok', '1'); var hh = sp.closest('button,a,[onclick],[data-nav-id="22"],.pbthd-host') || sp.closest(SOS_SEL) || sp.parentElement; if (hh) { var only0 = hh.cloneNode(true), q1 = only0.querySelector('.pbthd-sos'); if (q1) q1.remove(); var bt = bare(only0.textContent), solo = bt && bt.length <= 60 && /^(PBTHelpDesk|HelpDesk|Help|ہیلپڈیسک|مدد|مسائلوتجاویز|مسائل|تجاویز|اپنامسئلہیامشورہیہاںبتائیں|اپنامسئلہیامشورہبتائیں|مسئلہبتائیں|مددکےلیے|Reportproblems(&|and)?issues|Reportaproblem|Support|مددومشورہ)+$/i.test(bt); if (hh !== document.body && (!bt || solo)) { hh.classList.add('pbthd-host'); if (solo) hh.classList.add('pbthd-solo'); for (var wp = sp.parentElement; wp && wp !== hh; wp = wp.parentElement) wp.classList.add('pbthd-wrap'); } } }
    for (var k = 0; k < hosts.length; k++) {
      var h = hosts[k];
      if (h.querySelector('.pbthd-sos') || h.textContent.indexOf('\uD83C\uDD98') < 0) continue;
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) if (n.nodeValue.indexOf('\uD83C\uDD98') >= 0) list.push(n);
      list.forEach(function (tn) {
        var parts = tn.nodeValue.split('\uD83C\uDD98'), f = document.createDocumentFragment();
        parts.forEach(function (p, i) {
          if (i) { var b = document.createElement('span'); b.className = 'pbthd-sos'; b.setAttribute('data-ok', '1'); sosName(b); f.appendChild(b); }
          if (p) f.appendChild(document.createTextNode(p));
        });
        tn.parentNode.replaceChild(f, tn);
      });
      var only = h.cloneNode(true), q = only.querySelector('.pbthd-sos'); if (q) q.remove();
      if (h.tagName === 'BUTTON' && !only.textContent.trim()) h.classList.add('pbthd-host');
      
    }
    try { xtra(); } catch (e) {}
  }
  var sosT = 0;
  try { new MutationObserver(function () { clearTimeout(sosT); sosT = setTimeout(sos, 120); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  // ایپ کی اپنی پٹی میں رکھا بٹن: <button onclick="openHelpDesk()">🆘</button> — یہ خود گول SOS بن جاتا ہے اور ہیلپ ڈیسک کھولتا ہے
  if (typeof window.openHelpDesk !== 'function') window.openHelpDesk = function (o) { open(o); };
  /* ===== HD#466 (مالک کے احکام 6️⃣ اور 7️⃣، 20 دسمبر 2026): ہر ایپ میں 🔗 شیئر (اینڈرائیڈ والا نشان) + 📱 «Other Apps» — جگہ / انداز HD#496 والا (نیچے) =====
     ہر ایپ میں یہی widget.js لگا ہے — اس لیے ہر ایپ کے ہوم / سائن اپ پر (جہاں Help Desk بٹن ہے) دونوں خود۔ عنوان صرف «Other Apps» (کمپنی کا نام نہیں)۔
     لنک صرف Google Play (پلے اسٹور ایپس) یا ویب پتہ — APK اور قیمت کبھی نہیں (گوگل پالیسی)۔ فروٹ منڈی (گاہک کی ذاتی ایپ) اور ARCHIVE والی ایپس فہرست میں نہیں۔
     HD#496 سے ہر ایپ میں یہی ایک فہرست۔ ایپ چاہے تو data-share="url" سے اپنا شیئر لنک دے، data-noxtra="1" سے دونوں بٹن بند۔ */
  var PLAYU = 'https://play.google.com/store/apps/details?id=', GH = 'https://pbtcodelabs-pbt.github.io/', IMG = GH + 'img/';
  var OA = [
    { id: 'AIO', n: 'AIO POS', d: 'Billing & POS for every shop', i: 'aio.webp', u: PLAYU + 'com.pbtcodelabs.aiopos', p: 1 },
    { id: 'MCS', n: 'My City Shines', d: 'Your city — businesses, places & people', i: 'mcs.webp', u: PLAYU + 'com.pbtcodelabs.mycityshines', p: 1 },
    { id: 'hafiz-musab-app', n: 'Hifz Pro', d: 'Quran hifz — listen, repeat, revise', i: 'hifzpro.webp', u: PLAYU + 'io.github.pbtcodelabs_pbt.twa', p: 1 },
    { id: 'SM', n: 'Sabzi Mandi', d: 'Billing & khata for vegetable-market traders', i: 'sm.webp', u: 'https://pbt-sabzi-mandi.pages.dev/' },
    { id: 'MA', n: 'Maktaba', d: 'Library — books, issue & return', i: 'ma.webp', u: 'https://pbt-maktaba.pages.dev/' },
    { id: 'Hifz-progress', n: 'Madrasa', d: 'Students, hifz progress & attendance', i: 'hifz.webp', u: GH + 'Hifz-progress/' },
    { id: 'DDL', n: 'Doodh Diary', d: 'Daily milk record & monthly bill', i: 'ddl.webp', u: GH + 'DDL/' },
    { id: 'MS', n: 'Medicine Record', d: 'Medicines & reminders for the family', i: 'ms.svg', u: GH + 'MR/' },
    { id: 'Stylish-listing-', n: 'Shopping List', d: 'Make & share your shopping list', i: 'list.webp', u: GH + 'Stylish-listing-/', f: 1 }   /* f: 1 = بالکل مفت ایپ → «FREE» کا نشان (HD#564) */,
    { id: 'MT', n: 'Meter Tracker', d: 'Electricity & gas meter readings', i: 'mt.webp', u: GH + 'MT/' }
  ];
  var SHARE_U = { FM: 'https://fm-saddam-mandi.web.app/' };
  /* 🎧 HD#559 (مالک کا حکم، 28 دسمبر 2026): ہیلپ کا ایک ہی بٹن، ہر ایپ میں ایک ہی جگہ — اسی کنارے کی پٹی میں تیسرا، شیئر اور Other Apps کے برابر سائز کا۔ ایپ کے ہوم / لاگ اِن پر الگ ہیلپ آئیکن دوبارہ نہ لگائیں۔
     نہیں: My City Shines (وہاں کردار ہیلپ کھولتا ہے) اور بند / الماری والی ایپس */
  var HP_OK = !{ MCS: 1, AB: 1, FFPOS: 1, DG: 1, 'AIO-POS-DIRECT': 1 }[CFG.app];
  var OA_OK = true, SH_OK = CFG.app !== 'FM';   /* HD#467 (مالک کا حکم، 20 دسمبر 2026): فروٹ منڈی (گاہک کی ذاتی ایپ) کسی کو شیئر نہیں کرنی — وہاں شیئر بٹن نہیں، صرف «Other Apps» (فروٹ منڈی خود کسی فہرست میں نہیں، NOPROMO) */
  var XSV_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/></g><path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
  var XSV_APPS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="9" height="9" rx="2.5" fill="#ef4444"/><rect x="13" y="2" width="9" height="9" rx="2.5" fill="#facc15"/><rect x="2" y="13" width="9" height="9" rx="2.5" fill="#22c55e"/><rect x="13" y="13" width="9" height="9" rx="2.5" fill="#3b82f6"/></svg>';
  CSS += '#pbtMoreBtn,.gsbHomeIcons .gsbBtn[onclick^="shareAppLink"],#topbarShareBtn,.hbcIconsRow .hbcChatBtn[onclick^="shareAppLink"],.page .share-me[data-appshare],.page #shareApp,#lock-screen .gg049 [data-k="sh"],#loginScreen .hdl570 .sh,#loginScreen .hdl333 .sh{display:none !important}'
    + '.pbthd-edge .pbthd-xb{display:flex !important;align-items:center;justify-content:center;width:36px !important;height:36px !important;min-width:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;border-radius:50% !important;border:1px solid rgba(0,0,0,.16) !important;box-sizing:border-box;cursor:pointer;'
    + 'background:#fff !important;color:#0f766e !important;box-shadow:0 1px 3px rgba(0,0,0,.22) !important;-webkit-tap-highlight-color:transparent}'
    + '.pbthd-edge .pbthd-xb:active{transform:scale(.93)}.pbthd-edge .pbthd-xb svg{width:19px !important;height:19px !important;display:block;flex:none}'
    + '.pbthd-edge .pbthd-xb.hp{background:#0c1a52 url(' + SOS_IMG + ') center/100% 100% no-repeat !important}'
    + '.pbthd-sh{position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;animation:pbthdF .2s;direction:ltr}'
    + '.pbthd-shb{width:100%;max-width:480px;max-height:86vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;font:14px/1.35 "Segoe UI",system-ui,Arial,sans-serif;color:#0f172a;animation:pbthdU .25s ease;text-align:left}'
    + '@media (min-width:700px){.pbthd-sh{align-items:center}.pbthd-shb{border-radius:20px}}'
    + '.pbthd-shh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.pbthd-shh b{font-size:17px}'
    + '.pbthd-shh button{border:0;background:#f1f5f9;border-radius:10px;width:36px;height:36px;font-size:15px;cursor:pointer;flex:none}'
    + '.pbthd-oa{display:flex;align-items:center;gap:10px;padding:9px;border:1.5px solid #e2e8f0;border-radius:14px;margin-top:8px}'
    + '.pbthd-oa img{width:44px;height:44px;border-radius:11px;flex:none;object-fit:cover;background:#f1f5f9}'
    + '.pbthd-oa span{flex:1;min-width:0;display:flex;flex-direction:column}.pbthd-oa span b{font-size:15px}.pbthd-oa span small{font-size:12px;color:#475569}.pbthd-fr{display:inline-block;font:800 11px/1 Arial,sans-serif;letter-spacing:.4px;background:#16a34a;color:#fff;border-radius:7px;padding:4px 7px;margin-left:4px;vertical-align:2px}'
    + '.pbthd-oa a,.pbthd-sha{flex:none;padding:9px 10px;border-radius:10px;background:#2563eb;color:#fff !important;font:800 12.5px Arial,sans-serif;text-decoration:none;white-space:nowrap;border:0;cursor:pointer}'
    + '.pbthd-oa a.p{background:#16a34a}.pbthd-oas{flex:none;width:38px;height:38px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.pbthd-oas svg{width:20px;height:20px}'
    + '.pbthd-shr{display:flex;gap:8px;margin-top:10px}.pbthd-shr .pbthd-sha{flex:1;text-align:center;padding:12px 8px;font-size:14px}.pbthd-sha.w{background:#16a34a}'
    + '.pbthd-shu{margin-top:6px;padding:9px 10px;background:#f1f5f9;border-radius:10px;font:12.5px/1.3 monospace;word-break:break-all;color:#334155}'
    + '.pbthd-edge{position:fixed;right:0;top:62%;z-index:2147483647;display:flex;flex-direction:column;gap:6px;padding:6px 4px 6px 6px;border-radius:16px 0 0 16px;background:rgba(255,255,255,.92);box-shadow:-2px 3px 12px rgba(0,0,0,.25);direction:ltr}'
    + '.pbthd-sw{position:sticky;bottom:calc(-18px - env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;width:100%;margin:12px 0 0;padding:11px 12px;border:0;border-radius:16px;box-sizing:border-box;cursor:pointer;text-align:left;background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;box-shadow:0 -8px 14px rgba(255,255,255,.9),0 4px 12px rgba(15,23,42,.3)}'
    + '.pbthd-sw>i{font-style:normal;font-size:28px;flex:none}.pbthd-sw>span{flex:1;min-width:0}.pbthd-sw b{display:block;font:800 15px/1.3 "Segoe UI",Arial,sans-serif}.pbthd-sw small{display:block;font:500 12.5px/1.45 "Segoe UI",Arial,sans-serif;opacity:.95}'
    + '.pbthd-sw small.u{direction:rtl;text-align:right;font:400 16px/1.75 "Jameel Noori Nastaleeq","Noori","JNKasheeda","Noto Nastaliq Urdu",serif}.pbthd-sw em{flex:none;font:800 12.5px Arial,sans-serif;background:#facc15;color:#1f2937;border-radius:10px;padding:9px 10px}'
    + '@media print{.pbthd-sh,.pbthd-edge{display:none !important}}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sameApp(a) { var c = String(CFG.app || '').toLowerCase(); return a.id.toLowerCase() === c || (c === 'ms' && a.id === 'MS'); }
  function myEntry() { for (var i = 0; i < OA.length; i++) if (sameApp(OA[i])) return OA[i]; return null; }
  function shareUrl() {
    var a = S && S.getAttribute('data-share'); if (a) return a;
    var m = myEntry(); if (m) return m.u;
    if (SHARE_U[CFG.app]) return SHARE_U[CFG.app];
    try { return location.origin + location.pathname.replace(/index\.html$/i, ''); } catch (e) { return location.href; }
  }
  function sheet(html) {
    var o = document.createElement('div'); o.className = 'pbthd-sh'; o.setAttribute('data-noen', ''); o.setAttribute('translate', 'no');
    o.innerHTML = '<div class="pbthd-shb">' + html + '</div>';
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.closest && e.target.closest('[data-x]'))) o.remove(); });
    css(); document.body.appendChild(o); return o;
  }
  function others() {
    var L = OA.filter(function (a) { return !sameApp(a); });
    var o = sheet('<div class="pbthd-shh"><b>📱 Other Apps</b><button type="button" data-x aria-label="Close">✖</button></div>'
      + L.map(function (a) {
        return '<div class="pbthd-oa"><img src="' + IMG + a.i + '" alt="" loading="lazy"><span><b>' + esc(a.n) + (a.f ? ' <em class="pbthd-fr">FREE</em>' : '') + '</b><small>' + esc(a.d) + '</small></span>'
          + '<a class="' + (a.p ? 'p' : '') + '" href="' + a.u + '" target="_blank" rel="noopener">' + (a.p ? '▶ Google Play' : '🌐 Open') + '</a>'
          + (SH_OK ? '<button type="button" class="pbthd-oas" data-oas="' + esc(a.u) + '" data-oan="' + esc(shName(a)) + '" title="Share" aria-label="Share">' + XSV_SHARE + '</button>' : '') + '</div>';
      }).join('')
      /* 💼 HD#496 (مالک کا حکم، #853): اپنی ضرورت کا سافٹ ویئر بنوانے کا اشتہار → ہیلپ ڈیسک کا الگ فارم (help/soft.js) → مالک کے «تجاویز» ← «💼 سافٹ ویئر»۔ قیمت کبھی نہیں (گوگل پالیسی) */
      + '<button type="button" class="pbthd-sw" data-sw><i>💼</i><span><b>Need your own software?</b>' + (EN_APPS[CFG.app] ? '<small>For your business — on PC or Android, made the way you want. Tell us what you need.</small>' : '<small class="u">اپنے کاروبار یا ضرورت کے لیے کمپیوٹر / موبائل کا سافٹ ویئر بنوائیں — تفصیل ہمیں بھیجیں</small>') + '</span><em>' + (EN_APPS[CFG.app] ? 'Tell us' : 'لکھیں ›') + '</em></button>');
    if (o) o.querySelector('[data-sw]').onclick = function (e) { e.stopPropagation(); o.remove(); open({ type: 'soft', text: '' }); };
    /* 🔗 HD#479 (مالک کا حکم، ہیلپ ڈیسک #805): ہر دوسری ایپ کے ساتھ شیئر — اسی ایپ کا Google Play / ویب لنک کسی کو بھیجیں؛ فروٹ منڈی میں نہیں (HD#467، SH_OK) */
    if (o) [].forEach.call(o.querySelectorAll('[data-oas]'), function (bt) { bt.onclick = function (e) { e.preventDefault(); shareLink(bt.getAttribute('data-oas'), bt.getAttribute('data-oan')); }; });
  }
  function shName(a) { return a.n + (a.f ? ' (100% Free)' : ''); }
  function appName() { var m = myEntry(); if (m) return shName(m); var t = String(document.title || '').split(/[|—–-]/)[0].trim(); return t || 'App'; }
  function share() { shareLink(shareUrl(), appName()); }
  function shareLink(u, n) {
    var txt = n + ' — ' + u;
    if (navigator.share) { navigator.share({ title: n, text: n, url: u }).catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); }); return; }
    fallback();
    function fallback() {
      var o = sheet('<div class="pbthd-shh"><b>' + XSV_SHARE.replace('<svg', '<svg width="18" height="18" style="vertical-align:-3px"') + ' Share</b><button type="button" data-x aria-label="Close">✖</button></div>'
        + '<div class="pbthd-shu">' + esc(u) + '</div><div class="pbthd-shr"><a class="pbthd-sha w" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">WhatsApp</a>'
        + '<button type="button" class="pbthd-sha" data-cp>Copy link</button></div>');
      var cp = o.querySelector('[data-cp]');
      cp.onclick = function () {
        var ok = function () { cp.textContent = '✓ Copied'; };
        try { navigator.clipboard.writeText(u).then(ok, function () { old(); }); } catch (e) { old(); }
        function old() { try { var ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); } catch (x) {} }
      };
    }
  }
  /* ===== HD#496 (مالک کا پکا حکم، 22 دسمبر 2026، #853): شیئر + Other Apps ہر ایپ میں ایک ہی انداز — صرف دائیں کنارے کی سفید پٹی (My City Shines جیسی)،
     ہوم پیج پر (HD#497 سے لاگ اِن / سائن اپ پر بھی)۔ Help Desk بٹن کے ساتھ والے چھوٹے بٹن، «Other Apps» کی لمبی پٹی (#pbtMoreBtn) اور ہوم پر ایپ کا اپنا الگ شیئر بٹن ختم (دوبارہ نہ لگائیں)۔
     ہوم کی پہچان HOME میں (ایپ کا id → عنصر)؛ جو ایپ یہاں نہیں (ایک ہی صفحے والی) وہاں پورا صفحہ ہوم ہے۔ لاگ اِن / پاپ اپ / اندر کا صفحہ ہوم کو ڈھانپ لے تو پٹی خود غائب۔ */
  var HOME = { AIO: '#screen-home', 'AIO-POS-DIRECT': '#screen-home', SM: '#screen-home', FM: '#screen-home', MCS: '#screen-home', DDL: '#homeScreen', MS: '#home',
    'Hifz-progress': '#jmaDash .x62,#homeScreen', 'hafiz-musab-app': '#welcomeOverlay', DG: '#app', 'Stylish-listing-': '#tab-list', MA: function () { return document.querySelector('main.page .doors'); },
    'PBT-Portal': function () { return !document.querySelector('.v2wrap:not(.v2login)') || document.querySelector('.v2nav button:first-child.on'); } };   // لاگ اِن کے صفحے یا پہلا ٹیب (Home)
  /* ایپ کا اپنا مکمل شیئر (پوسٹر + پیغام + صحیح لنک) ہو تو پٹی کا بٹن وہی کھولے */
  var NATIVE = { AIO: 'shareAppLink', 'AIO-POS-DIRECT': 'shareAppLink', SM: 'shareAppLink', MCS: 'openPromoText' };
  /* ===== HD#497 (مالک کا پکا حکم، 22 دسمبر 2026، #854): یہی پٹی لاگ اِن اور سائن اپ کے صفحے پر بھی — ہوم، لاگ اِن، سائن اپ کے سوا کہیں نہیں۔
     AUTH = ایپ کا id → لاگ اِن / سائن اپ کا عنصر (یا فنکشن جو عنصر دے؛ ایپ کے اندر سے کھلا «میری معلومات» والا وہی ڈبہ شمار نہیں) */
  var Q = function (q) { return document.querySelector(q); };
  function aioAuth() { return window._aioIdCanClose === false ? '#loginScreen,#aioIdModal' : '#loginScreen'; }
  var AUTH = { AIO: aioAuth, MA: '#maAccOv', 'AIO-POS-DIRECT': aioAuth, SM: '#loginScreen,#smRegOverlay,#ownerGate', FM: '#loginScreen,#ownerGate', DG: '#lock-screen',
    MCS: function () { var m = null; try { m = window.uaMe && window.uaMe(); } catch (e) {} return m || window.__uaInvMode ? '' : '#uaOv'; },
    'Hifz-progress': function () { var h = Q('#md28su h3'); return '#jm52,#jmaLogin' + (h && h.textContent.indexOf('✏') < 0 ? ',#md28su' : ''); } };
  function onAuth() { var a = AUTH[CFG.app]; if (typeof a === 'function') a = a(); return !!a && onTop(a); }
  function shareTap() {
    if (onAuth()) { share(); return; }   // لاگ اِن سے پہلے ایپ کا اپنا پوسٹر (دکان کا نام) نہیں — صرف لنک
    var f = NATIVE[CFG.app] && window[NATIVE[CFG.app]];
    if (typeof f === 'function') { try { f(); return; } catch (e) {} }
    var b = CFG.app === 'MA' && document.getElementById('shareApp'); if (b) { b.click(); return; }
    share();
  }
  function onHome() {
    var h = HOME[CFG.app]; if (typeof h === 'function') h = h() ? (CFG.app === 'MA' ? 'main.page' : 'body') : ''; else if (!h) h = 'body';
    return !!h && onTop(h);
  }
  function onTop(h) {
    if (!document.querySelector(h)) return false;
    var shown = [].filter.call(document.querySelectorAll(h), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; });
    if (!shown.length) return false;
    var W = innerWidth, H = innerHeight, ys = [.12, .3, .5, .7, .85], xs = [.5, .15];
    for (var i = 0; i < ys.length; i++) for (var j = 0; j < xs.length; j++) {
      var t = document.elementFromPoint(W * xs[j], H * ys[i]);
      if (t && shown.some(function (e) { return t.contains(e); })) return true;   // ہوم چھوٹا ہو تو نیچے کی خالی جگہ بھی ہوم ہی
      for (var n = t; n; n = n.parentElement) {
        if (n.matches(h)) return true;
        if (n === document.body) break;
        var r = n.getBoundingClientRect();   // ہوم کے اوپر کھلا پورا صفحہ / پردہ
        if (r.width >= W * .9 && r.height >= H * .9 && /fixed|absolute/.test(getComputedStyle(n).position)) return false;
      }
    }
    return false;
  }
  /* کی بورڈ کھلا ہو (چھوٹی اسکرین + لکھنے کا خانہ) تو پٹی خانے کے اوپر نہ آئے */
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && innerHeight < 480; }
  var edge = null, edgeT = 0;
  function xtra() { edgeSoon(); }
  function edgeSoon() { clearTimeout(edgeT); edgeT = setTimeout(edgeChk, 250); }
  function edgeChk() {
    if (S && S.getAttribute('data-noxtra') === '1') return;
    if (!document.body) return;
    if (!edge) {
      css(); edge = document.createElement('div'); edge.className = 'pbthd-edge'; edge.setAttribute('data-noen', ''); edge.setAttribute('translate', 'no'); edge.style.display = 'none';
      edge.innerHTML = (SH_OK ? '<button type="button" class="pbthd-xb sh" title="Share" aria-label="Share">' + XSV_SHARE + '</button>' : '')
        + (OA_OK ? '<button type="button" class="pbthd-xb oa" title="Other Apps" aria-label="Other Apps">' + XSV_APPS + '</button>' : '')
        + (HP_OK ? '<button type="button" class="pbthd-xb hp" title="' + SOS_TITLE + '" aria-label="' + SOS_TITLE + '"></button>' : '');
      if (SH_OK) edge.querySelector('.sh').onclick = shareTap; if (OA_OK) edge.querySelector('.oa').onclick = others; if (HP_OK) edge.querySelector('.hp').onclick = function () { window.openHelpDesk(); };
      document.body.appendChild(edge);
    }
    var need = false; try { need = !document.querySelector('.pbthd-ov,.pbthd-sh') && !typing() && (onHome() || onAuth()); } catch (e) {}
    try {   // لاگ اِن کا پرانا الگ «Share app» خانہ (AIO) — اب شیئر صرف پٹی میں؛ Hifz کے پن والے صفحے پر پٹی ہندسوں سے اوپر
      [].forEach.call(document.querySelectorAll('#loginTiles button'), function (b) { var i = b.querySelector('i'); if (i && i.textContent === '📤' && b.style.display !== 'none') b.style.display = 'none'; });
      var pin = CFG.app === 'Hifz-progress' && Q('#jm52'), tp = pin && pin.getBoundingClientRect().height > 0 ? '14%' : ''; if (edge.style.top !== tp) edge.style.top = tp;
    } catch (e) {}
    var d = need ? '' : 'none'; if (edge.style.display !== d) edge.style.display = d;
  }
  try { document.addEventListener('click', edgeSoon, true); window.addEventListener('popstate', edgeSoon); } catch (e) {}
  try { window.addEventListener('scroll', edgeSoon, { passive: true }); window.addEventListener('resize', edgeSoon); window.addEventListener('hashchange', edgeSoon); setInterval(edgeChk, 1500); } catch (e) {}
  try { window.PBTHelp_share = shareTap; window.PBTHelp_others = others; } catch (e) {}
  /* ===== HD0412FR308 (مالک کا حکم): 🐞 خودکار کریش لاگر + 🎛️ ریموٹ کنٹرول (Maintenance / Force Update) =====
     ہر ایپ میں یہی widget.js لگا ہے — اس لیے کسی ایپ میں الگ کوڈ نہیں چاہیے۔
     کریش: window.onerror + unhandledrejection → چھپا iframe help/crash.html → «نئے مسائل» میں [AUTO-CRASH]۔
     سپام سے بچاؤ: ایک ہی غلطی (دستخط) اس فون سے 24 گھنٹے میں ایک بار، فون سے دن میں زیادہ سے زیادہ 5، ایک کھلنے میں 3۔
     ایپ چاہے تو window.PBT_CRASH_INFO = () => ({ name, phone, id }) دے؛ ورنہ smIdMe / fmIdMe / mdIdMe / ggIdMe اور ہیلپ ڈیسک کھولتے وقت کا نام / فون۔ */
  function verNow() {
    var v = CFG.ver || '';
    if (!v) { try { v = window.APP_UPD_OLD || ''; } catch (e) {} }
    if (!v) { try { v = APP_BUILD_VERSION; } catch (e) {} }
    if (!v) { try { v = APP_VERSION; } catch (e) {} }
    if (!v) { try { v = window.V || ''; } catch (e) {} }
    return String(v || '');
  }
  var WHO_K = 'pbthd_who_' + (CFG.app || 'x');
  function who() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem(WHO_K) || '{}') || {}; } catch (e) {}
    try { var f = window.smIdMe || window.fmIdMe || window.mdIdMe || window.ggIdMe; var m = f && f(); if (m) { o.id = o.id || m.id || ''; o.name = o.name || m.name || m.shop || m.mad || ''; o.phone = o.phone || m.phone || m.mob || ''; } } catch (e) {}
    try { var st = (typeof AppState !== 'undefined' && AppState.settings) || null; if (st) { o.name = o.name || st.businessName || st.ownerName || ''; o.phone = o.phone || st.businessPhone || ''; } } catch (e) {}
    try { if (typeof window.PBT_CRASH_INFO === 'function') Object.assign(o, window.PBT_CRASH_INFO() || {}); } catch (e) {}
    return o;
  }
  function rememberWho(o) { try { if (o && (o.name || o.phone)) localStorage.setItem(WHO_K, JSON.stringify({ name: o.name || '', phone: o.phone || '' })); } catch (e) {} }
  function devModel() {
    var u = navigator.userAgent || '', m = /Android [\d.]+; ([^;)]+?)(?: Build|\))/.exec(u), b = /(Chrome|Firefox|SamsungBrowser|Edg|Safari)\/([\d]+)/.exec(u);
    var w = /; wv\)/.test(u) ? ' (WebView/APK)' : (window.matchMedia && matchMedia('(display-mode: standalone)').matches ? ' (TWA/PWA)' : '');
    return ((m ? m[1].trim() : (/iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows PC' : /CrOS/.test(u) ? 'Chromebook' : /Mac/.test(u) ? 'Mac' : 'Device')) + ' · ' + (b ? b[1] + ' ' + b[2] : 'Browser') + w).slice(0, 120);
  }
  function hsh(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  var WATCH = { FM: 1, SM: 1, AIO: 1, MCS: 1, DDL: 1, 'Hifz-progress': 1, 'hafiz-musab-app': 1, MA: 1, MS: 1, 'Stylish-listing-': 1, MT: 1, 'PBT-Portal': 1, PalmEarn: 1 };   /* HD#400 (مالک کا حکم، 15 دسمبر 2026): باقی سب ایپس بھی AWC میں (الماری والی AB / FFPOS نہیں) */   /* 🛰️ HD#380 / HD#381 AWC: نگرانی والی ایپس — نیچے دیکھیں (نئی ایپ یہاں + app.js کے AW_APPS میں) */
  var CR_K = 'pbthd_crash', crSess = 0, crQ = [], crFrame = null, crReady = false;
  var NOISE = /^Script error\.?$|ResizeObserver loop|Non-Error promise rejection|chrome-extension:|moz-extension:|safari-extension:|AbortError|The user aborted|NotAllowedError|Load failed|Failed to fetch|NetworkError|cancelled|Network request failed|play\.google\.com\/billing|PaymentRequest|webkit-masked-url/i;
  function crSend(p) {
    if (!crFrame) {
      crFrame = document.createElement('iframe'); crFrame.src = BASE + 'crash.html'; crFrame.title = 'pbthd-crash'; crFrame.setAttribute('aria-hidden', 'true');
      crFrame.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;opacity:0;border:0;pointer-events:none';
      (document.body || document.documentElement).appendChild(crFrame);
    }
    crQ.push(p); if (crReady) crFlush();
  }
  function crFlush() { while (crQ.length) { try { crFrame.contentWindow.postMessage({ pbthdCrash: crQ.shift() }, '*'); } catch (e) { break; } } }
  window.addEventListener('message', function (e) { if (e.data && e.data.pbthdCrashReady && crFrame && e.source === crFrame.contentWindow) { crReady = true; crFlush(); } });
  /* 🛰️ HD#384 (مالک کا حکم، 13 دسمبر 2026): AWC کی ہر خبر کے اوپر صاف اردو جملہ (📝) + اسکرین کی خبروں (کریش، خرابی کا پیغام، رکا بل) کے ساتھ
     اسی لمحے کی اسکرین کی تصویر — help/h2c.min.js (html2canvas 1.4.1، MIT)، صرف دکھتا حصہ، چھوٹا JPEG، ایک فون سے دن میں زیادہ سے زیادہ 4؛ تصویر صرف مالک دیکھتا ہے (blobs اصول)۔ */
  var AWN = { FM: 'فروٹ منڈی', SM: 'سبزی منڈی', AIO: 'AIO POS', MCS: 'My City Shines', DDL: 'دودھ ڈائری', 'Hifz-progress': 'مدرسہ', 'hafiz-musab-app': 'حفظ پرو', MA: 'مکتبہ', MS: 'میڈیسن ریکارڈ', 'Stylish-listing-': 'سامان لسٹ', MT: 'میٹر ٹریکر', 'PBT-Portal': 'MCS Agent پورٹل', PalmEarn: 'پام ارن' };
  var SHOT_K = 'pbthd_awshot', h2cP = null;
  function shotOk() { try { var d = JSON.parse(localStorage.getItem(SHOT_K) || '{}') || {}, day = new Date().toDateString(); if (d.day !== day) d = { day: day, n: 0 }; if (d.n >= 4) return false; d.n++; localStorage.setItem(SHOT_K, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function h2c() { if (window.html2canvas) return Promise.resolve(window.html2canvas); if (!h2cP) h2cP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = BASE + 'h2c.min.js'; s.onload = function () { window.html2canvas ? res(window.html2canvas) : rej(); }; s.onerror = rej; document.head.appendChild(s); }); return h2cP; }
  function snap() {
    return new Promise(function (res) {
      var done = false, fin = function (v) { if (!done) { done = true; res(v || ''); } };
      setTimeout(fin, 9000);
      setTimeout(function () {
        h2c().then(function (H) {
          var sc = Math.min(1, 540 / Math.max(1, innerWidth));
          return H(document.body, { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight, scale: sc, logging: false, useCORS: true, backgroundColor: '#ffffff',
            ignoreElements: function (el) { return el.tagName === 'IFRAME' || el.tagName === 'VIDEO'; } });
        }).then(function (c) { var u = ''; try { u = c.toDataURL('image/jpeg', 0.6); } catch (e) {} fin(u.length > 100 && u.length < 900000 ? u : ''); }).catch(function () { fin(''); });
      }, 350);   /* پاپ اپ پوری طرح نظر آ جائے */
    });
  }
  function urLine(app, msg, w, ur) {
    if (ur) return String(ur).slice(0, 400);
    var a = AWN[app] || app, who2 = w.name ? '«' + w.name + '»' : 'ایک صارف', m = String(msg || '');
    if (/^⚠️ APP-ALERT: /.test(m)) return a + ' میں ' + who2 + ' کے فون پر ایپ نے یہ خرابی کا پیغام دکھایا: «' + m.replace(/^⚠️ APP-ALERT: /, '').slice(0, 160) + '»';
    if (/^🐞 CONSOLE-ERROR: /.test(m)) return a + ' میں ' + who2 + ' کے فون پر ایپ کے اندر ایک غلطی ہوئی (گاہک کو نظر نہیں آئی): ' + m.replace(/^🐞 CONSOLE-ERROR: /, '').slice(0, 140);
    if (/^Unhandled promise/.test(m)) return a + ' میں ' + who2 + ' کے فون پر کوئی کام ادھورا رہ گیا (پیچھے کی غلطی): ' + m.replace(/^Unhandled promise: /, '').slice(0, 140);
    return a + ' میں ' + who2 + ' کے فون پر ایپ میں کوڈ کی غلطی (کریش) آئی — ہو سکتا ہے کوئی بٹن / صفحہ کام نہ کرے: ' + m.slice(0, 140);
  }
  function crash(msg, file, line, col, stack, opt) {
    try {
      if (!/^https:/.test(location.protocol) || /localhost|127\.0\.0\.1/.test(location.hostname) || /[?&]nocrash=1/.test(location.search)) return;
      msg = String(msg || '').slice(0, 600); file = String(file || ''); stack = String(stack || '').slice(0, 3500);
      if (!msg || NOISE.test(msg) || NOISE.test(file) || NOISE.test(stack.slice(0, 200))) return;
      if (/\/help\/(crash\.html|widget\.js)/.test(file)) return;
      var app = CFG.app || 'other', ver = verNow(), W = !!WATCH[app];
      if (crSess >= (W ? 6 : 3)) return;
      var sig = hsh(app + '|' + msg.replace(/\d+/g, '#') + '|' + file.replace(/\?.*$/, '') + '|' + (line || ''));
      var now = Date.now(), d = {}; try { d = JSON.parse(localStorage.getItem(CR_K) || '{}') || {}; } catch (e) {}
      var day = new Date().toDateString(); if (d.day !== day) d = { day: day, n: 0, s: {} };
      Object.keys(d.s || {}).forEach(function (k) { if (now - d.s[k] > 864e5) delete d.s[k]; });
      if (d.s[sig] || d.n >= (W ? 15 : 5)) return;
      d.s[sig] = now; d.n++; crSess++; try { localStorage.setItem(CR_K, JSON.stringify(d)); } catch (e) {}
      var w = who(), fl = file.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '') || '(inline)';
      opt = opt || {};
      /* 📼 HD#478 / FM#645 (مالک کا پکا حکم، 21 دسمبر 2026 — «ہر کریش رپورٹ میں بلیک باکس کی گڑبڑ والی لائنیں خود، بٹن نہیں»):
         ایپ window.PBT_BBOX_BAD دے (فروٹ منڈی) تو اس فون کی آج کی گڑبڑ والی لائنیں ہر AUTO-CRASH کے «🧵 Stack» کے آخر میں */
      try { var BD = window.PBT_BBOX_BAD; if (W && typeof BD === 'function') { var bd = String(BD() || '').slice(0, 1800); if (bd) stack = stack.slice(0, Math.max(0, 3500 - bd.length - 2)) + '\n\n' + bd; } } catch (e) {}
      var p = { app: app, ver: ver, name: w.name || '', phone: w.phone || '', id: w.id || '', dev: devModel(), msg: msg, file: fl + (line ? ':' + line + (col ? ':' + col : '') : ''),
        stack: stack, url: location.href.replace(/[?#].*$/, '').slice(0, 200), sig: sig, lang: EN_APPS[app] ? 'en' : 'ur' };
      if (W) p.ur = urLine(app, msg, w, opt.ur);
      /* 📼 HD#432 / AIO#313 (مالک کا حکم): ایپ کا «بلیک باکس» ہو (window.PBT_BBOX) تو آخری 500 حرکتیں اسی ٹکٹ کے ساتھ — crash.html سرور /bbox کو دیتا ہے (فون کی اپنی دکان 3 دن لائیو) */
      try { var BX = window.PBT_BBOX; if (W && BX && typeof BX.tail === 'function') { var bt = BX.tail(500, msg); if (bt && bt.shop && bt.lines && bt.lines.length) p.bb = bt; } } catch (e) {}
      var wantShot = W && opt.shot !== false && (opt.shot === true || !/^(🐞 CONSOLE-ERROR|🩺 DATA-CHECK|📦 BOX)/.test(msg));
      if (wantShot && shotOk()) snap().then(function (u) { if (u) p.shot = u; crSend(p); }); else crSend(p);
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    if (!e || (e.target && e.target !== window && e.target.tagName)) return;   // تصویر / فائل نہ ملنا کریش نہیں
    crash(e.message || (e.error && e.error.message), e.filename, e.lineno, e.colno, e.error && e.error.stack);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; if (!r) return;
    crash('Unhandled promise: ' + (r.message || String(r)), (r.fileName || ''), r.lineNumber || 0, 0, r.stack || '');
  });
  /* 🛰️ HD#380 (مالک کا حکم، 13 دسمبر 2026 — «کوئی بھی خرابی ہو، گاہک کے بتانے سے پہلے ہمیں ہیلپ ڈیسک میں پتہ چلے»):
     نگرانی والی ایپس (WATCH — ابھی فروٹ منڈی، سبزی منڈی؛ کامیاب ہو تو باقی ایپس بھی یہاں جوڑیں) میں کریش کے علاوہ:
     (1) ایپ کا ہر «خرابی» والا پیغام (alert میں مسئلہ / Error / نہیں ہو سکا / ناکام…) — خالی خانہ / ایڈمن کی اجازت / انٹرنیٹ والے عام پیغام نہیں؛
     (2) ہر console.error (ایپ کے اندر پکڑی گئی غلطیاں جو پہلے چپ چاپ دب جاتی تھیں)۔ گاہک کو کچھ نظر نہیں آتا؛ ایک ہی خرابی فون سے دن میں ایک بار۔ */
  if (WATCH[CFG.app]) {
    var BAD = /مسئلہ ہوا|مسئلہ آ|خرابی|غلطی|ناکام|نہیں ہو سک|نہیں ہوسک|نہیں مل سک|محفوظ نہیں|error|failed|failure|problem|could not|couldn't|unable|exception/i;
    var OKMSG = /لکھیں|چنیں|منتخب کریں|صرف ایڈمن|اجازت|انٹرنیٹ|internet|offline|PIN|please (enter|select)|براہ کرم|پہلے سے موجود|deactivated|Sharing isn|شیئرنگ سپورٹ|permission was not granted|PDF library|Google services/i;
    var _al = window.alert;
    window.alert = function (m) {
      try { var s = String(m == null ? '' : m); if (BAD.test(s) && !OKMSG.test(s)) { var st = ''; try { st = (new Error()).stack || ''; } catch (e) {} crash('⚠️ APP-ALERT: ' + s.replace(/\s+/g, ' ').slice(0, 400), '', 0, 0, st); } } catch (e) {}
      return _al.apply(this, arguments);
    };
    var _ce = console.error;
    console.error = function () {
      try {
        var a = [].slice.call(arguments), err = null, txt = a.map(function (x) { if (x && x.stack && x.message) { err = err || x; return x.message; } try { return typeof x === 'string' ? x : JSON.stringify(x); } catch (e) { return String(x); } }).join(' ').replace(/\s+/g, ' ').slice(0, 400);
        var st = (err && err.stack) || ''; if (!st) { try { st = (new Error()).stack || ''; } catch (e) {} }
        if (txt && !/widget\.js|crash\.html/.test(st.split('\n').slice(0, 3).join(' '))) crash('🐞 CONSOLE-ERROR: ' + txt, '', 0, 0, st);
      } catch (e) {}
      return _ce.apply(this, arguments);
    };
  }

  /* 🎛️ ریموٹ کنٹرول: ہیلپ ڈیسک «⚙️ ← 🎛️ ریموٹ کنٹرول» → meta/cfg.ctl[ایپ] = { maint, mmsg, force, minVer } (سب کے لیے صرف پڑھنا) */
  var CTL_URL = 'https://firestore.googleapis.com/v1/projects/pbt-help-desk/databases/(default)/documents/meta/cfg?mask.fieldPaths=ctl';
  function fsVal(v) {
    if (!v) return null; if ('booleanValue' in v) return v.booleanValue; if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return v.doubleValue;
    if (v.mapValue) { var o = {}, f = v.mapValue.fields || {}; Object.keys(f).forEach(function (k) { o[k] = fsVal(f[k]); }); return o; }
    return null;
  }
  var serial = function (v) { var m = /(\d{3,})\D*$/.exec(String(v || '')); return m ? parseInt(m[1].slice(-3), 10) : -1; };
  var PLAY = { AIO: 'com.pbtcodelabs.aiopos', FFPOS: 'com.pbtcodelabs.ffpos', MCS: 'com.pbtcodelabs.mycityshines', 'hafiz-musab-app': 'io.github.pbtcodelabs_pbt.twa' };
  function ctlShow(kind, c) {
    var old = document.getElementById('pbthdCtl'); if (old) { if (old.getAttribute('data-k') === kind) return; old.remove(); }
    if (!kind) return;
    var en = !!EN_APPS[CFG.app], el = document.createElement('div'); el.id = 'pbthdCtl'; el.setAttribute('data-k', kind);
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483590;background:linear-gradient(160deg,#0f172a,#1e3a8a);color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;font-family:' + (en ? 'Arial,sans-serif' : "'Jameel Noori Nastaleeq','Noori Nastaleeq','Noto Nastaliq Urdu',serif") + ';direction:' + (en ? 'ltr' : 'rtl') + ';text-align:center';
    var t = kind === 'maint'
      ? (en ? ['🛠️', 'Under maintenance', 'We are improving the app. Please open it again in a little while.'] : ['🛠️', 'ایپ میں بہتری کا کام جاری ہے', 'تھوڑی دیر بعد دوبارہ کھولیں — آپ کا سارا ڈیٹا محفوظ ہے۔'])
      : (en ? ['⬆️', 'Update required', 'A new version is required to continue. Please update now.'] : ['⬆️', 'نئی اپڈیٹ ضروری ہے', 'آگے چلانے کے لیے ایپ کی نئی اپڈیٹ لگائیں — ڈیٹا محفوظ رہے گا۔']);
    var msg = kind === 'maint' && c.mmsg ? '<p style="font-size:17px;line-height:1.9;margin:6px 0 0;opacity:.95">' + String(c.mmsg).replace(/[<>&]/g, '') + '</p>' : '';
    var btn = kind === 'force' ? '<button type="button" id="pbthdCtlUp" style="margin-top:18px;background:#22c55e;color:#fff;border:0;border-radius:14px;padding:12px 26px;font:800 18px Arial,sans-serif;box-shadow:0 4px 0 #15803d">' + (en ? 'Update now' : 'ابھی اپڈیٹ کریں') + '</button>' : '';
    el.innerHTML = '<div style="max-width:420px"><div style="font-size:64px;line-height:1">' + t[0] + '</div><h2 style="font-size:26px;margin:14px 0 6px">' + t[1] + '</h2><p style="font-size:17px;line-height:1.9;margin:0;opacity:.9">' + t[2] + '</p>' + msg + btn
      + '<div style="margin-top:20px"><button type="button" id="pbthdCtlHd" title="Help Desk" style="background:none;border:0;padding:0"><span class="pbthd-sos" data-ok="1" style="width:56px;height:56px;border-radius:14px"></span></button></div></div>';
    (document.body || document.documentElement).appendChild(el);
    var hd = el.querySelector('#pbthdCtlHd'); if (hd) hd.onclick = function () { open(); };
    var up = el.querySelector('#pbthdCtlUp');
    if (up) up.onclick = function () {
      var pk = PLAY[CFG.app], isTwa = /android/i.test(navigator.userAgent) && document.referrer.indexOf('android-app://') === 0;
      if (pk && (isTwa || /[?&]src=play/.test(location.search))) { location.href = 'market://details?id=' + pk; return; }
      try { navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); } catch (e) {}
      setTimeout(function () { location.replace(location.pathname + '?u=' + Date.now() + location.hash); }, 600);
    };
  }
  function ctlCheck() {
    if (!CFG.app || /[?&]nomaint=1/.test(location.search) || !window.fetch) return;
    try { if (sessionStorage.getItem('pbthd_nomaint')) return; } catch (e) {}
    fetch(CTL_URL, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var all = j && j.fields && fsVal(j.fields.ctl) || {}, c = all[CFG.app] || {};
      var v = verNow(), need = c.force && c.minVer && serial(v) >= 0 && serial(c.minVer) > serial(v);
      ctlShow(c.maint ? 'maint' : need ? 'force' : '', c);
    }).catch(function () {});
  }
  try { if (/[?&]nomaint=1/.test(location.search)) sessionStorage.setItem('pbthd_nomaint', '1'); } catch (e) {}
  setTimeout(ctlCheck, 1500); setInterval(ctlCheck, 10 * 60e3);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') ctlCheck(); });

  var open0 = open; open = function (o) { rememberWho(Object.assign({}, CFG, o || {})); return open0(o); };
  /* ===== 💬 HD#545 (مالک کی منظوری، ماسٹر پلان «یکساں نظام»): مدرسہ، مکتبہ، سبزی منڈی — ٹرائل کے چوتھے دن «ایپ کیسی لگی؟»، اور ٹرائل ختم ہونے پر نرم دعوت۔
     ایک ہی بار، صرف مفت ٹرائل والے کو (پیکج والے / ملازم کو کبھی نہیں)۔ جواب ہیلپ ڈیسک کے فارم میں لکھا ہوا کھلتا ہے، بھیجتا گاہک خود ہے۔ پلے اسٹور ایپس اور فروٹ منڈی میں نہیں۔
     TR = ایپ کا id → {l: ٹرائل کے باقی دن (0 یا کم = ختم)، n: نام، p: موبائل، pk: پیکج کا صفحہ} یا null */
  var DAY = 864e5;
  function jg(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ymd(v) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(v || '')); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : 0; }
  function dl(end) { var d = new Date(); d.setHours(0, 0, 0, 0); return Math.round((end - d.getTime()) / DAY); }
  var TR = {
    MA: function () {   /* MA_LIC صرف maktaba.html میں — اس لیے محفوظ ریکارڈ سے، ہوم پر بھی چلے */
      var s = jg('maktaba-aziz-lic') || {}, a = jg('maAccV1') || {}, t = s.trial || '';
      try { t = t || localStorage.getItem('maktaba-aziz-trial') || ''; } catch (e) {}
      if (s.blk || s.exp || !a.name || !ymd(t)) return null;
      return { l: dl(ymd(t)) + 7, n: a.name, p: a.mobile, pk: function () { if (window.MA_LIC) MA_LIC.gate(); else location.href = 'maktaba.html?buy=1'; } };
    },
    'Hifz-progress': function () {
      var m = jg('jamia_mdid_v1') || {}, t = jg('jamia_trial_v4'), a = jg('jamia_act_v4');
      if (!m.id || !t || !t.start || (a && a.expiry)) return null;
      return { l: Math.ceil((t.start + 7 * DAY - Date.now()) / DAY), n: m.per, p: m.mob, pk: window.mdPkgOpen };
    },
    SM: function () {
      var s = null; try { s = AppState.currentRole === 'admin' || onTop('#subscriptionGateScreen') ? AppState.settings : null; } catch (e) {}   // eslint-disable-line no-undef
      if (!s || !s.smRegistered || s.smJoinedAsStaff || !s.isOnFreeTrial || !ymd(s.subscriptionExpiry)) return null;
      return { l: dl(ymd(s.subscriptionExpiry)), n: s.ownerName, p: s.businessPhone, pk: window.smPkgOpen };
    }
  };
  function trChk() {
    try {
      if (!TR[CFG.app] || ov || onAuth() || document.visibilityState !== 'visible' || document.getElementById('pbtTr') || typing()) return;
      var x = TR[CFG.app](); if (!x) return;
      var end = x.l <= 0, K = 'pbt_tr_' + CFG.app + (end ? '_end' : '_d4');
      if (end ? x.l < -10 : x.l > 4 || x.l < 2) return;   // چوتھا دن = 4 باقی (یا اس کے بعد پہلی بار کھولے)؛ ختم ہوئے 10 دن سے زیادہ پرانے کو نہیں
      if (localStorage.getItem(K) || (!end && !onHome())) return;
      trShow(x, end, K);
    } catch (e) {}
  }
  function trShow(x, end, K) {
    var B = 'display:block;width:100%;margin:8px 0 0;border:0;border-radius:14px;padding:7px 8px;font:inherit;font-size:19px;cursor:pointer;';
    var o = document.createElement('div'); o.id = 'pbtTr'; o.dir = 'rtl';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
    o.innerHTML = '<div style="width:100%;max-width:380px;box-sizing:border-box;background:#fff;border-radius:20px;padding:14px 16px;text-align:center;color:#1f2937;line-height:2;box-shadow:0 14px 40px rgba(0,0,0,.35);font-family:\'Jameel Noori Nastaleeq\',\'JameelNooriNastaleeq\',\'JNN\',\'Noto Nastaliq Urdu\',serif">'
      + (end
        ? '<div style="font-size:24px;color:#0b5a44">آپ کا مفت ہفتہ مکمل ہوا 🌹</div><div style="font-size:18px">ایپ چلانے کا شکریہ۔ پسند آئی ہو تو پیکج لے کر کام جاری رکھیں۔ آپ کا سارا ریکارڈ محفوظ ہے۔</div>'
          + '<button type="button" data-t="pk" style="' + B + 'background:#0f766e;color:#fff">📦 پیکج دیکھیں</button><button type="button" data-t="کوئی کمی رہ گئی" style="' + B + 'background:#f1f5f9;color:#334155">کوئی کمی رہ گئی؟ ہمیں بتائیں</button>'
        : '<div style="font-size:24px;color:#0b5a44">ایپ کیسی لگی؟</div><div style="font-size:18px">آپ کی رائے سے ہم اسے اور بہتر بنائیں گے</div>'
          + '<button type="button" data-t="😊 بہت اچھی" style="' + B + 'background:#dcfce7;color:#14532d">😊 بہت اچھی</button><button type="button" data-t="🙂 ٹھیک ہے" style="' + B + 'background:#fef9c3;color:#713f12">🙂 ٹھیک ہے</button><button type="button" data-t="😟 مشکل لگی" style="' + B + 'background:#fee2e2;color:#7f1d1d">😟 مشکل لگی</button>')
      + '<button type="button" data-t="" style="' + B + 'background:none;color:#64748b;font-size:16px">بند کریں</button></div>';
    try { localStorage.setItem(K, String(Date.now())); } catch (e) {}
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (e.target !== o && !b) return;
      var t = b ? b.getAttribute('data-t') : ''; o.remove(); if (!t) return;
      if (t === 'pk') { if (typeof x.pk === 'function') x.pk(); return; }
      window.PBTHelp.open({ phone: x.p || '', name: x.n || '', lang: 'ur', text: (end ? '💬 ٹرائل کے بعد — ' : '💬 ایپ کیسی لگی: ') + t + '\n' });
    });
    document.body.appendChild(o);
  }
  if (TR[CFG.app]) { setTimeout(trChk, 12000); setInterval(trChk, 30000); }

  /* ☁️ HD#553: گوگل ڈرائیو بیک اپ کی یاد دہانی — ایپ `window.PBT_BK` رکھے تو `bk.js` خود (سب ایپس کا ایک ہی انداز) */
  (function bk(t) { if (window.PBT_BK) { var j = document.createElement('script'); j.src = BASE + 'bk.js?v=2'; document.head.appendChild(j); } else if (t < 15) setTimeout(function () { bk(t + 1); }, 1000); })(0);

  window.PBTHelp = {
    open: open, close: close, button: button,
    config: function (o) { Object.assign(CFG, o || {}); },
    crash: function (err, extra) { crash((err && err.message) || String(err), extra && extra.file, 0, 0, err && err.stack, { ur: extra && extra.ur, shot: extra && extra.shot }); },   /* ایپ خود بھی بھیج سکے؛ HD#384: extra.ur = اردو جملہ، extra.shot = تصویر ہاں / نہیں */
    ctl: ctlCheck
  };
  css();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  /* ☁️ HD#404 (مالک کا حکم، 16 دسمبر 2026 — «سادہ گاہک کو گوگل ڈرائیو کا پتہ ہی نہیں»): ہر ایپ کا گول گوگل ڈرائیو نشان پہلی بار دبانے پر
     چھوٹا اردو ڈبہ — بیک اپ کیا ہے، Gmail چاہیے، «📲 Google Drive انسٹال کریں» (پلے اسٹور) + «☁️ بیک اپ شروع کریں»۔
     «شروع کریں» کے بعد اس فون پر دوبارہ نہیں (pbthd_drvTip)؛ پھر نشان سیدھا بیک اپ۔ ایپس کا اپنا کوڈ نہیں بدلا — یہیں سے سب ایپس میں۔ */
  (function () {
    var SEL = '#smDriveDot,#dgDriveDot,#maDriveDot:not([data-home]),#md222h,button#fmBk588,#homeBackupChip,#driveChip', K = 'pbthd_drvTip', pass = false;
    var PLAY = 'https://play.google.com/store/apps/details?id=com.google.android.apps.docs';
    function seen() { try { return localStorage.getItem(K) === '1'; } catch (e) { return true; } }
    function ext(u) { try { if (window.PBTApp && PBTApp.openExternal) { PBTApp.openExternal(u); return; } } catch (e) {} try { window.open(u, '_blank') || (location.href = u); } catch (e) { location.href = u; } }
    function sheet(btn) {
      var o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center';
      o.innerHTML = '<div dir="rtl" style="width:calc(100% - 20px);max-width:420px;background:#fff;border-radius:18px;margin-bottom:12px;padding:12px 14px 14px;box-sizing:border-box;font-family:\'Jameel Noori Nastaleeq\',\'Noto Nastaliq Urdu\',serif;color:#1f2937;line-height:1.9;box-shadow:0 10px 30px rgba(0,0,0,.35)">'
        + '<div style="text-align:center;font-size:21px;font-weight:700;color:#1a73e8">☁️ گوگل ڈرائیو بیک اپ</div>'
        + '<div style="font-size:16px">✅ آپ کا سارا ریکارڈ آپ کے <b>اپنے</b> گوگل ڈرائیو میں محفوظ ہوگا — فون گم، خراب یا تبدیل ہو جائے تب بھی سب واپس۔</div>'
        + '<div style="font-size:16px">📧 ضرورت صرف ایک: فون میں <b>Gmail (گوگل اکاؤنٹ)</b>۔</div>'
        + '<div style="font-size:16px">📲 اپنی بیک اپ فائلیں دیکھنے کے لیے <b>Google Drive</b> ایپ مفت انسٹال کر لیں (پہلے سے ہو تو ٹھیک ہے)۔</div>'
        + '<div style="display:grid;gap:8px;margin-top:8px">'
        + '<button type="button" data-d="play" style="border:0;border-radius:14px;padding:9px;background:#e8f0fe;color:#1967d2;font:inherit;font-size:17px;cursor:pointer">📲 Google Drive انسٹال کریں (پلے اسٹور)</button>'
        + '<button type="button" data-d="go" style="border:0;border-radius:14px;padding:9px;background:#1a73e8;color:#fff;font:inherit;font-size:18px;cursor:pointer">☁️ بیک اپ شروع کریں</button>'
        + '<button type="button" data-d="x" style="border:0;background:none;color:#6b7280;font:inherit;font-size:15px;cursor:pointer">بعد میں</button></div></div>';
      o.addEventListener('click', function (e) {
        var b = e.target.closest('[data-d]'); if (e.target === o) { o.remove(); return; } if (!b) return;
        var a = b.getAttribute('data-d');
        if (a === 'play') { ext(PLAY); return; }
        o.remove();
        if (a === 'go') { try { localStorage.setItem(K, '1'); } catch (x) {} pass = true; try { btn.click(); } finally { pass = false; } }
      });
      document.body.appendChild(o);
    }
    document.addEventListener('click', function (e) {
      if (pass || seen()) return;
      var b = e.target && e.target.closest && e.target.closest(SEL); if (!b) return;
      e.preventDefault(); e.stopImmediatePropagation(); sheet(b);
    }, true);
  })();
})();
