/* Data files, on the site and from disk ------------------------------------------
   A page opened straight from disk may not read the files beside it. Chrome and
   Safari refuse fetch() there, and they refuse getImageData() on a canvas that an
   image file was drawn on (Chrome refuses a video file too). A <script> still loads.

   So each data file a rebuild has to read has a second copy written as a script,
   <file>.js, beside it. From disk that copy is loaded instead. On the site the
   copies are never asked for. tools/build-disk-data.js writes them: run it again
   when one of the files changes.

   DataFile.load(src)        a promise of the file's bytes (an ArrayBuffer)
   DataFile.image(img, src)  sets img.src, for a picture whose pixels are read back
   DataFile.put(name, text)  called by the copies: the file in base64              */
window.DataFile = (function () {
  "use strict";
  var onDisk = location.protocol === "file:", copies = {};

  function copyOf(src) {
    return new Promise(function (resolve, reject) {
      var name = src.split("/").pop(), script = document.createElement("script");
      script.src = src + ".js";
      script.onload = function () {
        var text = copies[name];
        delete copies[name];
        script.remove();
        if (text) resolve(text); else reject(new Error("no data in " + name + ".js"));
      };
      script.onerror = function () { script.remove(); reject(new Error("could not load " + name + ".js")); };
      document.head.appendChild(script);
    });
  }

  function load(src) {
    if (!onDisk) {
      return fetch(src).then(function (res) { if (!res.ok) throw new Error(res.status); return res.arrayBuffer(); });
    }
    return copyOf(src).then(function (text) {
      var s = atob(text), bytes = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
      return bytes.buffer;
    });
  }

  function image(img, src) {
    if (!onDisk) { img.src = src; return; }
    var type = src.split(".").pop().replace("jpg", "jpeg");
    copyOf(src).then(function (text) { img.src = "data:image/" + type + ";base64," + text; },
      function () { img.src = src; });                      // it can still be shown, just not read
  }

  return { load: load, image: image, put: function (name, text) { copies[name] = text.replace(/\s+/g, ""); } };
})();
