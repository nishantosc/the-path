// Built-in Gemini keys, the same ones Perspicacity uses, so voice and Ask work without setting anything up.
// Your own key (if you save one) is tried first; when one key hits its limit, the next takes over.
// To change them: put a new list here, or make it [] to go back to "paste your own key". Scrambled only so they aren't plain text.
(() => {
  const P = [["B1NcT8QGb:SxWljeS{","yVccvp6M6v[tex6m5.","qmm9w.zK7OS9cB/RB"],["BKeYPzg[c{FW97V31P","GOjgnKhBeRCj5iNsT{","Wg{l4CoM7OS9cB/RB"],["RHEJB{41mvhrFEJOEg","Pm`TDPgfOvqS1hVPX[","O1{UvnvK7OS9cB/RB"]];
  window.PathKeys = P.map((p) => [...p.join("")].map((c) => String.fromCharCode(c.charCodeAt(0) - 1)).reverse().join(""));
})();
