// Cup bar: one glass cup, five "add-ins" (like coffee + chocolate = mocha).
// bg = section background per step; dark = light text on that background.
export const CUPS_SHOW = {
  kicker: "בר הכוסות",
  titleStart: "כוס זכוכית +",
  titleAccent: "מה שבא לכם",
  bigWord: "בחרו סגנון",
  steps: [
    { id: "plain", label: "הבסיס", add: "", result: "כוס נקייה", caption: "מכסה במבוק וקש זכוכית", pattern: "none", color: "gold", text: "", floater: "stars", bg: "#f9c3d2" },
    { id: "daisies", label: "פרחים", add: "פרחים", result: "כוס הגינה", caption: "פרחים בירוק כהה", pattern: "daisies", color: "sage", text: "", floater: "daisies", bg: "#f26fa9" },
    { id: "name", label: "שם בזהב", add: "נמר + שם", result: "כוס עם אופי", caption: "נמר בשחור, שם בזהב מטאלי", pattern: "leopard", color: "gold", patternColor: "black", text: "נועה", floater: "leopard", bg: "#ff8a1f" },
    { id: "hearts", label: "לבבות", add: "לבבות", result: "מתנה לאהובה", caption: "לבבות ורודים מסביב", pattern: "hearts", color: "blush", text: "", floater: "hearts", bg: "#f7b39b" },
    { id: "plants", label: "עציצים", add: "עציצים", result: "כוס לגננת", caption: "עציצים ו״תודה!״", pattern: "plants", color: "sage", text: "תודה!", floater: "plants", bg: "#f9cdbf" },
  ],
};
