/* Live votes: stored in Supabase (project tbttkzaorfbfqmcxsrsd).
   The publishable key is meant to be public; the database only allows the two functions below. */
(function () {
  "use strict";
  var URL = "https://tbttkzaorfbfqmcxsrsd.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_1bnIIyVDQNaPuwKG7dB05g_bmH5C8-V";
  function voter() {
    var id = null;
    try { id = localStorage.getItem("tompics-voter"); } catch (e) {}
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "v-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      try { localStorage.setItem("tompics-voter", id); } catch (e) {}
    }
    return id;
  }
  function rpc(name, body) {
    return fetch(URL + name, {
      method: "POST", cache: "no-store",
      headers: { "apikey": KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (r) { if (!r.ok) throw new Error("vote service " + r.status); return r.status === 204 ? null : r.json(); });
  }
  window.TPVotes = {
    cast: function (photos) { return rpc("cast_vote", { p_voter: voter(), p_photos: photos }); },
    // -> { "photo-07": 3, ... }
    results: function () {
      return rpc("vote_results").then(function (rows) {
        var t = {}; (rows || []).forEach(function (r) { t[r.photo] = Number(r.votes) || 0; }); return t;
      });
    }
  };
})();
